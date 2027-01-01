// Run using node tools/critter_test.js. The fixture leaves actual patrol,
// player physics, shots and damage handling in charge of a clear stretch.
'use strict';
const assert=require('node:assert/strict');
const {Game}=require('../app/src/main/assets/engine.js');
const Critters=require('../app/src/main/assets/critters.js');
const dt=1/60;
function lane(world,form='mini'){
  const g=new Game(10+(world-1)*4,undefined,{}, {form});
  const L=g.level;
  const e=L.enemies.find(e=>e.kind==='walk');
  Object.assign(e,{id:0,base:184,y:184,x:184,left:106,right:226,dir:-1,travel:-1,rest:0});
  L.enemies=[e];L.items=[];L.springs=[];L.blocks=[];
  return {g,e};
}

const projectiles={3:'leaf',4:'bubble',6:'spark',7:'ember'};
const species=new Set();
for(let w=1;w<=8;w++){
  const {g,e}=lane(w);
  species.add(e.species);
  g.step(dt,{axis:0});
  const aim=e.aim;
  assert.ok(e.warn>=.45&&e.warn<=.7&&e.action===0);
  const before=JSON.stringify(g);
  const path=Critters.preview(e);
  assert.equal(before,JSON.stringify(g),'preview mutated the attack');
  assert.ok(path.length>=5&&path.flat().every(Number.isFinite));
  const x=e.x;
  while(e.warn>0){
    assert.equal(g.shots.length,0);
    g.step(dt,{axis:-1});
    assert.equal(e.x,x);
    assert.equal(e.aim,aim);
  }
  assert.ok(e.action>0);
  if(projectiles[w]){
    const s=g.shots[0];
    assert.ok(s.hostile&&s.creep===0&&s.kind===projectiles[w]);
    if(w===3)assert.ok(s.vx<0&&s.vy===0);
    if(w===4)assert.ok(s.gravity>0&&s.bounces===1);
    if(w===6)assert.ok(s.x===aim&&s.vx===0&&s.vy>0);
    if(w===7)assert.ok(s.gravity>0&&s.vy<0);
    g.defeat(e);g.step(dt,{axis:0});
    assert.ok(!g.shots.length,'Defeated attacker still has live shots');
  }else{
    const heights=[],speed=[];
    while(e.action>0){
      const start=e.x;
      g.step(dt,{axis:-1});heights.push(e.base-e.y);speed.push(start-e.x);
      assert.ok(e.x>=e.left&&e.x<=e.right);
    }
    assert.ok(!g.shots.length&&!g.deaths&&e.rest>0);
    if(w===1)assert.ok(Math.max(...heights)>18);
    if(w===2)assert.ok(speed[0]>speed[Math.floor(speed.length/2)]*2);
    if(w===5)assert.ok(speed[0]<speed[Math.floor(speed.length/2)]/3);
    if(w===8){
      const peaks=heights.filter((h,i)=>h>heights[i-1]&&h>=heights[i+1]);
      assert.ok(peaks.length===2&&peaks[1]>peaks[0]);
    }
  }

  // Any family can still be defeated with a straight shot, or by landing
  // on its head. Interrupting a warning must cancel the pending attack.
  for(const method of ['stomp','shoot']){
    const {g,e}=lane(w,method==='stomp'?'mini':'fire');
    g.step(dt,{axis:0});
    if(method==='stomp')Object.assign(g.p,{x:e.x,y:e.y-17,vy:155,ground:null});
    for(let n=0;n<25&&!e.dead;n++)g.step(dt,{axis:0,shoot:method==='shoot'&&n===0});
    assert.ok(e.dead&&!g.deaths,w+' '+method);
    for(let n=0;n<80;n++)g.step(dt,{axis:0});
    assert.ok(!g.shots.length&&!g.deaths);
  }
}
assert.equal(species.size,8);
console.log('Eight enemy families, attack paths, fixed targets, shot ownership, stomps and straight fire passed.');
