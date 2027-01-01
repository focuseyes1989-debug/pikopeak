// World-specific patrol and attack rules. Authored patrol spans and footholds
// stay authoritative, so even a charging ground enemy cannot cross a pit.
const Critters=(()=>{
  'use strict';
  const {abs,min,max,sin,cos,PI}=Math;
  const names=['','LANTERN BUG','SCORPION','LEAF SNAKE','PUFFERFISH',
    'PENGUIN','STORM WISP','LAVA NEWT','ROSE HARE'];
  // Per-family sight range, warning, action and recovery (world units, seconds).
  const specs=[null,
    ['lantern',95,.48,.56,2.3],['scorpion',116,.48,.36,2.05],
    ['sprout',137,.51,.37,2.22],['puffer',136,.55,.48,2.42],
    ['penguin',126,.5,.58,2.06],['wisp',131,.67,.42,2.65],
    ['salamander',139,.54,.43,2.38],['hare',127,.49,.88,2.03]
  ];
  function prepare(level){
    const {world}=level;
    if(!world)return;
    const [species,range,charge,duration,recovery]=specs[world];
    level.enemies.forEach((b,id)=>Object.assign(b,{world,species,id,range,charge,duration,recovery,
      warn:0,action:0,rest:1.18,travel:b.dir}));
  }
  const clamp=(x,l,h)=>max(l,min(h,x));
  function patrol(b,t,dt,index){
    const u=t*3+b.left;
    // Distinct gaits: a bobbing lantern, staccato pincers, a weaving snake,
    // buoyant fins, waddling feet, a drifting spirit, quick feet and a skip.
    let gait=1;
    switch(b.world){
      case 2:gait=.98+.38*sin(2*u);break;
      case 3:gait=.92+.26*cos(u);break;
      case 4:gait=.81+.22*sin(u);break;
      case 5:gait=.86+.31*sin(3*u);break;
      case 6:gait=.77+.36*cos(u);break;
      case 7:gait=1+.42*sin(2*u);break;
      case 8:gait=.94+.27*sin(3*u);break;
    }
    const speed=b.kind==='bat'?66:b.kind==='hopper'?37:b.fly?39:min(54,36+(index-10)*3);
    b.x+=dt*b.travel*speed*gait;
    if(b.x<=b.left||b.x>=b.right){
      b.travel*=-1;b.x=clamp(b.x,b.left,b.right);
    }
    b.dir=b.travel;
    if(b.fly){
      const bob=b.kind==='bat'?30*sin(t*2.5+b.left):9*sin(u);
      b.y=b.base+bob*(b.world===6?.65:1);
    }else if(b.kind==='hopper'){
      const phase=(t+b.left*.02)%1.65;
      b.y=b.base-(phase<.78?4*39*(phase/.78)*(1-phase/.78):0);
    }else if(b.world===6)b.y=b.base-4-3*sin(u);
    else if(b.world===8)b.y=b.base-6*max(0,sin(2*u));
    else b.y=b.base;
  }

  function lock(b,p){
    b.dir=p.x<b.x?-1:1;
    b.warn=b.charge;
    b.from=b.x;b.floor=b.y;
    b.aim=p.x;b.aimY=p.y-9;
    const reach=b.world===1?30:b.world===8?79:b.world===5?100:68;
    b.to=clamp(b.x+b.dir*reach,b.left,b.right);
  }
  function projectile(b){
    const {aim,aimY,dir}=b;
    const x=b.x+dir*8,y=b.y-9;
    const shot=(kind,x,y,vx,vy,ttl,extra={})=>({
      kind,hostile:true,creep:b.id,x,y,vx,vy,life:0,ttl,...extra
    });
    const distance=max(30,abs(x-aim));
    const slope=clamp((aimY-y)/distance,-.52,.8);
    switch(b.world){
      case 3:return shot('leaf',x,y,dir*139,139*slope,1.14);
      case 4:return shot('bubble',x,y,dir*102,b.fly?34:-108,1.43,
        {gravity:337,bounces:1,floor:b.fly?177:b.base-6});
      case 6:return shot('spark',aim,36,0,277,.54);
      case 7:{
        const flight=clamp(distance/128,.49,.92),gravity=428;
        const vy=clamp((aimY-y)/flight-gravity*flight/2,-225,32);
        return shot('ember',x,y,dir*distance/flight,vy,flight+.24,{gravity});
      }
    }
  }
  function attack(b){
    const k=1-b.action/b.duration,arc=4*k*(1-k);
    const move=f=>{b.x=b.from+(b.to-b.from)*f;};
    switch(b.world){
      case 1:
        move(k);b.y=b.floor+(b.fly?28:-19)*arc;break;
      case 2:
        move(1-(1-k)**3);
        if(b.fly)b.y=b.floor+28*arc;
        break;
      case 3:case 4:case 7:
        b.y=b.floor-3*sin(PI*k);break;
      case 5:
        move(k*k*(3-2*k));
        if(b.fly)b.y=b.floor+43*arc;
        break;
      case 6:b.y=b.floor-11*arc;break;
      case 8:{
        const q=k<.5?2*k:2*k-1;
        move(k);b.y=b.floor+(b.fly?1:-1)*(k<.5?18:32)*4*q*(1-q);break;
      }
    }
    if(!b.action){
      b.rest=b.recovery;b.travel=b.dir;
      if(b.x<=b.left)b.travel=1;
      if(b.x>=b.right)b.travel=-1;
    }
  }
  function step(b,game,dt){
    if(b.warn>0){
      b.warn=max(0,b.warn-dt);
      if(!b.warn){
        b.action=b.duration;
        const bolt=projectile(b);
        if(bolt)game.shots.push(bolt);
      }
      return;
    }
    if(b.action>0){
      b.action=max(0,b.action-dt);attack(b);return;
    }
    // Blend back to the patrol path after a pause in mid-flight.
    const last=b.y;
    patrol(b,game.time,dt,game.level.index);
    if(b.rest>b.recovery-.72)b.y=clamp(b.y,last-130*dt,last+130*dt);
    b.rest=max(0,b.rest-dt);
    const p=game.p,dx=abs(p.x-b.x);
    if(b.rest||dx>b.range||dx<31||game.boss?.active)return;
    if(!b.fly&&abs(b.y-p.y)>52)return;
    if(b.kind==='hopper'&&b.y<b.base-1)return;
    if(game.level.enemies.some(e=>!e.dead&&(e.warn||e.action)))return;
    lock(b,p);
  }
  // Forecast with copies of the committed attack. The live target and
  // missiles are never changed by drawing the telegraph.
  function preview(b){
    const sample={...b},path=[],bolt=projectile(b);
    if(bolt){
      for(let i=1;i<=5;i++){
        const t=.093*i;
        path.push([bolt.x+bolt.vx*t,bolt.y+bolt.vy*t+.5*(bolt.gravity||0)*t*t]);
      }
    }else{
      for(let i=1;i<=6;i++){
        sample.action=b.duration*(1-i/6);
        attack(sample);path.push([sample.x,sample.y-6]);
      }
    }
    return path;
  }
  return {prepare,step,preview,names};
})();
if(typeof module!=='undefined')module.exports=Critters;
