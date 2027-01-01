// Run with node tools/carry_test.js. Saves are written only to this in-memory store.
'use strict';
const assert=require('node:assert/strict');
const Progress=require('../app/src/main/assets/progress.js');
const {Game}=require('../app/src/main/assets/engine.js');
const db=new Map();
const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
const reload=data=>{
  assert.ok(Progress.save(storage,data));
  return Progress.load(storage);
};
const next=(data,index,options={})=>new Game(index,undefined,options,Progress.takeCarry(data,index));
const empty={wings:0,magnet:0,thunder:0,shield:0};
const powers={wings:3.25,magnet:4.5,thunder:1.5,shield:1};

// Saves with pending rewards in both original level ranges survive a cold launch.
let data=Progress.load(storage);
const fire={form:'fire',powers:{...powers}};
Progress.finish(data,0,2,6,fire);
Progress.finish(data,13,1,3,{form:'normal',powers:empty});
fire.powers.wings=0;
data=reload(data);
assert.equal(data.wallet,24);
assert.equal(next(data,0).form,'mini');
assert.equal(next(data,10).form,'mini');
const world2=next(data,14);
assert.equal(world2.form,'normal');
assert.deepEqual(world2.powers,empty);
const stage2=next(data,1);
assert.equal(stage2.form,'fire');
assert.deepEqual(stage2.powers,powers);
assert.equal(stage2.coins+stage2.stars+stage2.shots.length,0);
assert.ok(!stage2.saved&&!stage2.portalUsed&&!stage2.won&&!stage2.p.shield);
stage2.step(1/60,{axis:0,shoot:true});
assert.equal(stage2.shots.length,1);
assert.ok(stage2.powers.wings<powers.wings);
data=reload(data);
assert.equal(next(data,1).form,'mini');
assert.equal(next(data,14).form,'mini');
assert.equal(data.wallet,24);

// Entering with a carried form must not restore it when Mini restarts after a bite.
Progress.finish(data,13,0,0,{form:'fire',powers});
const g=next(data,14,{starter:'thunder'});
assert.equal(g.powers.thunder,10);
assert.equal(g.powers.shield,1);
for(let k=0;k<200&&g.form==='fire';k++)g.step(1/60,{axis:1});
assert.equal(g.form,'mini');
assert.equal(g.deaths,0);
for(let k=0;k<320&&!g.deaths;k++)g.step(1/60,{axis:g.p.shield?0:1});
assert.equal(g.deaths,1);
while(g.wait>0)g.step(1/60,{axis:0});
assert.equal(g.form,'mini');
assert.equal(g.p.x,94);
assert.deepEqual(g.powers,{...empty,thunder:10});

// Mini stays Mini and only active powers follow.
Progress.finish(data,14,0,0,{form:'mini',powers:{shield:1,magnet:0}});
const mini=next(data,15);
assert.equal(mini.form,'mini');
assert.deepEqual(mini.powers,{...empty,shield:1});
// Replaying earlier levels must never displace a later pending reward.
Progress.finish(data,15,3,0,{form:'normal',powers:empty});
Progress.finish(data,10,2,0,fire);
assert.equal(next(reload(data),16).form,'normal');
for(const index of [9,41]){
  Progress.finish(data,index,3,0,fire);
  assert.equal((index===9?data:data.trails).carry,undefined);
  if(index===9)assert.equal(next(reload(data),16).form,'normal');
}
assert.equal(next(data,10).form,'mini');
data.carry={slot:1,form:'invalid',powers};
data.trails.carry={slot:32,form:'fire',powers};
data=reload(data);
assert.equal(data.carry,undefined);
assert.equal(data.trails.carry,undefined);
// Level 10 carries power into level 11 once, even after quitting.
for(const form of ['fire','normal','mini']){
  let summit=Progress.load(null);
  for(let i=0;i<9;i++)Progress.finish(summit,i,0,0);
  Progress.finish(summit,9,0,0,{form,powers});
  summit=reload(summit);
  assert.equal(Progress.continueIndex(summit),10);
  assert.equal(next(summit,9).form,'mini');
  const first=next(summit,10);
  assert.equal(first.form,form);
  assert.deepEqual(first.powers,powers);
  assert.equal(next(reload(summit),10).form,'mini');
}
// A subsequent Mini clear replaces the unclaimed reward for the same level.
const replay=Progress.load(null);
Progress.finish(replay,9,3,0,fire);
Progress.finish(replay,9,0,0,{form:'mini',powers:empty});
assert.equal(Progress.takeCarry(reload(replay),10),null);
// A replay of level 10 can still carry powers if no later reward is pending.
Progress.finish(replay,10,1,0);
Progress.finish(replay,9,3,0,{form:'normal',powers});
assert.equal(next(reload(replay),10).form,'normal');
// Every eligible stage hands off its active effects exactly once.
let campaign=Progress.load(null);
for(let i=0;i<Progress.total;i++){
  assert.equal(Progress.continueIndex(campaign),i);
  const g=next(campaign,i);
  assert.equal(g.form,i?'fire':'mini');
  assert.deepEqual(g.powers,i?powers:empty);
  assert.equal(Progress.takeCarry(campaign,i),null);
  Progress.finish(campaign,i,3,0,{form:'fire',powers});
  campaign=reload(campaign);
}
assert.equal(campaign.carry,undefined);
assert.equal(campaign.trails.carry,undefined);
console.log('All 41 power handoffs, save/reload, retries, firing, final clear and reward preservation passed.');
