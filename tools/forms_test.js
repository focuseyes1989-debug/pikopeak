// Run with node tools/forms_test.js. Only player inputs advance these scenarios.
'use strict';
const assert=require('node:assert/strict');
const {Game}=require('../app/src/main/assets/engine.js');
const Progress=require('../app/src/main/assets/progress.js');
const {count,trailCount}=Progress;
const traces=require('./trails_routes.js');
const upgradeRoute=require('./hidden_test.js');
const right={axis:1},idle={axis:0};
function tick(g,input=idle){g.step(1/60,input);}
function until(g,done,input=idle,limit=300){
  for(let i=0;i<limit&&!done();i++)tick(g,input);
  assert.ok(done(),g.level.name+' timed out at x='+g.p.x);
}
function hop(g){
  for(let n=0;n<56;n++)tick(g,{axis:0,jump:n<21,press:n===0});
}
function replay(g,segments,observe=()=>{}){
  let held=false;
  for(const {axis,jump,frames} of segments){
    for(let n=0;n<frames;n++){
      tick(g,{axis,jump,press:jump&&!held});
      held=jump;
      if(observe(g))return;
    }
  }
}
const carry={form:'fire',powers:{}};

assert.equal(count+trailCount,42);
for(let index=0;index<count+trailCount;index++){
  const events=[],g=new Game(index,e=>events.push(e),{starter:'fire',heart:true});
  assert.equal(g.form,'mini');
  assert.equal(g.height,15);
  assert.ok(!g.level.items.some(i=>['grow','heart','fire'].includes(i.kind)));
  const walker=new Game(index);
  until(walker,()=>walker.p.x>=165,right,40);
  assert.equal(walker.form,'mini');
  hop(g);
  assert.equal(g.form,'mini');
  assert.ok(!events.includes('secret'));
}

// Earn each form on the first stage, without shop bonuses or shortcuts.
{
  const events=[],g=new Game(0,e=>events.push(e));
  replay(g,upgradeRoute);
  assert.equal(g.form,'fire');
  assert.equal(g.height,22);
  const size=g.level.items.length;
  hop(g);
  assert.equal(g.level.items.length,size,'Breaking a brick twice must not spawn fruit');
  assert.deepEqual(events.filter(e=>['secret','grow','fire','shoot','hurt'].includes(e)),
    ['secret','grow','secret','fire']);
  assert.equal(g.deaths,0);
}

// Run away from a fruit, then return to catch it after it lands.
{
  const g=new Game(0);
  replay(g,upgradeRoute.slice(0,14)); // Stop on the shelf below the mango.
  for(let f=0;f<65;f++)tick(g,{axis:f>=8&&f<22?-1:0,jump:f<21,press:f===0});
  const mango=g.level.items.at(-1);
  assert.ok(g.form==='mini'&&!mango.taken&&mango.kind==='grow'&&!mango.flight);
  until(g,()=>g.form==='normal',right);
  assert.ok(mango.taken);
}

// Leave the berry hidden. The unarmed hero cannot fire and shrinks on first contact.
{
  const events=[],g=new Game(0,e=>events.push(e),{starter:'shield'});
  replay(g,upgradeRoute.slice(0,-2)); // Stop before jumping for the berry.
  assert.equal(g.form,'normal');
  until(g,()=>events.includes('hurt'),{axis:-1,shoot:true});
  assert.ok(!events.includes('fire')&&!events.includes('shoot'));
  assert.ok(g.form==='mini'&&g.p.shield>0&&!g.wait&&g.deaths===0);
}

// Keep the berry past the old time limit. A single tap fires left, holding fires right.
{
  const events=[],g=new Game(10,e=>events.push(e),{},carry);
  for(let n=0;n<900;n++)tick(g);
  assert.equal(g.form,'fire');
  assert.ok(!events.includes('shoot'));
  tick(g,{axis:-1,shoot:true});
  assert.ok(g.firing>0&&g.shots[0].vx<0);
  for(let n=0;n<30;n++)tick(g);
  assert.equal(events.filter(e=>e==='shoot').length,1);
  tick(g,{axis:1,shoot:true});
  assert.ok(g.shots.some(s=>s.vx>0));
  until(g,()=>g.level.enemies[0].dead,{axis:0,shoot:true});
  assert.ok(events.filter(e=>e==='shoot').length>=3);
}

// An elevated target ahead must not pull a shot upwards. Airborne shots stay level too.
{
  const g=new Game(10,undefined,{},carry);
  const target=g.level.enemies[0];
  Object.assign(target,{left:180,right:245,x:220,y:121,base:121});
  tick(g,{axis:0,shoot:true});
  const groundShot=g.shots[0];
  assert.ok(groundShot.vx>0&&groundShot.vy===0);
  const y=groundShot.y;
  for(let n=0;n<30;n++)tick(g);
  assert.ok(!target.dead&&groundShot.x>target.x&&groundShot.y===y);
  tick(g,{axis:0,jump:true,press:true});
  for(let n=0;n<14;n++)tick(g,{axis:0,jump:true});
  tick(g,{axis:0,shoot:true});
  const airShot=g.shots.at(-1),start=airShot.y;
  assert.ok(start<y&&airShot.vy===0);
  until(g,()=>target.dead);
  assert.equal(airShot.y,start);
}

// An actual stage clear transfers the form and an unused shield exactly once.
{
  const g=new Game(0,undefined,{starter:'shield'});
  replay(g,upgradeRoute);
  const jumps=[1330,1540,1680,1785,1930];
  let release=0;
  for(let n=0;n<1200&&!g.won;n++){
    const press=g.p.x>=jumps[0];
    if(press){jumps.shift();release=n+30;}
    tick(g,{axis:1,jump:n<release,press,shoot:true});
  }
  assert.ok(g.won&&g.stars===3&&g.form==='fire'&&g.powers.shield);
  const progress=Progress.load(null);
  Progress.finish(progress,0,g.stars,g.coins,g);
  assert.equal(Progress.takeCarry(progress,10),null);
  const next=new Game(1,undefined,{},Progress.takeCarry(progress,1));
  assert.ok(next.form==='fire'&&next.powers.shield);
  assert.equal(Progress.takeCarry(progress,1),null);
}

// Thunder accelerates manually held shots, and never fires on its own.
for(const starter of ['thunder','shield']){
  const events=[],g=new Game(10,e=>events.push(e),{starter},carry);
  for(let n=0;n<60;n++)tick(g);
  assert.ok(!events.includes('shoot'));
  for(let frame=0;frame<24;frame++)tick(g,{axis:0,shoot:true});
  assert.equal(events.filter(e=>e==='shoot').length,starter==='thunder'?3:2);
}

// Petal Path. Take a star, shoot the first patrol and visit the vault before the flag.
function visitVault(g){
  const jumps=new Map([[21,21],[49,7],[63,7],[84,14],[140,21],[196,7],[210,14]]);
  let release=0;
  for(let f=0;f<252;f++){
    if(jumps.has(f))release=f+jumps.get(f);
    tick(g,{axis:1,jump:f<release,press:jumps.has(f),shoot:f===19});
  }
  assert.ok(g.canEnter()&&g.stars===1&&g.coins>0&&g.level.enemies[0].dead);
  tick(g,{axis:0,enter:true});
  assert.ok(g.inVault);
  until(g,()=>!g.inVault,{axis:1,shoot:true});
  until(g,()=>g.saved,right);
  assert.ok(g.portalUsed&&g.form==='fire');
}
for(const starter of ['shield','thunder','fire']){
  const options={starter,heart:true},events=[],g=new Game(10,e=>events.push(e),options,carry);
  visitVault(g);
  assert.equal(events.filter(e=>e==='shoot').length,1,'No attacks inside vaults');
  until(g,()=>g.form==='mini',right);
  assert.ok(g.p.shield>0&&g.deaths===0&&!g.wait);
  if(starter!=='fire')assert.ok(g.powers[starter]>0);
  // The lantern beetle's hop gives KoZay time to recover before the next bite.
  for(let n=0;n<90;n++)tick(g,{axis:0,shoot:true});
  assert.ok(!g.wait&&g.p.shield>0&&g.deaths===0);
  until(g,()=>g.wait>0,idle,35);
  assert.ok(g.restartPending&&g.saved);
  until(g,()=>!g.wait);
  const fresh=new Game(10,()=>{},options);
  assert.deepEqual(g.level,fresh.level);
  assert.deepEqual(g.p,fresh.p);
  assert.deepEqual(g.powers,fresh.powers);
  assert.deepEqual(g.options,options);
  assert.deepEqual([g.stars,g.coins,g.deaths,g.form],[0,0,1,'mini']);
  assert.ok(!g.saved&&!g.inVault&&!g.portalUsed&&!g.shots.length&&!g.firing);
  assert.deepEqual(events.filter(e=>['hurt','restart','respawn'].includes(e)),['hurt','hurt','restart']);
}

// An accidental fall retains the checkpoint, portal and loot.
{
  const g=new Game(10,undefined,{},carry);
  visitVault(g);
  until(g,()=>g.wait>0,{axis:1,shoot:true});
  const {level,coins,stars}=g;
  assert.ok(g.saved&&!g.restartPending&&g.p.y>240);
  until(g,()=>!g.wait);
  assert.equal(g.level,level);
  assert.deepEqual([g.p.x,g.coins,g.stars,g.form],[level.checkpoint,coins,stars,'mini']);
  assert.ok(g.saved&&g.portalUsed);
}

// Approach each guardian on the normal route. Stop on the arena floor and
// fire through the warning. Hits during the warning are blocked, then a
// straight shot can deal damage as the guardian commits to its attack.
for(const [offset,advance,attack] of [[3,45,'slam'],[7,15,'dive']]){
  const events=[],g=new Game(count+offset,e=>events.push(e),{},carry);
  replay(g,traces[offset],game=>game.boss.active);
  assert.ok(g.boss.active&&g.form==='fire');
  for(let n=0;n<55;n++)tick(g,n<advance?right:idle);
  const fire={axis:0,shoot:true};
  until(g,()=>events.includes('guard'),fire,35);
  assert.ok(g.boss.guard>0&&g.boss.windup>0);
  assert.equal(g.boss.hp,g.boss.maxHp);
  until(g,()=>events.includes('bossHit'),fire,60);
  assert.equal(g.boss.mode,'attack');
  assert.equal(g.boss.attack,attack);
  assert.equal(g.boss.hp,g.boss.maxHp-1);
  assert.ok(!events.includes('hurt'));

  // Replay a full moving fight and check the exact transition into fury.
  const fight=new Game(count+offset,undefined,{},carry);
  const attacks=new Set();
  replay(fight,traces[offset],({boss})=>{
    if(boss.mode==='attack')attacks.add(boss.attack);
    assert.equal(boss.fury,boss.hp*2<=boss.maxHp);
  });
  assert.ok(fight.won&&fight.form==='fire'&&!fight.deaths);
  assert.ok(attacks.has(attack)&&attacks.has(offset===7?'blaze':'rush'));
  if(offset===7)assert.ok(attacks.has('flare'));
}
console.log('42 spawn checks, hidden upgrades, carry, horizontal fire, guardian defenses, bites and falls passed.');
