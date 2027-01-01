// Run with node tools/boss_routes.js. Reuse the public-input traces also read
// by the touch suite. Every stage starts at its real entrance.
'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const {Game}=require('../app/src/main/assets/engine.js');
const Progress=require('../app/src/main/assets/progress.js');
const peaks=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'playtest.js'),'--json']));
const routes=[...peaks,...require('./trails_routes.js')];
assert.equal(routes.length,42);

function replay(index,carry,stop){
  const events=[];
  const game=new Game(index,event=>events.push(event),{},carry);
  let held=false;
  for(const {axis,jump,frames} of routes[index]){
    for(let i=0;i<frames;i++){
      game.step(1/60,{axis,jump,press:jump&&!held});
      held=jump;
      if(stop&&stop(game))return {game,events};
    }
  }
  return {game,events};
}

// Head clearance and enemy contacts differ between Mini and taller forms.
// The fourth set takes the actual unlocked form and power timers forward.
const arenas=new Set();
for(const form of ['mini','normal','fire','carry']){
  const save=Progress.load(null);
  for(let index=0;index<routes.length;index++){
    const carry=form==='carry'?Progress.takeCarry(save,index):{form};
    const {game:g,events}=replay(index,carry);
    const label=g.level.name+' from '+form;
    assert.ok(g.won&&g.stars===3&&!g.deaths,label);
    assert.ok(!events.some(e=>['block','hurt','shoot'].includes(e)),label);
    if(g.boss){
      arenas.add(index);
      assert.equal(g.boss.hp,0,label);
      assert.equal(events.filter(e=>e==='bossHit').length,g.boss.maxHp,label);
      assert.equal(events.filter(e=>e==='fury').length,1,label);
    }
    if(form==='carry')Progress.finish(save,index,g.stars,g.coins,g);
  }
}
assert.equal(arenas.size,10);
const expected=['rock','flame','leaf','bubble','ice','spark','ember','petal'];
const casts=new Set(),guardians=new Set();

// Check that the marker drawn during a warning is a reliable dodge target.
// Use the actual movement traces, including direction changes and stomps.
for(const index of arenas){
  let lock=null;
  const missiles=new Set();
  const {game:g}=replay(index,{form:'mini'},({boss:b,shots})=>{
    for(const s of shots)if(s.hostile&&s.creep===undefined){
      missiles.add(s.kind);
      assert.ok([s.x,s.y,s.vx,s.vy].every(Number.isFinite));
    }
    if(b.hp<=0)return false;
    const target=[b.attack,b.dir,b.end,b.cue,...(b.marks||[])];
    if(b.mode==='windup'){
      if(!lock){
        assert.ok(b.windup>=.48,'Too little time to react on stage '+index);
        lock=target;
        if(b.world)casts.add(b.attack);
      }
      assert.deepEqual(target,lock);
      assert.ok(b.windup>0);
    }else if(b.mode==='attack'){
      assert.deepEqual(target,lock);
      assert.equal(b.windup,0);
    }else lock=null;
    return false;
  });
  assert.equal(g.boss.maxHp,5+Math.floor((g.level.world||(g.boss.kind==='golem'?1:2))/2));
  if(g.level.world){
    guardians.add(g.boss.kind);
    assert.deepEqual([...missiles],[expected[g.level.world-1]],g.level.name);
  }
}
assert.equal(guardians.size,8);
assert.equal(casts.size,24);

// Reproduce two old shortcuts: hold SHOOT at the entrance, or land one
// stomp and let automatic rebounds do the rest. Allow any earned shield
// to absorb the first blow, then check for actual damage and a living boss.
for(const index of arenas){
  for(const shoot of [false,true]){
    const {game:g,events}=replay(index,{form:'fire'},g=>
      g.boss.active&&(shoot||g.boss.hp<g.boss.maxHp));
    const label=g.level.name+(shoot?' stationary fire':' unattended rebounds');
    assert.ok(g.boss.active&&g.form==='fire',label);
    if(!shoot)assert.equal(g.boss.hp,g.boss.maxHp-1,label);
    for(let i=0;i<900&&g.boss.hp&&!events.includes('hurt');i++){
      g.step(1/60,{axis:0,jump:false,press:false,shoot});
    }
    assert.equal(events.includes('shoot'),shoot,label);
    assert.ok(events.includes('hurt')&&g.boss.hp>0&&!g.won,label);
  }
}

// Stone Watch has a second, higher approach. Waiting there used to
// stomp the golem automatically while every ranged attack passed below.
for(const jumpFrames of [15,21,28]){
  const {game:g,events}=replay(4,{form:'mini'},g=>g.p.ground?.x===2046);
  assert.equal(g.p.ground?.y,150);
  for(let i=0;i<7;i++)g.step(1/60,{axis:1});
  for(let i=0;i<jumpFrames;i++)g.step(1/60,{axis:1,jump:true,press:i===0});
  for(let i=0;i<60&&!g.p.ground;i++)g.step(1/60,{axis:0});
  assert.ok(g.boss.active&&g.p.ground?.y===113,'Stone Watch high shelf');
  for(let i=0;i<1200&&g.boss.hp&&!events.includes('hurt');i++)g.step(1/60,{axis:0});
  assert.ok(events.includes('hurt')&&g.boss.hp>0,'Stone Watch unattended shelf rebounds');
}
console.log('168 three-star routes passed. All ten bosses kept their warning targets and resisted idle rebounds and stationary shooting.');
