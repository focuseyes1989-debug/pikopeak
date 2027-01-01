// Two independent game instances receive the same ordered Bluetooth input frames.
// Run with node tools/duo_test.js. No network, WebView or saved game is needed.
'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const {Game,duoGap}=require('../app/src/main/assets/engine.js');
assert.equal(duoGap,168);
const dt=1/60,idle={axis:0};
function duo(index=0,emit,carry){
  return new Game(index,emit,{duo:true},carry);
}

// Exercise both ownership orders on uninterrupted terrain. The limit applies
// to separation, not speed: the two players can still run in step at the edge.
for(const flipped of [false,true]){
  const events=[],g=duo(0,name=>events.push(name),{form:'fire'});
  const [left,right]=flipped?[g.partner,g]:[g,g.partner];
  g.level.enemies=[];g.level.items=[];g.level.blocks=[];
  const run=(a,b,frames=1)=>{
    for(let k=0;k<frames;k++){
      const before=[left.p.x,right.p.x];
      g.step(dt,flipped?b:a,flipped?a:b);
      assert(Math.abs(right.p.x-left.p.x)<=duoGap);
      assert(Math.abs(left.p.x-before[0])<2.5&&Math.abs(right.p.x-before[1])<2.5);
    }
  };
  const west={axis:-1},east={axis:1};
  left.p.x=110;right.p.x=200;
  run(idle,east,60);
  assert.equal(left.p.x,110);assert.equal(right.p.x,278);
  assert.equal(right.p.vx,0);
  run(west,idle,30);
  assert.equal(left.p.x,110);assert.equal(right.p.x,278);
  run(east,east,18);
  assert(left.p.x>135&&right.p.x>303);
  assert(Math.abs(right.p.x-left.p.x-duoGap)<1e-8);
  run(west,west,30);
  assert(left.p.x<135&&right.p.x<303);
  assert(Math.abs(right.p.x-left.p.x-duoGap)<1e-8);
  run(idle,idle,10);
  const still=right.p.x;
  run(east,idle,25);
  assert.equal(right.p.x,still);
  run(west,idle,50);
  assert.equal(right.p.x,still);
  assert(Math.abs(left.p.x-(still-duoGap))<1e-8);
  left.p.x=110;right.p.x=270;
  run(west,east,20);
  assert(Math.abs(left.p.x-106)<1e-8&&Math.abs(right.p.x-274)<1e-8);
  run({...west,press:true,jump:true,shoot:true},{...east,press:true,jump:true,shoot:true});
  assert(left.p.vy<0&&right.p.vy<0&&g.shots.length===2);
  run(west,east,50);
  assert(left.p.ground&&right.p.ground);
  for(const [player,dir] of [[left,-1],[right,1]]){
    player.p.stun=.2;player.p.vx=95*dir;
  }
  run(idle,idle,15);
  assert(Math.abs(left.p.x-106)<1e-8&&Math.abs(right.p.x-274)<1e-8);
  run(east,west,85);
  assert(left.p.x>right.p.x&&Math.abs(left.p.x-right.p.x-duoGap)<1e-8);
  assert(!events.includes('respawn')&&!events.includes('hurt'));
}

// One world tick, two independent jump, move, and attack decisions.
{
  const events=[],g=duo(6,(...e)=>events.push(e),{form:'fire'});
  const mate=g.partner;
  assert.equal(mate.level,g.level);
  assert.equal(mate.shots,g.shots);
  assert.equal(mate.p.x,66);
  g.step(dt,{axis:1,shoot:true},{axis:-1,jump:true,press:true,shoot:true});
  assert.equal(g.time,dt);
  assert(g.p.x>94&&mate.p.x<66&&mate.p.y<g.p.y);
  assert.equal(events.filter(([name])=>name==='jump')[0][3],1);
  assert.deepEqual(g.shots.map(s=>s.vx),[285,-285]);
  const before=g.shots.map(s=>s.x);
  g.step(dt,idle,idle);
  g.shots.forEach((s,n)=>assert.equal(s.x,before[n]+s.vx*dt));
  const ferry=g.level.platforms.find(f=>f.moving);
  Object.assign(mate.p,{ground:ferry,x:ferry.x+14,y:ferry.y,vy:0});
  Object.assign(g.p,{x:mate.p.x-120,vx:0});
  g.step(dt,idle,idle);
  assert(Math.abs(mate.p.x-ferry.x-14)<1e-8);
  g.p.x=mate.p.x-duoGap;
  const still=g.p.x,oldFerry=ferry.x;
  g.step(dt,idle,idle);
  assert(ferry.x>oldFerry&&mate.p.ground===ferry);
  assert.equal(g.p.x,still);
  assert(mate.p.x-still<=duoGap);
}

// A pickup pays once, shares upgrades, and only the player struck by a bolt
// loses their form. The stronger teammate can carry power into the next level.
{
  const g=duo(),mate=g.partner;
  g.level.items=['grow','fire','wings','coin','star'].map(kind=>({kind,x:66,y:172}));
  g.step(dt,idle,idle);
  assert.equal(g.coins,1);assert.equal(g.stars,1);
  assert.equal(g.form,'fire');assert.equal(mate.form,'fire');
  assert(g.powers.wings&&mate.powers.wings);
  assert.notEqual(g.powers,mate.powers);
  g.shots.push({x:mate.p.x,y:mate.p.y-10,vx:20,vy:0,hostile:true});
  g.step(dt,idle,idle);
  assert.equal(g.form,'fire');assert.equal(mate.form,'mini');
  assert.equal(g.shots.length,0);
  g.powers.wings=0;
  const next=duo(1,undefined,g.teamCarry());
  assert.equal(next.partner.form,'fire');
  assert.equal(next.powers.wings,mate.powers.wings);
  assert.equal(next.partner.powers.wings,mate.powers.wings);
  const coin={kind:'coin',x:g.p.x,y:g.p.y-12};
  g.level.items.push(coin);
  mate.p.x=g.p.x;
  g.step(dt,idle,idle);
  assert.equal(g.coins,2);
  // Even with two runners the pop-up only experiences one gravity step.
  const fruit={kind:'grow',x:500,y:160,flight:{vy:-200,landing:170}};
  g.level.items.push(fruit);
  g.step(dt,idle,idle);
  assert.equal(fruit.flight.vy,-180);
}

// Partner-only interaction with a brick. Either runner can aim for the exit.
{
  const g=duo(),mate=g.partner;
  g.level.blocks=[{x:56,y:132,kind:'secret',prize:'grow',bump:0}];
  g.step(dt,idle,{axis:0,jump:true,press:true});
  for(let i=0;i<70;i++)g.step(dt,idle,{axis:0,jump:true});
  assert(g.level.blocks[0].broken);
  assert.equal(g.level.items.filter(item=>item.kind==='grow').length,1);
  assert.equal(g.form,'normal');assert.equal(mate.form,'normal');
}

// Respawns follow the surviving teammate without resetting the world.
// When both are out, they return together to the team's last checkpoint.
{
  const g=duo(),mate=g.partner;
  g.stars=2;g.coins=17;
  g.p.y=268;g.p.ground=null;
  g.step(dt,idle,idle);
  assert(g.wait&&!mate.wait);
  for(let i=0;i<45;i++)g.step(dt,idle,idle);
  assert(!g.wait&&g.p.shield>0&&g.p.ground);
  assert.equal(g.deaths,1);
  assert.equal(g.p.ground,mate.p.ground);
  const still=mate.p.x;
  for(let i=0;i<100;i++)g.step(dt,{axis:1},idle);
  assert.equal(mate.p.x,still);
  assert.equal(g.p.x,still+duoGap);
  const earned=g.coins;
  assert(earned>=17);
  g.saved=true;
  for(const a of [g,mate])Object.assign(a.p,{y:269,ground:null});
  for(let i=0;i<46;i++)g.step(dt,idle,idle);
  assert.equal(g.deaths,3);
  assert.equal(g.stars,2);assert.equal(g.coins,earned);
  assert(!g.wait&&!mate.wait&&g.p.shield&&mate.p.shield);
  assert.equal(g.p.x,g.level.checkpoint);
  assert(Math.abs(mate.p.x-g.p.x)<=25);
}

// Shared portals: let MaK enter and exit all 32 vaults while KoZay waits.
for(let index=10;index<42;index++){
  const g=duo(index),mate=g.partner;
  const main=g.level,{x,y}=main.portal;
  Object.assign(mate.p,{x,y,ground:main.platforms.find(b=>x>=b.x&&x<=b.x+b.w&&y===b.y)});
  Object.assign(g.p,{x:x-80,y:229,ground:null,vy:185});
  assert(g.canEnter()&&mate.canEnter());
  g.step(dt,idle,{axis:0,enter:true});
  assert(g.inVault&&mate.inVault&&mate.level===g.level);
  g.p.x=g.level.goal-duoGap;
  g.partner.p.x=g.level.goal;
  g.step(dt,idle,idle);
  assert.equal(g.level,main);
  assert.equal(g.partner.level,main);
  assert(!g.inVault&&!g.won&&!g.canEnter()&&g.portalUsed);
  assert.equal(mate.p.x,x);
  assert.equal(g.p.ground,mate.p.ground);
  assert(Math.abs(g.p.x-x)<=25);
}

// Neither the boss trigger nor an active fight drags the teammate through
// the entrance. Once inside, each runner respects the arena walls.
for(const flipped of [false,true]){
  const g=duo(4),{checkpoint}=g.level;
  const [rear,lead]=flipped?[g,g.partner]:[g.partner,g];
  const run=(a,b)=>g.step(dt,flipped?a:b,flipped?b:a);
  g.level.enemies=[];
  rear.p.x=checkpoint-130;lead.p.x=checkpoint+38;
  run(idle,{axis:1});
  assert(g.boss.active);
  assert.equal(rear.p.x,checkpoint-130);
  assert.equal(lead.p.x,checkpoint+38);
  for(let n=0;n<58;n++)run({axis:1},idle);
  assert(rear.p.x>checkpoint-10);
  for(let n=0;n<25;n++)run({axis:-1},idle);
  assert.equal(rear.p.x,checkpoint-10);
  assert.equal(lead.p.x,checkpoint+38);
}

// The guardian activates on MaK's approach, advancing one clock
// per tick. Friendly fire is disabled. A surviving runner can finish alone.
{
  const g=duo(4,undefined,{form:'fire'}),mate=g.partner;
  const {checkpoint,goal}=g.level;
  g.p.x=checkpoint;mate.p.x=checkpoint+80;
  g.step(dt,idle,idle);
  assert(g.boss.active);assert.equal(g.boss.clock,dt);
  assert.equal(mate.boss,g.boss);
  g.boss.hp=1;
  for(let i=0;i<60&&g.boss.hp;i++)g.step(dt,idle,{axis:0,shoot:true});
  assert.equal(g.boss.hp,0);
  g.p.x=goal-duoGap;mate.p.x=goal;
  g.step(dt,idle,idle);
  assert(g.won&&mate.won);
}

// Delays stagger the second jump sequence on tight platforms. A negative
// delay makes MaK lead. All 42 traces use normal controls and unmodified maps.
const delays={5:8,14:19,16:26,18:-9,20:6,22:1,26:1,28:14};
const peaks=JSON.parse(execFileSync(process.execPath,[join(__dirname,'playtest.js'),'--json']));
const routes=peaks.concat(require('./trails_routes.js'));
assert.equal(routes.length,42);
for(const [index,route] of routes.entries()){
  const events=[],host=duo(index,(...e)=>events.push(e)),client=duo(index);
  const moves=[];
  let held=false;
  for(const {axis,jump,frames} of route)for(let i=0;i<frames;i++){
    moves.push({axis,jump,press:jump&&!held});
    held=jump;
  }
  const delay=delays[index+1]||0;
  for(let n=0;n<moves.length+30;n++){
    // MaK runs to the first jump in Brass Keep while waiting for her cue.
    const a=moves[n]||{axis:1},b=moves[n-Math.abs(delay)]||(index===13?{axis:1}:idle);
    const frame=delay>=0?[a,b]:[b,a];
    host.step(dt,...frame);
    client.step(dt,...JSON.parse(JSON.stringify(frame)));
    assert(Math.abs(host.p.x-host.partner.p.x)<=duoGap,'distance at '+n+' in '+host.level.name);
    if(n%90===0)assert.equal(JSON.stringify(client),JSON.stringify(host),'step '+n+' in '+host.level.name);
  }
  assert.equal(JSON.stringify(client),JSON.stringify(host));
  assert(host.won,host.level.name);
  assert.equal(host.stars,3);
  assert.equal(events.filter(([name])=>name==='coin').length,host.coins);
  assert.equal(events.filter(([name])=>name==='win').length,1);
  if(host.boss)assert.equal(host.boss.hp,0);
}
console.log('Two-way 168-unit limit, solo movement at the edge, all 42 paired three-star paths, 10 bosses, 32 vaults and rescues passed.');
