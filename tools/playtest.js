// Run with node tools/playtest.js. Each replay uses only the public input controls.
'use strict';
const assert = require('node:assert/strict');
const {Game} = require('../app/src/main/assets/engine.js');
const dt = 1 / 60;
const idle = {axis: 0, press: false, jump: false};
const json = process.argv.includes('--json');
const traces = [];
const report = (...args) => { if (!json) console.log(...args); };

// Run right, holding each jump for half a second from the indicated world x.
// In Amber Ridge, wait for a favorable enemy patrol before setting off.
const routes = [
  [285, 397, 555, 660, 790, 1085, 1190, 1330, 1573, 1680, 1785, 1930],
  [172, 320, 474, 630, 855, 1090, 1200, 1310, 1418, 1640, 1930, 2285, 2420],
  [148, 297, 437, 573, 803, 936, 1150, 1415, 1526, 1640, 1764, 1940, 2241, 2570, 2710]
];
// Seven-frame input intervals covering moving platforms and boss patterns.
// r / l move, R / L move and jump, j jumps in place, a waits.
const laterStages = [
  'r13 R13 r1 R1 r3 R2 r5 R9 r1 R2 r9 R16 r1 R11 r1 R3 r3 R19 r1 R1 r1 R4 r1 R12 r1 R16 r1',
  'r3 R1 r9 R2 r11 R9 r1 R6 r1 R1 r5 R1 r2 R1 r5 R14 r1 R7 r1 R1 r5 R11 r1 R11 r1 R10 r4 R2 r5 l6 r3 l7 r4 l2 r8 a3 l10 r3 j8 r28',
  'R6 r7 R8 r1 R9 r1 R12 r1 R6 a1 R2 r30 R10 r1 R6 r1 R23 r1 R3 r1 R11 r1 R14 r1 R13 r1',
  'r15 R8 r1 R1 r4 R6 r1 R4 r1 R8 r1 R6 r1 R6 r1 R14 r1 R11 r1 R2 r4 R4 r1 R9 r1 R7 r1 R7 r1 R4 r1 R9 r1 R9 r1 R8 r1 R8 r1',
  'r6 R1 r8 R6 r1 R12 r1 R9 r1 R8 r1 R5 r1 R4 r1 R18 r1 R3 r6 R7 r1 R15 r1 R7 r1 R14 r1 R3 r7 R18 r1',
  'r4 R4 a1 r1 a1 r18 R5 r1 R5 r1 R15 r1 R7 r1 R1 r8 R7 r1 R3 r1 R23 r1 R11 r1 R1 r2 R12 r1 R20 r1 R12 r1 R6 r1',
  'r5 R2 r4 R9 r1 R2 r5 R1 r8 R6 r1 R6 r1 R7 r1 R3 r4 R2 r12 R5 r1 R10 r1 R1 r6 R1 r3 R1 r4 R11 r1 R8 r7 R7 r1 R10 r3 R2 r6 j13 r3 l9 r6 l6 r5 a8 l5 a3 r25',
];

function replay(index, jumps, actions) {
  const events = [], trace = [];
  const game = new Game(index, name => events.push(name));
  assert.ok(game.level.items.every(it => !['heart','grow','fire'].includes(it.kind)),
    game.level.name + ' starts with loose fruit');
  const start = game.p.x;
  function tick(axis,jump) {
    const prev=trace[trace.length-1];
    const press=jump&&(!prev||!prev.jump);
    if (prev&&prev.axis===axis&&prev.jump===jump) prev.frames++;
    else trace.push({axis,jump,frames:1});
    game.step(dt,{axis,jump,press});
  }
  if (actions) {
    for (const group of actions.split(' ')) {
      const key=group[0];
      const axis=/r/i.test(key)?1:/l/i.test(key)?-1:0;
      const jump=/[RLj]/.test(key);
      for (let f=0; f<7*Number(group.slice(1))&&!game.won; f++) tick(axis,jump);
    }
    if (!jumps) return {game,events,start,trace};
  }
  const delay = index === 1 ? 90 : 0;
  for (let frame = 0; frame < delay; frame++) tick(0,false);
  let next = 0, release = 0;
  for (let frame = 0; frame < 1800 && !game.won && !game.deaths; frame++) {
    const press = next < jumps.length && game.p.x >= jumps[next];
    if (press) {
      next++;
      release = frame + 30;
    }
    tick(1,frame<release);
  }
  return {game,events,start,trace};
}

const seen = new Set();
for (let index=0;index<10;index++){
  const {game: g, events,trace} = replay(index,routes[index],laterStages[index-3]);
  traces.push(trace);
  events.forEach(name=>seen.add(name));
  const {name, items, goal} = g.level;
  const count = kind => events.filter(event => event === kind).length;
  assert.ok(g.won && g.p.x >= goal, name + ' failed at x=' + g.p.x);
  assert.equal(g.deaths, 0);
  assert.equal(count('hurt'), 0);
  assert.equal(count('shoot'), 0, name + ' fired without an attack input');
  assert.equal(count('checkpoint'), 1);
  assert.equal(count('win'), 1);
  assert.equal(g.stars, 3);
  assert.equal(count('star'), g.stars);
  assert.equal(items.filter(it => it.kind === 'star' && it.taken).length, 3);
  assert.equal(items.filter(it => it.kind === 'coin' && it.taken).length, g.coins);
  assert.ok(g.coins > 0);
  if (index === 0) {
    assert.equal(g.form,'mini');
    assert.ok(count('stomp') > 0);
  } else if(index<3) assert.equal(count('spring'), 2);
  if(g.boss){
    assert.equal(count('boss'),1);
    assert.equal(count('fury'),1);
    assert.equal(count('block'),0);
    assert.equal(count('bossHit'),g.boss.maxHp);
    assert.equal(count('bossWin'),1);
    assert.equal(g.boss.hp,0);
    assert.ok(events.indexOf('bossWin')<events.indexOf('win'));
  }
  report(name, g.stars + '/3 stars,', g.coins + '/' + g.level.totalCoins + ' coins, no damage');
}
for(const effect of ['magnet','wings','shield','thunder','double']){
  assert.ok(seen.has(effect),'No command trace tested '+effect);
}

// Walk off an edge on either side of the first checkpoint.
for (const saved of [false, true]) {
  const {game: g, start, events} = replay(0, routes[0].slice(0, saved ? 7 : 1));
  assert.equal(g.deaths, 1);
  assert.equal(g.saved, saved);
  for (let frame = 0; frame < 90 && g.wait > 0; frame++) g.step(dt, idle);
  assert.equal(g.p.x, saved ? g.level.checkpoint : start);
  assert.ok(events.includes('respawn') && !events.includes('restart'));
  assert.equal(g.form, 'mini');
  assert.equal(g.stars, saved ? 1 : 0);
}

function jumpHeight(heldFrames) {
  const g = new Game(0);
  const floor = g.p.y;
  let height = 0;
  for (let frame = 0; frame < 60; frame++) {
    g.step(dt, {axis: 0, press: frame === 0, jump: frame < heldFrames});
    height = Math.max(height, floor - g.p.y);
  }
  assert.equal(g.p.y, floor);
  return height;
}
const tap = jumpHeight(1);
assert.ok(tap > 0 && jumpHeight(30) > tap);
const equipped=new Game(0,()=>{},{starter:'thunder'});
assert.equal(equipped.powers.thunder,10);
for(let i=0;i<601;i++)equipped.step(dt,idle);
assert.equal(equipped.powers.thunder,0);
report('Start and checkpoint respawns, variable jump height, fruit, power-ups, two stomp-only boss fights and starter gear passed');
if (json) console.log(JSON.stringify(traces));
