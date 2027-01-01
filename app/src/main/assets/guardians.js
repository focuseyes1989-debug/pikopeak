// Shared attack scripts for the eight trail arenas. An attack is committed at
// the beginning of its tell. Both stage renderers read these same targets.
const Guardians=(()=>{
  'use strict';
  const {sin,cos,PI,min,max,abs}=Math;
  const cycles={
    golem:['slam','rush','burst'],
    dragon:['dive','flare','blaze'],
    mantis:['sickle','pounce','slash'],
    crab:['bubble','pincer','tide'],
    owl:['frost','glide','flurry'],
    jelly:['volt','pulse','drift'],
    beetle:['roll','magma','crater'],
    fox:['bloom','twin','cross']
  };
  const ammo={mantis:'leaf',crab:'bubble',owl:'ice',jelly:'spark',beetle:'ember',fox:'petal'};
  const pace={mantis:58,crab:42,owl:47,jelly:40,beetle:53,fox:61};
  const lengths={sickle:1.04,pounce:.81,slash:.9,bubble:1.04,pincer:.97,tide:1.12,
    frost:.98,glide:1.32,flurry:1.08,volt:1.08,pulse:1.06,drift:1.15,
    roll:.79,magma:1.08,crater:1,bloom:1.22,twin:1.53,cross:1.1};

  function lock(b,playerX,left,right){
    const limit=x=>max(left,min(right,x));
    const a=cycles[b.kind][b.round%3];
    b.attack=a;b.start=b.x;b.end=limit(playerX);
    b.marks=[];b.cue='land';
    const far=limit(b.x+b.dir*188);
    switch(a){
      case 'magma':
        b.cue='shot';
        // A close vent covers the ledge directly over the beetle's head.
        if(abs(b.x-playerX)<48)b.marks=[playerX];
        break;
      case 'sickle':case 'bubble':case 'pulse':case 'flurry':
        b.cue='shot';break;
      case 'slash':
        b.end=limit(b.x+b.dir*102);b.cue='lane';break;
      case 'pounce':
        b.end=limit(playerX+b.dir*30);break;
      case 'pincer':case 'roll':
        b.end=far;b.cue='lane';break;
      case 'tide':
        b.end=limit(b.x-b.dir*80);break;
      case 'frost':case 'volt':{
        // Leave the spaces between columns safe, even in the second phase.
        b.cue='rain';
        const gap=a==='volt'?73:55;
        b.marks=[playerX,playerX+gap*(playerX<(left+right)/2?1:-1)];
        if(b.fury)b.marks.push(2*playerX-b.marks[1]);
        b.marks=b.marks.filter(x=>x>=left-44&&x<=right+18);
        break;
      }
      case 'glide':case 'drift':
        b.end=far;b.cue='air';break;
      case 'bloom': b.cue='fan';break;
      case 'twin':
        b.mid=limit(b.x+b.dir*90);
        b.end=limit(b.mid+(b.mid<(left+right)/2?1:-1)*105);
        b.marks=[b.mid,b.end];break;
      case 'cross':
        b.marks=[left-30,right+14];b.cue='edges';break;
    }
  }

  function run(game){
    const b=game.boss,d=b.dir,a=b.attack;
    const t=min(1,b.age/b.duration),arc=4*t*(1-t),ease=t*t*(3-2*t);
    const speed=b.fury?1.13:1;
    const launch=(x,y,vx,vy,extra={})=>game.shots.push({
      kind:ammo[b.kind],hostile:true,x,y,vx,vy,life:0,...extra
    });
    // Ordered events must fire once even when a render frame spans two steps.
    function beat(index,at){
      if(b.beat!==index||t<at)return false;
      b.beat++;return true;
    }
    function move(k,height=0){
      b.x=b.start+(b.end-b.start)*k;b.y=184-height;
    }
    switch(a){
      case 'sickle': // A blade arcs back along a higher return path.
        if(beat(0,0))launch(b.x+d*19,173,d*295*speed,-25,{ax:-d*360*speed*speed,ttl:1.68/speed});
        if(b.fury&&beat(1,.55))launch(b.x+d*18,176,d*164,0);
        break;
      case 'pounce': move(t,69*arc);break;
      case 'slash': // Cut forward, pause, then spring back to cover.
        move(t<.43?sin(t*PI/.86):t<.6?1:cos((t-.6)*PI/.8));
        if(beat(0,.55))launch(b.x+d*16,174,d*155*speed,0);
        break;
      case 'bubble':
        if(beat(0,0)||beat(1,.55))launch(b.x+d*14,160,d*126*speed,b.beat===1?-119:-65,
          {gravity:385,bounces:3});
        break;
      case 'pincer':
        move(t<.35?.5*sin(t*PI/.7):t<.58?.5:.5+.5*(1-cos((t-.58)*PI/.84)));
        break;
      case 'tide':
        move(ease,34*arc);
        if(beat(0,.24)||beat(1,.75))launch(b.x+d*14,b.y-16,d*142,25,{gravity:320,bounces:2});
        break;
      case 'frost':
        for(let i=0;i<b.marks.length;i++)if(beat(i,i*.19))
          launch(b.marks[i],39,0,116,{gravity:380});
        break;
      case 'glide':
        move(ease,78*sin(PI*t));
        if(beat(0,.33)||beat(1,.68))launch(b.x,b.y-4,0,124,{gravity:240});
        break;
      case 'flurry':
        move(0,52*arc);
        if(beat(0,.34)||beat(1,.63))launch(b.x+d*16,b.y-15,d*161*speed,b.beat===1?88:31);
        break;
      case 'volt': // Simultaneous fast, narrow discharges down marked lanes.
        move(0,26*arc);
        if(beat(0,.06))for(const x of b.marks)launch(x,38,0,459);
        break;
      case 'pulse':
        if(beat(0,0)||beat(1,.57))launch(b.x+d*17,159,d*167*speed,0,{wave:b.beat===1?1:-1});
        break;
      case 'drift':
        move(ease,51*arc);
        if(beat(0,.5))for(const side of [-1,1])launch(b.x,b.y-13,side*128,69);
        break;
      case 'roll':
        move(t*t);break;
      case 'magma':
        if(b.marks.length&&t===0)launch(b.marks[0],178,0,-246,{gravity:468});
        if(beat(0,.03)||beat(1,.47))launch(b.x+d*17,157,d*(b.beat===1?114:170)*speed,-196,
          {gravity:452,bounces:1});
        break;
      case 'crater':
        move(t,49*arc);
        if(beat(0,1))for(const side of [-1,1])
          launch(b.x+side*12,177,side*148,-118,{gravity:386,bounces:1});
        break;
      case 'bloom':
        move(0,58*arc);
        if(beat(0,.42))for(const side of [-1,1]){
          launch(b.x,b.y-12,side*151,59);
          launch(b.x,b.y-12,side*98,132);
          if(b.fury)launch(b.x,b.y-12,side*134,-45);
        }
        break;
      case 'twin':{
        const u=t<.5?2*t:2*t-1;
        const from=t<.5?b.start:b.mid,to=t<.5?b.mid:b.end;
        b.x=from+(to-from)*u;b.y=184-57*4*u*(1-u);break;
      }
      case 'cross':
        if(beat(0,0))launch(b.marks[0],176,164*speed,0);
        if(beat(1,.33))launch(b.marks[1],136,-151*speed,0);
        break;
    }
    if(t<1)return false;
    b.y=184;
    if(a==='slash')b.x=b.start;
    return true;
  }

  function stepShot(s,dt){
    s.life+=dt;
    if(s.ax)s.vx+=s.ax*dt;
    if(s.gravity)s.vy+=s.gravity*dt;
    if(s.wave)s.y=159+s.wave*18*sin(s.life*9);
    if(s.bounces&&s.vy>0&&s.y>=(s.floor??177)){
      s.y=s.floor??177;s.vy=-s.vy*(s.kind==='bubble'?.91:.58);s.bounces--;
    }
    return s.ttl&&s.life>s.ttl;
  }
  return {cycles,pace,lengths,lock,run,stepShot};
})();
if(typeof module!=='undefined')module.exports=Guardians;
