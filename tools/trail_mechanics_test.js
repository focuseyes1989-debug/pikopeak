// Run with node tools/trail_mechanics_test.js. Test controls at the game's fixed tick.
'use strict';
const assert=require('node:assert/strict');
const {Game}=require('../app/src/main/assets/engine.js');
const {count:storyCount,trailCount}=require('../app/src/main/assets/progress.js');
const dt=1/60,idle={axis:0};
function ticks(g,n,input=idle){
  for(let i=0;i<n;i++)g.step(dt,input);
}

// Small training space to isolate single-tile and seam collisions.
function fixture(kind,x=84,y=124,form='normal'){
  const events=[];
  const g=new Game(storyCount,(...e)=>events.push(e),{},{form});
  g.level.blocks=[{x,y,kind,used:false,broken:false,bump:0}];
  g.level.items=[];
  g.level.enemies=[];
  return {g,events,b:g.level.blocks[0]};
}
function jump(g){
  g.step(dt,{axis:0,press:true,jump:true});
  ticks(g,3,{axis:0,jump:true});
}
for(const kind of ['coin','shield','magnet','wings','thunder','crack']){
  const {g,b,events}=fixture(kind);
  jump(g);
  assert.equal(g.p.y,166);
  assert.equal(g.p.vy,0);
  const broken=kind==='crack';
  assert.equal(b.broken,broken);
  assert.equal(b.used,!broken);
  assert.deepEqual(events[1],[broken?'break':'bump',94,134]);
  if(!broken)assert.equal(b.bump,.2);
  if(kind==='coin')assert.equal(g.coins,1);
  else if(!broken)assert.ok(g.powers[kind]>0);
  ticks(g,50);
  assert.equal(b.bump,0);
  jump(g);
  ticks(g,17,{axis:0,jump:true});
  assert.equal(events.filter(e=>e[0]===(broken?'break':kind)).length,1);
  assert.equal(g.p.y<124,broken);
}
// The hidden row should feel identical whether a brick contains fruit or not.
for(const [prior,kind,form] of [['mini','grow','normal'],['normal','fire','fire']]){
  const {g,b,events}=fixture('secret',84,122,prior);
  const empty=fixture('crack',84,122,prior);
  b.solid=empty.b.solid=false;
  b.prize='auto';
  replay(g,'j1');
  replay(empty.g,'j1');
  assert.ok(empty.b.broken&&!empty.b.used&&!empty.g.level.items.length);
  assert.ok(b.used&&b.broken&&g.p.vy<0);
  assert.deepEqual([g.p.y,g.p.vy],[empty.g.p.y,empty.g.p.vy]);
  const fruit=g.level.items.find(it=>it.kind===kind&&it.x===94);
  assert.ok(fruit&&!fruit.taken&&fruit.flight.vy<0);
  assert.equal(g.form,prior);
  replay(g,'a7 j1 a7');
  assert.ok(fruit.taken);
  assert.equal(g.form,form);
  assert.deepEqual(events.map(e=>e[0]).filter(e=>['secret','grow','fire'].includes(e)),
    ['secret',kind]);
}
const seam=fixture('coin',73).g;
seam.level.blocks.push({x:93,y:124,kind:'coin',bump:0});
jump(seam);
assert.equal(seam.coins,1);
assert.equal(seam.level.blocks[1].used,true);
const wall=fixture('coin',174,164).g;
ticks(wall,50,{axis:1});
assert.equal(wall.p.x,168);
assert.equal(wall.p.vx,0);
wall.step(dt,{axis:1,jump:true,press:true});
ticks(wall,12,{axis:1,jump:true});
ticks(wall,60);
assert.equal(wall.p.ground,wall.level.blocks[0]);
assert.equal(wall.coins,0);
ticks(wall,40,{axis:1});
ticks(wall,60,{axis:-1});
assert.equal(wall.p.x,200);
assert.equal(wall.p.vx,0);

function distance(){
  const {g}=fixture('coin',350);
  ticks(g,20,{axis:1});
  const x=g.p.x,vx=g.p.vx;
  let height=0;
  for(let frame=0;frame<60;frame++){
    g.step(dt,{axis:1,jump:true,press:frame===0});
    height=Math.max(height,184-g.p.y);
    if(g.p.ground)return {length:g.p.x-x,vx,height};
  }
  throw Error('Jump failed to land');
}
const walk=distance();
assert.equal(walk.vx,145);
assert.ok(walk.height>60&&walk.length>110);
console.log('Walking jumps, all block faces, power rewards and one-shot payouts passed.');

// Seven frames per unit. r/l move, R/L move and jump, j jumps in place, a waits.
// Each route enters the optional portal directly from spawn with ordinary controls.
const gates=[
  // World 1
  'r3 R3 r1 R1 r1 R1 r2 R2 r6 R3 r5 R1 r1 R2 r4',
  'r3 R2 r2 R2 r10 R1 r4 R1 r6 R2 r1 R1 r1 R2 r2 R1 r21',
  'r1 R3 r5 R3 r6 R1 r6 R1 r1 R1 r1 R2 r3',
  'r3 R3 r5 R4 r1 R1 r1 R1 r5',
  // World 2
  'r1 R19 r1 R1 r5 R5 r1 R12 r1 R2 r2 R6 r1',
  'r1 R3 r4 R1 r12 R3 r5',
  'j3 a5 R16 r1 R1 r9 R6 r1',
  'r1 R3 r4 R2 r6 R3 r5 R1 r4 R2 r1 R1 r1 R1 r3 R5 r4 R2 r2 R1 r1 R2 r2 R3 r3 R2 r3',
  // World 3
  'R8 r1 R7 r1 R11 r1 R6 r1',
  'r2 R7 r1 R7 r1 R4 r1 R6 r1 R7 r1 R3 r4 R2 r4',
  'r2 R23 r1 R2 r7 R1 r4',
  'r9 R7 r1 R5 r1 R1 r10 R4 r1 R7 r1',
  // World 4
  'r3 R14 r1 R7 r1',
  'r2 R7 r1 R4 r1 R1 r4 R11 r1 R2 r3',
  'R7 r1 R4 r1 R8 r1 R8 r1 R10 r1 R2 r3 R7 r1 R2 r2',
  'r7 R9 r1 R2 r3 R1 r5 R5 r1 R1 r2',
  // World 5
  'r6 R22 r1 R4 r1 R1 r3',
  'R7 r1 R6 r1 R9 r1 R4 r1 R6 r6 R1 r7',
  'R19 r1 R6 r1 R6 r1 R7 r7 R1 r4 R4 r1 R13 r1',
  'r7 R6 r1 R5 r1 R5 r1 R10 r1 R1 r8 R6 r1',
  // World 6
  'r2 R8 r1 R11 r1 R3 r3 R1 r1 R8 r1',
  'r9 R19 r1 R6 r1 R15 r1',
  'r1 R8 r1 R13 r1 R1 r11 R2 r3',
  'R16 r1 R5 r1 R3 r2 R6 r4',
  // World 7
  'R8 r1 R10 r1 R5 r1 R5 r1 R7 r1 R9 r1 R16 r1',
  'R18 r1 R2 r8 R1 r3 R5 r1 R2 r4 R7 r1',
  'R10 r5 R13 r1 R6 r1 R1 r4 R2 r3',
  'R8 r1 R11 r1 R7 r1 R1 r3 R13 r1 R5 r1 R2 r2',
  // World 8
  'R8 r1 R15 r1 R6 r1 R3 r1 R6 r1',
  'R21 r1 R7 r1 R14 r1',
  'r18 R3 r1 R1 r9 R2 r1 R1 r5',
  'R13 r1 R5 r1 R7 r1 R10 r1 R6 r1 R6 r1 R1 r6',
];
const collectHeart='r1 R3 r1 R3 r3 a1 R3 r1 j1 L2 l4 L2';
function replay(game,actions) {
  let held=false;
  for(const group of actions.split(' ')){
    const key=group[0],axis=/r/i.test(key)?1:/l/i.test(key)?-1:0,jump=/[RLj]/.test(key);
    for(let f=0;f<7*Number(group.slice(1));f++){
      game.step(dt,{axis,jump,press:jump&&!held});
      held=jump;
    }
  }
}
assert.equal(gates.length,trailCount,'Every trail needs a vault route');
for(const [offset,path] of gates.entries()){
  const events=[],g=new Game(storyCount+offset,type=>events.push(type));
  const main=g.level;
  assert.ok(main.items.every(it=>!['grow','heart','fire'].includes(it.kind)),
    main.name+' starts with loose fruit');
  assert.ok(!main.blocks.some(b=>b.kind==='secret'&&b.x<main.platforms[0].x+main.platforms[0].w),
    main.name+' has a secret on the starting platform');
  assert.equal(g.canEnter(),false);
  replay(g,path);
  assert.ok(g.canEnter(),main.name+' portal was unreachable');
  const {stars,coins,saved,boss,time}=g;
  const {x,y}=g.p;
  g.step(dt,{axis:0,enter:true});
  assert.ok(g.inVault&&g.portalUsed&&!g.canEnter());
  const row=g.level.blocks;
  assert.equal(row.filter(b=>b.kind==='secret').length,1);
  assert.equal(row.filter(b=>b.kind==='crack').length,2);
  assert.ok(row.every(b=>!g.level.items.some(it=>
    Math.abs(it.x-(b.x+10))<17&&Math.abs(it.y-(b.y+10))<17)));
  assert.equal(g.boss,null);
  const inRoom=g.level.items.filter(item=>item.kind==='coin').length;
  const onTrail=main.items.concat(main.blocks).filter(item=>item.kind==='coin').length;
  assert.equal(main.totalCoins,onTrail+inRoom);
  replay(g,collectHeart);
  assert.equal(g.coins,coins+inRoom);
  // After sweeping the heart, stop beneath the hidden reward on the far side.
  const slot=row.findIndex(b=>b.kind==='secret');
  assert.equal(g.form,'mini');
  replay(g,'r'+(12+slot)+' a2 j1 a7');
  assert.ok(row[slot].broken&&row[slot].used);
  assert.equal(g.form,'normal');
  assert.deepEqual(events.filter(e=>['secret','grow','fire'].includes(e)),['secret','grow']);
  for(let i=0;i<200&&g.inVault;i++)g.step(dt,{axis:1});
  assert.equal(g.level,main);
  assert.equal(g.form,'normal');
  assert.equal(g.boss,boss);
  assert.deepEqual([g.p.x,g.p.y,g.stars,g.saved,g.time],[x,y,stars,saved,time]);
  assert.equal(g.coins,coins+inRoom);
  assert.equal(g.deaths,0);
  assert.ok(!events.includes('hurt'),main.name+' gate route took damage');
  assert.ok(!events.includes('shoot'),main.name+' gate route fired without an attack input');
  assert.ok(!g.won&&!g.inVault&&!g.canEnter());
  g.step(dt,{axis:0,enter:true});
  assert.equal(g.level,main);
  assert.deepEqual(events.filter(e=>e.startsWith('vault')),['vaultIn','vaultOut']);
  assert.equal(events.includes('win'),false);
  assert.equal(events.filter(e=>e==='checkpoint').length,Number(saved));
  console.log(main.name,'portal entered, all',inRoom,'coins collected, returned once.');
}

