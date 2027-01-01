// Public-control replays at 60Hz. No starter equipment or shooting.
// Each run-length unit lasts seven frames. Uppercase adds jump. j jumps in place.
'use strict';
const assert=require('node:assert/strict');
const {Game}=require('../app/src/main/assets/engine.js');
const {cycles}=require('../app/src/main/assets/guardians.js');
const {count:storyCount,perWorld,trailCount}=require('../app/src/main/assets/progress.js');
const finishes=[
  // World 1
  'r4 R6 r1 R8 r1 R14 r1 R1 r9 R6 r1 R10 r1 R9 r1 R18 r1',
  'R6 r1 R6 r1 R13 r1 R3 r2 R6 r10 R8 r1 R4 r1 R13 r1 R19 r1',
  'r8 R12 r1 R12 r1 R15 r1 R5 r1 R8 r1 R6 r1 R6 r1 R17 r1 R1 r1 R4 r1',
  'r3 R7 r1 R10 r1 R1 r3 R6 r1 R8 r1 R19 r1 R10 r1 R12 r1 R3 r3 R1 r4 a14 l6 r3 a9 r6 l9 a31 r25',
  // World 2
  'r1 R8 r1 R5 r1 R7 r1 R3 r4 R7 r1 R6 r1 R8 r1 R6 r1 R7 r1 R6 r1 R13 r1 R17 r1',
  'r9 R1 r18 R1 r7 R17 r1 R15 r1 R6 r1 R3 r6 R3 r2 R1 r6 R14 r1',
  'R15 r1 R3 r2 R11 r1 R7 r1 R4 r1 R9 r1 R18 r10 R8 r1 R6 r1 R11 r1 R8 r1',
  'R8 r1 R5 r1 R9 r1 R19 r1 R11 r1 R7 r1 R12 r1 R6 j2 r6 R6 r1 R15 r1 R1 r3 R1 r2 a16 l8 r5 j30 L4 r4 a5 j12 r28',
  // World 3
  'R7 r1 R5 r1 R17 r1 R13 r1 R7 r1 R9 r1 R7 r1 R5 r1 R13 r1 R3 r5 R2 r4',
  'r2 R7 r1 R6 r1 R2 r3 R6 r1 R6 r1 R5 r1 R1 r3 R7 r1 R21 r1 R6 r1 R5 r1 R5 r1 R6 r1 R8 r1',
  'r1 R8 r1 R15 r1 R2 r7 R11 r1 R10 r1 R7 r1 R4 r1 R9 r1 R1 r7 R17 r6',
  'R7 r1 R7 r1 R11 r1 R1 r5 R11 r1 R1 r3 R3 r2 R7 r1 R7 r5 R1 r4 R4 r1 R1 r3 R5 a1 R6 r2 R7 l2 a11 l6 r4 l3 a10 r8 l5 a4 l5 a37 j7 r27',
  // World 4
  'r3 R20 r1 R5 r1 R22 r1 R1 r1 R11 r1 R1 r6 R11 r1 R12 r1 R3 r4 R1 r4',
  'r1 R8 r1 R7 r1 R5 r1 R13 r1 R19 r1 R6 r3 R5 r1 R7 r1 R4 r1 R1 r3 R13 r1 R3 r4 R2 r4',
  'R7 r1 R4 r1 R3 r4 R7 r1 R6 r1 R6 r1 R11 r1 R7 r1 R3 r4 R10 r1 R3 r3 R10 r1 R17 r1 R8 r1',
  'r2 R5 r1 R9 r1 R8 r1 R6 r1 R1 r7 R7 r14 R6 r1 R5 r1 R6 r1 R3 r2 R2 r1 R3 r1 R11 r1 R1 r2 R3 r3 a12 l6 r3 R2 j9 l16 R10 l2 r6 l7 r28',
  // World 5
  'R7 r1 R22 r1 R1 r4 R13 r1 R15 r1 R5 r1 R9 r1 R1 r13 R8 r1 R1 r5 R2 r4',
  'R14 r1 R6 r1 R3 r1 R1 r3 R14 r1 R13 r1 R8 r1 R6 r1 R1 r10 R7 r1 R13 r1 R2 r3 R7 r1',
  'R8 r1 R2 r2 R18 r1 R6 r1 R1 r6 R6 r1 R4 r1 R16 r1 R8 r1 R8 r1 R3 r1 R15 r1 R7 r1 R7 r1',
  'a8 r3 R6 r1 R4 r1 R9 r1 R8 r1 R3 r2 R3 r6 R2 r6 R1 r16 R6 r1 R6 r1 R2 r1 R14 r1 R9 r4 R2 r2 a15 l3 a13 r17 L4 a10 l4 r6 l7 r25',
  // World 6
  'r2 R8 r1 R5 r1 R13 r1 R6 r1 R17 r1 R15 r1 R7 r1 R2 r3 R6 r1 R5 r1 R12 r7',
  'r1 R9 r1 R17 r1 R8 r1 R22 r1 R5 r1 R11 r1 R4 r1 R33 r1 R1 r4',
  'r1 R8 r1 R13 r1 R1 r6 R11 r1 R9 r1 R8 r1 R4 r1 R9 r1 R3 r6 R10 r1 R1 r2 R1 r15 R11 r1',
  'R8 r1 R4 r1 R16 r1 R5 r7 R8 r1 R17 r1 R4 r10 R13 r2 R13 r1 R2 r2 R2 r7 l3 a8 l6 r3 l3 a4 r3 l4 r3 R3 a8 l10 r12 a6 r29',
  // World 7
  'R8 r1 R7 r1 R3 r3 R7 r1 R1 r8 R9 r1 R8 r1 R8 r1 R6 r1 R1 r8 R6 r1 R1 r5 R13 r1 R5 r1 R8 r1',
  'R11 r19 R1 r4 R10 r1 R16 r1 R4 r1 R23 r1 R4 r1 R6 r1 R13 r1 R8 r1',
  'R7 r1 R3 r2 R15 r1 R6 r1 R6 r1 R9 r1 R7 r1 R4 r1 R10 r1 R11 r1 R15 r1 R7 r1 R13 r1 R2 r1 R3 r1',
  'R8 r1 R6 r1 R7 r1 R11 r13 R6 r1 R8 r1 R7 r1 R9 r1 R9 r1 R1 r1 R5 r1 R1 r4 R10 r1 R3 j1 r1 R8 l18 R2 r2 a6 R2 l4 r5 a13 l2 r10 l4 a9 l3 j5 r26',
  // World 8
  'R8 r1 R5 r1 R6 r1 R9 r1 R10 r1 R8 r1 R6 r1 R5 r1 R6 r1 R9 r1 R2 r4 R1 r2 R14 r1 R13 r1 R1 r2 R8 r1',
  'r4 R3 r7 R23 r1 R8 r1 R1 r3 R17 r1 R21 r1 R22 r1 R11 r1 R7 r1',
  'r15 R4 r1 R10 r1 R7 r1 R7 r1 R7 r1 R5 r1 R7 r1 R5 r1 R15 r1 R13 r1 R6 r1 R5 r1 R13 r1 R2 r5',
  'R9 r1 R4 r1 R6 r1 R5 r1 R4 r1 R5 r1 R6 r1 R16 r1 R21 r1 R10 r1 R5 r1 R1 r7 R6 r1 R1 r7 R4 r4 j2 r3 a22 r4 l8 R3 a9 l3 r8 l3 L2 l2 a11 r3 l7 j10 r30',
];
function play(index,sequence){
  const events=[],trace=[],completed=new Set();
  const warned=new Set(),attacked=new Set();
  const game=new Game(index,event=>events.push(event));
  let held=false;
  for(const group of sequence.split(' ')){
    const key=group[0],axis=/r/i.test(key)?1:/l/i.test(key)?-1:0;
    const jump=/[RLj]/.test(key);
    let frames=0;
    while(frames<Number(group.slice(1))*7&&!game.won){
      game.step(1/60,{axis,jump,press:jump&&!held});
      for(const enemy of game.level.enemies){
        if(enemy.dead)continue;
        if(enemy.warn>0)warned.add(enemy);
        if(enemy.action>0&&!attacked.has(enemy)){
          assert.ok(warned.has(enemy),game.level.name+' attack without warning');
          attacked.add(enemy);
        }
      }
      // Wait for the entire move, including late shots and landings.
      if(game.boss?.mode==='rest')completed.add(game.boss.attack);
      held=jump;
      frames++;
    }
    trace.push({axis,jump,frames});
  }
  assert.equal(game.deaths,0,game.level.name);
  assert(!events.includes('hurt'),game.level.name);
  assert(!events.includes('shoot'),game.level.name+' fired without an attack input');
  assert.ok(attacked.size>0,game.level.name+' missed its world-specific patrol attack');
  return {game,events,trace,completed};
}
assert.equal(finishes.length,trailCount,'Every trail needs a finish route');
const traces=finishes.map((sequence,i)=>{
  const index=storyCount+i;
  const {game,events,trace,completed}=play(index,sequence);
  const L=game.level;
  const count=name=>events.filter(event=>event===name).length;
  assert(game.won&&game.p.x>=L.goal,L.name+' failed at x='+game.p.x);
  assert.equal(game.stars,3);
  assert.equal(L.items.filter(it=>it.kind==='star').length,3);
  assert.equal(count('star'),3);
  assert.equal(count('coin'),game.coins);
  assert(game.coins>0&&game.coins<=L.totalCoins);
  assert.equal(count('checkpoint'),1);
  assert.equal(count('win'),1);
  if(i===0)assert.equal(game.form,'mini');
  assert.equal(!!L.bossKind,(i+1)%perWorld===0,L.name+' guardian schedule');
  if(L.bossKind){
    assert.deepEqual([...completed],cycles[L.bossKind],L.name+' full attack cycle');
    assert.equal(count('boss'),1);
    assert.equal(count('fury'),1);
    assert.equal(count('block'),0);
    assert.equal(game.boss.hp,0);
    assert.equal(count('bossHit'),game.boss.maxHp);
    assert.equal(count('bossWin'),1);
    assert(events.indexOf('bossWin')<events.indexOf('win'));
  }
  if(require.main===module&&!process.argv.includes('--json'))
    console.log(L.name,'3/3 stars,',game.coins,'coins, no damage');
  return trace;
});
if(require.main===module&&process.argv.includes('--json'))console.log(JSON.stringify(traces));
module.exports=traces;

