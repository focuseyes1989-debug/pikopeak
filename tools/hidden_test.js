'use strict';
const assert=require('node:assert/strict');
const {Game,levelData}=require('../app/src/main/assets/engine.js');
const {count,trailCount}=require('../app/src/main/assets/progress.js');

// Recorded from the first spawn with no equipment or carried form. Count
// frames at 60 Hz. A capital R holds jump while moving right.
const route='r83 R30 r16 R30 r36 R30 r13 R30 r24 R30 r86 a10 j21 a38 j21 a38 R52 r35 a18 j21 a38'
  .split(' ').map(s=>({axis:/^r/i.test(s)?1:0,jump:/^[Rj]/.test(s),frames:Number(s.slice(1))}));
const equipped={heart:true,starter:'fire'};
const additions=L=>L.blocks.filter(b=>b.solid===false);
const covered=(a,b,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.y-b.y)<r;
const jumps=[{axis:0,jump:true,frames:21},{axis:0,jump:false,frames:49}];

function play(game,segments){
  let held=false;
  for(const {axis,jump,frames} of segments){
    for(let i=0;i<frames;i++){
      game.step(1/60,{axis,jump,press:jump&&!held});
      held=jump;
    }
  }
}

function testRoute(){
  const events=[];
  const game=new Game(0,id=>events.push(id));
  play(game,route);
  assert.deepEqual(events.filter(id=>['grow','fire','secret','hurt'].includes(id)),
    ['secret','grow','secret','fire']);
  assert.equal(game.form,'fire');
  assert.equal(game.deaths,0);
}

function testBrick(index,tile,form){
  const x=tile.x+10;
  const label=`level ${index}, ${form}, x=${x}, ${tile.prize||'empty'}`;
  const events=[];
  const game=new Game(index,id=>{
    events.push(id);
    if(id==='secret'){
      const reward=game.level.items.at(-1);
      assert.ok(!reward.taken&&reward.flight.vy<0,label);
      assert.equal(game.form,form,label);
    }
  },equipped,{form});
  const L=game.level;
  const b=L.blocks.find(b=>b.x===tile.x&&b.y===tile.y);
  const floor=L.platforms.filter(f=>!f.moving&&x>=f.x&&x<=f.x+f.w&&f.y>=b.y+20)
    .sort((a,b)=>a.y-b.y)[0];
  assert.ok(floor,label);
  // Isolate the local head-bump and landing. Leave patrols active at rewards.
  if(b.kind==='crack')L.enemies=[];
  Object.assign(game.p,{x,y:floor.y,ground:floor});
  play(game,jumps);
  assert.ok(b.broken&&game.p.ground&&!events.includes('hurt'),label+' '+events);
  const secret=b.kind==='secret';
  const next=form==='mini'?'normal':'fire';
  assert.equal(game.form,secret?next:form,label);
  assert.equal(b.used,secret,label);
  if(secret)assert.ok(L.items.at(-1).taken,label);
  // The first pickup was live. Isolate the repeat bump so an enemy shot
  // cannot knock the player sideways into a different, intact brick.
  L.enemies=[];
  game.shots.length=0;
  play(game,jumps);
  assert.equal(events.filter(id=>id==='secret').length,secret?1:0,label);
}

function testCampaign(){
  let rewards=0;
  for(let index=0;index<count+trailCount;index++){
    const L=levelData(index,equipped);
    const plain=levelData(index);
    const layout=L=>L.blocks.map(b=>[b.x,b.y,b.solid]);
    assert.deepEqual(layout(plain),layout(L));
    const secrets=L=>L.blocks.filter(b=>b.kind==='secret');
    assert.ok(secrets(plain).length>=2);
    assert.ok(secrets(plain).every(b=>b.prize==='auto'));
    assert.ok(secrets(L).every(b=>b.solid===false));
    assert.ok(additions(plain).some(b=>b.kind==='crack'));
    assert.equal(secrets(L).length,secrets(plain).length+2);
    assert.equal(secrets(L).filter(b=>b.prize==='grow').length,1);
    assert.equal(secrets(L).filter(b=>b.prize==='fire').length,1);
    assert.ok(!L.items.some(o=>['grow','heart','fire'].includes(o.kind)));
    assert.ok(!L.blocks.some(o=>['grow','heart','fire'].includes(o.kind)));
    const spawn=new Game(index,undefined,equipped);
    play(spawn,jumps);
    assert.equal(spawn.form,'mini');
    assert.ok(!spawn.level.items.some(o=>o.flight));
    for(const b of additions(L)){
      const x=b.x+10,y=b.y+10;
      const label=`level ${index}, x=${x}`;
      assert.ok(b.x>650,label);
      assert.ok(!L.blocks.some(o=>o!==b&&covered(b,o,20)),label);
      assert.ok(!L.items.some(o=>covered({x,y},o,17)),label);
      assert.ok(!L.platforms.some(f=>f.x-(f.range||0)<x+10&&f.x+f.w+(f.range||0)>x-10&&
        f.y>=b.y&&f.y<b.y+20),label);
      if(b.kind==='secret'){
        rewards++;
        assert.ok(Math.abs(x-L.checkpoint)>=56,label);
        assert.ok(!L.bossKind||x<L.checkpoint-40,label);
        assert.ok(additions(plain).some(o=>Math.abs(o.x-b.x)===20&&o.y===b.y),label);
      }
      if(b.prize!=='fire')testBrick(index,b,'mini');
      if(b.prize==='fire'||b.prize==='auto')testBrick(index,b,'normal');
    }
  }
  return rewards;
}

if(require.main===module){
  testRoute();
  if(process.argv.includes('--json'))console.log(JSON.stringify(route));
  else console.log(`${count+trailCount} levels, ${testCampaign()} hidden fruit including bonuses, and full first-stage upgrade route passed`);
}
module.exports=route;
