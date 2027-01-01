// Models use the same foot anchors, patrol positions and attack clocks as the
// sprite renderer. The only state here is the local transform stack.
const FoeModel=(()=>{
  'use strict';
  const {sin,cos,PI,min,max,abs}=Math, tau=2*PI;
  const ink='#211732',ivory='#fffbe7',gold='#ffb122',sun='#ffeb65';
  const sides=[-1,1];
  const sat=v=>max(0,min(1,v));
  function eye(d,x,y,z,iris,s=1){
    d.push(x,y,z,.14,.09,0,s,s,s);
    d.ball(0,0,0,1.95,2.45,1.45,ink,8,5);
    d.ball(0,0,.52,1.63,2.1,1.31,iris,8,5);
    d.ball(.38,.02,1.48,.96,1.48,.69,ink,6,4);
    d.gem(.06,-.7,2.14,.53,.6,.29,ivory);
    d.pop();
  }

  function beetle(d,b,t){
    const fly=b.fly||b.kind==='fly';
    const phase=fly?tau*(4*t+b.left*.016):tau*b.x*b.dir/16;
    const bob=fly?cos(phase)*.76:-abs(sin(phase))*.7;
    for(const side of sides){
      for(const end of sides){
        const step=side*end;
        const x=end*4+(fly?-1.2:step*cos(phase)*2.3),z=side*3.3;
        const lift=fly?1+.6*sin(phase-.3*end):max(0,-step*sin(phase))*1.5;
        d.tube(end*3,-6+bob,z,x,-1.3-lift,z,.85,.67,ink,5);
        d.ball(x+.4,-1.45-lift,z,2.65,1.48,1.8,side>0?gold:'#d96e23',6,4);
      }
    }
    d.push(0,bob,0);
    // Violet dome, lower shell rim and a row of crystalline spines.
    d.ball(-2.3,-7.7,0,8.2,5.1,7.1,'#352661',8,5);
    d.ball(-2.4,-9.1,0,7.9,6.6,7,'#8753e8',10,6);
    for(let i=0;i<3;i++){
      const a=i*.55;
      d.tube(-2.4-6*sin(a),-9-5*cos(a),0,-2.4-10*sin(a),-9-8.8*cos(a),0,1.65,.1,'#c99aff',5);
    }
    for(const side of sides){
      const z=4.5*side;
      d.ball(-5.4,-12.6,z,2,1.28,1.45,'#e7c6ff',6,4);
      if(fly){
        // The elbow trails the upstroke and the wing tips sweep past the body.
        const angle=.52+.89*sin(phase+side*.25);
        d.push(-3,-11,z,side*.24,side*.38,angle);
        d.ball(-7.3,0,0,8.6,3.05,1.25,'#82d7ff',8,4);
        d.ball(-7.8,-.53,.55,7.45,2.28,.89,'#e8ffff',6,4);
        d.tube(-2,-.3,1,-12,-.1,1.05,.47,.22,'#87ccef',5);
        d.pop();
      }
    }
    d.push(4.55,-7.9,1,.07,.57,0);
    d.ball(0,0,0,6.55,5.48,5.3,'#32255d',8,5);
    for(const side of sides){
      const x=side*3.1;
      const tipX=x*1.38+.68*sin(phase-.3*side);
      const tipY=-8+.63*cos(phase+.4*side);
      d.tube(x,-3,0,tipX,tipY,1,.57,.41,ink,5);
      d.ball(tipX,tipY,1,1.1,1.1,1.1,'#f1b1ff',6,4);
      eye(d,x*.82,.14,4.3,ivory);
      d.tube(x*1.45,-2.8,4.15,x*.28,-1.52,5.21,.89,.74,'#533884',5);
    }
    d.pop();
    d.pop();
  }

  function frog(d,b,t){
    // Exactly the patrol's 0.78-second flight within a 1.65-second cycle.
    const phase=(t+b.left*.02)%1.65,air=phase<.78;
    const tuck=air?sin(PI*phase/.78):0,stride=tau*b.x*b.dir/12;
    const squat=air?0:max(sat((phase-1.48)/.17),sin(PI*sat((phase-.78)/.2)));
    const lift=air?-1.6*(1-tuck):2.1*squat-.5*abs(sin(stride));
    const green='#58c941',lime='#a1f448',deep='#158454';
    for(const side of sides){
      const x=side*5.9,step=air?0:side*cos(stride);
      const toeX=x+step*1.7+side*(air?3.4-tuck*5.2:0);
      const toeY=air?-1.1-3.45*tuck:-1.06-1.27*max(0,-side*sin(stride));
      d.ball(x,-5.1+lift,1.7,4.2,4.55,4.6,deep,8,5);
      d.ball(x,-5.5+lift,3.35,3.6,3.35,3.5,green,7,4);
      d.tube(x,-4.4+lift,3.7,toeX,toeY,5.1,1.73,1.03,deep,6);
      d.ball(toeX+.4,toeY,5.45,2.9,1.03,2.15,'#ff9931',7,4);
    }
    d.push(.4,-7.3+lift,0,.07,.3,air?-.14*cos(phase*PI/.78):0,1+.1*squat,1-.12*squat,1);
    d.ball(0,0,0,9.5,6.35,6.8,green,10,6);
    d.ball(0,2.1,3.57,7.8,4,4.15,gold,9,5);
    d.ball(0,1.4,4,7.65,3.12,4,sun,9,4);
    d.ball(0,-.8,3.65,8.8,3.28,4.5,green,9,5);
    d.tube(-5,1.06,6.9,0,1.39,8.02,.45,.42,ink,5);
    d.tube(5,1.06,6.9,0,1.39,8.02,.45,.42,ink,5);
    for(const side of sides){
      const x=side*4.4;
      d.ball(x,-4.83,1.7,3.81,4.09,3.6,lime,8,5);
      eye(d,x,-5.19,4.42,ivory,1.14);
      d.gem(side*1.33,-1,8.1,.48,.51,.35,deep);
      d.ball(side*6.56,-.52,6.4,1.22,.63,.5,'#ff9d57',6,3);
    }
    d.pop();
  }

  // Scalloped wing fans share a moving wrist. The membrane is split along
  // its ribs so the tip can lag behind the shoulder without opening seams.
  function wing(d,x,y,z,side,phase,edge,web,light,size){
    d.push(x,y,z,0,side*.09,side*(.11+.68*sin(phase)),side*size,size,size);
    const tip=1.6+sin(phase-.59)*1.75;
    d.tri(0,0,0,6,-4,1,5,4,0,web);
    d.tri(0,0,0,5,4,0,0,2,0,light);
    d.tri(6,-4,1,5,4,0,7.3,1.38,-1,light);
    d.tri(6,-4,1,7.3,1.38,-1,10.6,4.36,0,web);
    d.tri(6,-4,1,10.6,4.36,0,11.3,tip,-1,light);
    d.tri(6,-4,1,11.3,tip,-1,15,tip+2.35,-1,web);
    d.tube(0,0,0,6,-4,1,1.04,.87,edge,5);
    d.tube(6,-4,1,15,tip+2.35,-1,.88,.28,edge,5);
    d.tube(6,-4,1,10.6,4.36,0,.46,.17,edge,5);
    d.tube(6,-4,1,5,4,0,.53,.14,edge,5);
    d.pop();
  }

  function bat(d,b,t){
    const phase=tau*(3*t+b.left*.13/14),dy=cos(phase)*.92;
    d.push(0,-8+dy,0,.1,.19,sin(t*2.5+b.left+.85)*.16);
    for(const side of sides){
      wing(d,side*4,-1,-1,side,phase,'#39185e','#d82a69','#ff6791',1);
      d.ball(side*2.7,6.24,.1,1.16,1.45,1.28,gold,6,4);
    }
    d.ball(0,0,0,8.33,7.41,6.6,'#4f327d',10,6);
    d.ball(0,2.65,3.3,5.99,4.16,3.8,'#2d1b51',9,5);
    for(const side of sides){
      d.tube(side*4.6,-3.3,0,side*8.54,-10.7,.42,3.71,.32,'#7d4ac4',6);
      d.tri(side*3.39,-5.62,3.09,side*7.64,-4,2.71,side*8,-9.16,1.3,'#ff668c');
      eye(d,side*3.08,-.94,5.61,sun,1.08);
      d.tube(side*5.72,-4.22,5.4,side*.97,-2.6,6.8,.95,.74,'#9c66e2',5);
      d.tube(side*1.96,2.39,7,side*1.48,5.26,7,.8,.07,ivory,6);
    }
    d.gem(0,1.67,7.35,1.53,1.12,.9,'#ff689a');
    d.pop();
  }

  function enemy(d,b,cam,t){
    if(b.world)return CritterModel.enemy(d,b,cam,t);
    const age=b.dead?max(0,t-b.when):0;
    if(age>=.3)return;
    const squash=b.dead?.74+.11*sin(age*38):0;
    const size=1-sat((age-.17)/.13);
    const drop=b.dead?150*age*age:0;
    const y=b.fly?b.y+drop:min(b.base,b.y+drop);
    d.push(b.x-cam,y,0,0,0,0,b.dir*(1+.15*squash)*size,(1-squash)*size,size);
    const paint=b.kind==='bat'?bat:b.kind==='hopper'?frog:beetle;
    paint(d,b,b.dead?b.when:t);
    d.pop();
  }

  // Body shadow, base, lit faces, trim, energy and hot highlights.
  const stone=['#353855','#576383','#8494aa','#abbec5','#30c7c7','#89ffff'];
  const scales=['#571334','#99203c','#db3043','#ff6232','#ff9b3b','#fff99a'];

  function golem(d,b,t,charge,air,step,flash){
    const [dark,shade,base,edge,energy,hot]=stone;
    const stoneFace=flash?ivory:base;
    const gem=charge?'#ff472f':energy,core=charge?sun:hot;
    const raise=air?1:charge?sat((.66-b.windup)*4):0;
    const bob=charge?2:air?-1:sin(t*3)*.4-abs(step);
    for(const side of sides){
      const lift=air?1.8-side:2*max(0,step*side);
      const foot=side*7.3;
      d.box(foot,-8,0,7,9,7,shade);
      d.push(foot+side*step*2.4,-3.4-lift,1.2);
      d.box(0,1.4,0,11.2,3.9,13,dark);
      d.box(0,-.78,0,10.8,3.9,12.8,stoneFace);
      d.box(0,-2.9,0,9.5,1.4,10.8,edge);
      for(const x of [-2.9,0,2.9])d.box(x,-.58,6.55,2.48,2.9,1,edge);
      d.pop();
    }
    d.push(0,bob,0);
    d.box(0,-16,0,26,15,15,shade);
    d.box(0,-14,0,28,8,16,stoneFace);
    d.box(0,-10.4,0,25,2.4,14,dark);
    d.box(0,-13.4,7.9,25,1.5,1.3,gold);
    d.gem(0,-13.5,8.5,6.2,5.7,3.33,dark);
    d.gem(0,-13.5,9.8,4.7,4.38,3,gem);
    d.gem(0,-13.5,11.1,3.4,3.28,2.37,core);
    d.gem(-.4,-14.3,13,1.02,1.51,1,ivory);
    // Angular pauldrons and rising, counter-swinging gauntlets.
    for(const side of sides){
      const x=side*(18.7+raise*2.4);
      const y=-16.3-raise*14+sin(t*4+side)*.92+step*side*1.8;
      d.tube(side*11,-21,0,x,y,2.4,4.8,4.36,dark,7);
      d.push(x,y,2.65+step*side*1.6,0,side*.13,side*(.15+.15*raise));
      d.box(0,-3.7,0,11.7,9,12,shade);
      d.box(0,-4.8,.92,11.2,7,11.4,stoneFace);
      d.box(0,-8.55,0,9.8,1.3,10,edge);
      d.box(0,-.1,0,12.35,3.2,12.3,gold);
      d.box(0,-.71,0,12.6,1.14,12.53,sun);
      d.gem(0,-.1,6.3,1.78,1.9,1.4,gem);
      d.box(0,4.9,0,10.6,6.8,10.8,dark);
      for(const col of [-1,0,1]){
        d.box(col*3.55,5,4.7,3.17,6.16,4,stoneFace);
        d.box(col*3.55,2.79,4.7,3.23,1.4,4.05,edge);
      }
      d.pop();
    }
    d.push(0,-28.5,0,.06,.14,0);
    d.box(0,0,0,24,21,17,dark);
    d.box(0,-1,0,27,17.7,16,shade);
    d.box(0,-2,.66,25.2,17.7,16,stoneFace);
    d.box(0,-10.76,0,22.7,1.65,14.8,edge);
    d.box(0,-8.7,8.88,23.6,1.38,1,gold);
    d.gem(0,-7,9.6,2.8,3.65,1.9,gold);
    d.gem(0,-7,10.84,1.59,2.05,1.38,core);
    for(const side of sides){
      d.box(side*11,0,8.6,3.4,12.5,2.5,shade);
      d.box(side*7.47,-9.9,0,2.47,4.27,17,gold);
      d.push(side*6.14,.33,9.05,0,0,side*-.19);
      d.box(0,0,0,9.36,6.31,1.72,ink);
      d.box(0,.12,1.02,7.27,4.06,1.07,gem);
      d.box(0,.63,1.54,6.4,1.93,.44,core);
      d.box(-side*1.02,.01,1.84,2.1,2.04,.48,ivory);
      d.box(0,-3.85,.92,10.63,2.24,1.47,shade);
      d.pop();
    }
    d.gem(0,2.5,10,2.42,4.01,2.4,edge);
    d.box(0,7.3,9,16.5,3.48,1.03,ink);
    for(let i=-3;i<=3;i++)d.box(i*2.13,7.4,9.6,1.24,2.18,1,edge);
    d.pop();
    d.pop();
  }

  function dragon(d,b,t,charge,air,step,flash){
    const [dark,shade,red,light,trim,fire]=scales;
    const body=flash?ivory:red;
    const dy=charge?1.06:sin(t*5)*.87-abs(step);
    // A chain of tapered links keeps the flame attached even on a diving turn.
    let x=-7,y=-10,z=-3,r=4.6;
    for(let i=1;i<=7;i++){
      const a=i/7,u=-7-a*23,v=-10-9*a*a+sin(t*6-a*4)*2.28,w=-3+sin(t*3-a*4)*2;
      d.tube(x,y,z,u,v,w,r,4.65-a*3.6,i%2?shade:body,7);
      if(i%2===1)d.tube(u,v,w,u-1.4,v-r-2,w,1.8,.12,trim,6);
      x=u;y=v;z=w;r=4.65-a*3.6;
    }
    d.gem(x,y-2,z,4.15,5.47,3,light);
    d.gem(x,y-2.8,z+1,3.42,4.45,3,trim);
    d.gem(x,y-2.2,z+3,1.5,2.8,1,fire);
    d.tube(x,y-3,z,x+1.44*sin(t*18),y-9.6,z,2.9,.05,trim,6);
    for(const side of sides){
      const toe=side*6+step*side*2.62-1,lift=air?1.9+side:max(0,step*side*2.7);
      d.ball(toe,-5.3-lift,1,5.68,5.09,5.2,shade,8,5);
      d.ball(toe+1.39,-3.21-lift,3.43,5.69,3.2,5.43,body,9,5);
      for(let k=-1;k<=1;k++)
        d.tube(toe+1+k*2.44,-3.1-lift,6.34,toe+3.38+k*2.31,-1.67-lift,10.08,1.52,.12,fire,6);
    }
    d.push(0,dy,0);
    // Both wings sweep back toward the tail, the far one on a higher arc.
    const flap=t*(air?17:9);
    d.push(-3,-20,-7,.16,.2,1.22);
    wing(d,0,0,0,-1,.55*sin(flap-.35),dark,shade,trim,1.34);
    d.pop();
    d.push(-8,-20,-1,.1,-.08,.89);
    wing(d,0,0,0,-1,.57*sin(flap),dark,shade,trim,1.53);
    d.pop();
    d.ball(-2,-13,0,11.56,10.4,9.6,body,12,7);
    d.ball(1.54,-13.37,4,8.43,8.89,6.79,trim,10,6);
    for(let i=0;i<3;i++)
      d.ball(1.88,-9.12-i*3.3,8.1,5.62,1.88,2.99,fire,9,4);
    for(const side of sides){
      const px=side*8+1.4,py=-12.18+step*side*1.37-(charge?3:0);
      d.tube(side*8-1,-18,1,px,py,6.7,3.43,2.68,body,8);
      d.ball(px,py,6.62,3.41,3.14,3.56,light,8,5);
      for(const toe of sides)d.tube(px+toe,-.09+py,8.4,px+1.4+toe*1.25,py+2,10.6,1.15,.08,fire,6);
    }
    d.push(5.8,-26,1.02,.11,.66,charge?.11:-.03);
    d.ball(0,0,0,11.05,9.48,9.23,body,12,8);
    for(const side of sides){
      d.tube(side*6.14,-5.08,-.56,side*10.25,-13.74,-3.4,3.3,.16,trim,7);
      d.tube(side*8.95,-1.52,-.56,side*14.25,-5.14,-1.47,2.88,.16,light,6);
      eye(d,side*5.43,-1.64,6.69,fire,1.55);
      d.tube(side*9.61,-6.16,5.27,side*2.32,-3.4,9.52,1.82,1.37,shade,6);
      d.gem(side*9.41,1.6,4.3,1.65,1.54,1.28,trim);
    }
    const opening=charge?3.21+sin(t*27)*.63:.24;
    d.ball(0,6.13+opening*.5,9,7.54,1.83+opening*.52,5.67,charge?light:dark,10,5);
    if(charge)d.ball(0,6.3+opening*.5,14.33,5.33,1.84,2.1,fire,8,5);
    d.ball(0,8.3+opening,9,7.84,2.87,5.88,trim,10,5);
    d.ball(0,3.56,9.04,8.72,3.8,6.57,light,11,6);
    for(const side of sides){
      d.ball(side*3.73,2.98,14.65,1.38,.9,.84,dark,6,4);
      d.tube(side*5.21,5.63,13.1,side*4.7,9.2,13.1,1.26,.09,ivory,6);
    }
    d.tube(0,-7,2,0,-12.74,-1.83,3,.09,trim,6);
    d.pop();
    d.pop();
  }

  // Blend the preparation into the strike and release it on landing. The
  // pose is sampled from gameplay time, never accumulated by the renderer.
  function posture(b,t,charge,air,step,flash){
    const wind=charge?sat(1.13-b.windup*1.65):0;
    const strike=b.mode==='attack'?sat(b.age*12):b.mode==='rest'?sat(1-b.age*7):0;
    const beat=sin(t*4.6),lift=air?1:0;
    const bounce=wind*1.8-.8*lift-.8*abs(step)+.55*beat;
    const blink=1-.86*sat((cos(t*2.26+b.world)-.987)*78);
    return {wind,strike,beat,step,lift,bounce,flash,blink,
      iris:b.fury?'#ff6c32':null,accent:b.guard>0?ivory:null};
  }
  // Dark sockets keep the gaze legible over both pearl and charcoal faces.
  function gaze(d,x,y,z,side,color,scale,lid,slant){
    d.push(x,y,z,.08,.1,-side*slant,scale,scale*lid,scale);
    d.ball(0,0,0,2.88,3.19,1.52,ink,9,5);
    d.ball(.1,.22,.54,2.47,2.64,1.48,color,9,5);
    d.ball(.51,.21,1.4,1.39,2.13,1.01,ink,8,5);
    d.ball(-.01,-.73,2.24,.7,.8,.4,ivory,6,4);
    d.pop();
  }

  function mantis(d,t,p){
    const {wind,strike,step,lift,bounce}=p;
    const pine='#074838',deep='#00815a',jade=p.flash?ivory:'#22d97b';
    const lime=p.accent||'#bbfc42',light='#e4ff90';
    // The long rear legs unfold first, followed by the shorter front pair.
    for(const s of sides){
      for(const k of sides){
        const knee=s*(11+3*k),z=-2.1*k,foot=knee+s*3+step*s*k*2;
        const y=-1.48-max(0,step*s*k)*2.6-lift*(2+k);
        d.tube(s*3,-11+bounce,z,knee,-10-3*k+bounce,z,2.56,1.95,deep,6);
        d.tube(knee,-10-3*k+bounce,z,foot,y,z,1.94,.85,pine,6);
        d.ball(foot+.65,y,z,2.92,1.31,1.97,jade,7,4);
      }
      // The veins and tips follow the rotation of the entire leaf wing.
      d.push(s*4,-21+bounce,-4,0,-s*.17,-s*(.5+.25*wind+.32*strike+.13*sin(8*t)),s,1,1);
      d.ball(2,6,0,4.64,10.7,2.6,deep,9,5);
      d.tube(3,10,0,2,18,-.6,4.24,.14,jade,6);
      d.tube(2,-1,2.51,2,16,.52,.98,.18,lime,5);
      d.pop();
    }
    d.push(0,bounce,0);
    d.ball(0,-13,0,6.64,8.7,5.33,pine,9,6);
    for(let i=0;i<3;i++)
      d.ball(0,-9-i*3,3.3,4.24+i*.62,2.73,3.16,i===1?jade:lime,8,5);
    d.tube(0,-13,0,.64,-26,0,4.26,3,deep,8);
    d.ball(0,-20,2,6.16,4.09,4.5,jade,9,5);
    d.gem(.6,-20,6.55,2.25,3.1,1.78,gold);
    for(const s of sides){
      const x=s*(14.1+1.9*wind),y=-13.5-3.4*wind+1.65*s*step+.73*sin(6*t+s);
      d.tube(s*4,-20,2,x,y,4,2.81,2.14,pine,7);
      d.ball(x,y,4,2.98,3.24,2.9,deep,8,5);
      // A broad hooked blade pivots at each elbow, then sweeps forward.
      d.push(x,y,4.4,0,.12,s*(.27-.36*wind+.24*strike+.07*sin(6*t+s)),s,1,1);
      d.tube(0,1,0,1.14,-10,0,2.25,3.18,jade,7);
      d.tube(1.14,-10,0,-.42,-15,0,3.14,1.93,lime,7);
      d.tube(-.42,-15,0,-5.32,-19,.14,1.98,.08,light,6);
      d.tri(2,-11,2.86,-1,-14,2.41,-5.32,-19,.14,ivory);
      d.tube(-1,-7,1,-4.46,-10,1,1.69,.04,lime,5);
      d.tube(-1,-3,1,-4.15,-6,1,1.44,.04,lime,5);
      d.pop();
    }
    d.push(.7,-28.4,1,.06,.18,.08*p.beat+.11*strike);
    d.ball(0,0,0,10.9,7.34,7.5,jade,11,7);
    d.tube(0,0,1.2,0,7.65,2.66,8.94,2.43,deep,8);
    d.ball(.1,3.61,5,5.31,3.67,3.1,lime,9,5);
    for(const s of sides){
      const a=s*(8.7+.96*sin(6*t+s));
      d.tube(s*3.6,-4,0,a,-11.44,.46,.89,.41,pine,5);
      d.ball(a,-11.44,.46,1.05,1.27,1.05,gold,6,4);
      d.ball(s*6.04,-.78,3.54,5.07,4.29,3.88,lime,9,5);
      gaze(d,s*5.84,-.73,6.68,s,p.iris||sun,1.42,.69*p.blink,.33);
      d.tube(s*9.81,-4.69,5.11,s*1.33,-1.71,8.36,1.56,1.12,pine,6);
      d.tube(s*2.92,4.16,7.4,s*.82,6.47,7.43,1.35,.16,ivory,6);
    }
    d.gem(0,-3.3,7.37,1.87,3.13,1.35,sun);
    d.pop();
    d.pop();
  }

  function crab(d,t,p){
    const {wind,strike,step,lift,bounce}=p;
    const rust='#a62b27',red='#ec5520',shell=p.flash?ivory:'#ff9b14';
    const edge=p.accent||'#ffd640',blue='#1268b9',aqua='#3decff';
    for(const s of sides){
      for(let i=0;i<3;i++){
        const knee=s*(9.64+3.44*i),z=4-4*i,dir=i%2?-s:s;
        const foot=knee+2.9*s+dir*step*1.54,dy=-1.22-2*max(0,step*dir)-lift*(1+i);
        d.tube(s*5,-11+bounce,z,knee,-7.53-i*1.47+bounce,z,2.97,2.37,red,6);
        d.tube(knee,-7.53-i*1.47+bounce,z,foot,dy,z,2.43,.82,shell,6);
        d.ball(foot,dy,z,2,1.22,1.96,rust,6,4);
      }
    }
    d.push(0,bounce,0);
    d.ball(0,-13.5,0,14.21,8.8,9.98,rust,11,7);
    d.ball(0,-13.76,3.45,12.53,7.98,8.29,'#ffea95',11,6);
    d.ball(0,-19.07,-.21,14.57,9.76,11.9,shell,12,8);
    d.tube(0,-25.33,-3,0,-34,-3.71,5,.09,edge,6);
    for(const s of sides){
      d.tube(8*s,-22,-2,s*11.5,-30,-2,3.93,.09,edge,6);
      for(let i=0;i<2;i++){
        const x=s*(3.88+i*4.08),y=-16-i*2.11,z=11.3-1.36*i;
        d.ball(x,y,z,2.31,2.29,1.18,blue,8,5);
        d.ball(x-.38,y-.46,z+.82,1.2,1.13,.6,aqua,7,4);
      }
      const ex=s*(5.49-.55*wind),ey=-29.47+1.14*wind+.53*sin(t*4+s);
      d.tube(s*4.22,-21.14,3.21,ex,ey,4.22,2.83,2.04,rust,7);
      d.ball(ex,ey,4,5.14,5.84,4.4,edge,9,6);
      gaze(d,ex,ey,7.68,s,p.iris||ivory,1.51,p.blink,.15);
      d.tube(ex+4.3*s,ey-5.27,7.17,ex-3.5*s,ey-3.17,8.39,1.42,1.14,rust,6);
      d.tube(0,-12.27,11.74,s*4.17,-11.3,10.93,.81,.58,rust,6);
      d.tube(s*2.95,-11.85,11.34,s*2.41,-9.85,10.95,.99,.1,ivory,6);
      // The lower jaw moves independently so the pincer can snap shut.
      const x=s*(16.7-2.82*strike),y=-18.72-6.26*wind+1.51*sin(t*5+s);
      d.tube(10*s,-12,0,x,y,3.8,3.31,3.14,red,7);
      d.push(x,y,4,0,.1,s*(.21+.26*wind-.62*strike),s,1,1);
      d.ball(0,0,0,6.42,6.91,5.85,red,10,6);
      d.ball(.22,-1,.59,6.06,6.87,5.79,shell,10,6);
      d.tube(2.48,-4,0,2.86,-11.62,0,4.52,2.65,shell,8);
      d.tube(2.86,-11.62,0,-.36,-16.94,.24,2.65,.22,edge,7);
      d.push(-2.61,-3.58,1,0,0,-.46-.19*wind+.48*strike+.1*sin(9*t+s));
      d.tube(0,0,0,-1.04,-5.82,0,3.08,2.54,red,7);
      d.tube(-1.04,-5.82,0,1.54,-10.94,.34,2.54,.1,edge,7);
      d.pop();
      d.ball(.42,-2,6.19,2.21,2.44,.77,blue,7,5);
      d.ball(.01,-2.4,6.91,.98,1.04,.37,aqua,6,4);
      d.pop();
    }
    d.pop();
  }

  function owl(d,t,p){
    const {wind,strike,lift,step,bounce}=p;
    const violet='#482376',plum='#7b43bb',ice='#63d5fa',snow=p.flash?ivory:'#ecffff';
    const rim=p.accent||'#c3f7ff',blue='#2484be';
    for(const s of sides){
      const y=-2.26-3*lift-max(0,step*s)*1.95,x=s*5.21+step*s;
      d.ball(x,y,.54,4.22,2.22,3.63,gold,8,5);
      for(let i=-1;i<=1;i++)
        d.tube(x+i*2.21,y-.34,2.24,x+i*2.68+.62,y+.36,5.71,1.21,.14,'#ec7d28',5);
    }
    d.push(0,bounce,0);
    d.ball(0,-14,0,11.48,12.29,8.63,blue,11,7);
    d.ball(0,-14,1.39,10.65,11.79,8.45,snow,11,7);
    for(let i=-1;i<=1;i++)d.gem(i*4.4,-10-1.66*abs(i),9.34-abs(i),1.81,2.62,1.03,ice);
    for(const s of sides){
      // Layered primary feathers lag behind the shoulder during a wingbeat.
      const flap=sin(12*t),spread=max(lift,strike);
      const a=.71-1.67*wind+spread*(.89*flap-.7)+.11*sin(4*t);
      d.push(s*8.48,-19,-.86,0,-s*.21,s*a,s,1,1);
      for(let i=0;i<5;i++){
        const angle=.31*i-.38-.08*spread*cos(12*t-i*.43);
        d.push(1,0,0,0,0,angle);
        const span=16.94-1.11*i;
        d.tube(2.4,.72,0,span,.72,0,3.73,.16,blue,6);
        d.tube(2.26,0,.92,span,0,.92,3.58,.14,i%2?ice:rim,6);
        d.pop();
      }
      d.ball(3.27,0,1.34,6.68,4.89,3.98,snow,9,5);
      d.gem(4.3,.19,5,3.18,1.45,.86,ice);
      d.pop();
    }
    d.push(.56,-25.81,.81,.08,.14,.06*sin(3*t)+.08*wind);
    d.ball(0,0,0,14.17,11.7,9.51,snow,12,7);
    for(const s of sides){
      d.tube(s*7,-4.67,0,s*14.41,-14.36-1.22*wind,.5,5.24,.13,ice,7);
      d.tube(s*7,-4,1,s*12.41,-12.36,2,4.73,.09,snow,7);
      d.ball(s*5.31,.24,4.74,7.62,8.31,5.64,plum,10,6);
      d.ball(s*5.26,.27,5.98,6.67,7.29,5.26,violet,10,6);
      gaze(d,s*5.56,.29,10.52,s,p.iris||'#78faff',1.8,p.blink*(1-.25*wind),.15);
      d.tube(s*12.37,-6.11,7.88,s*.74,-2.36,12.41,2.42,1.32,rim,7);
      d.tube(s*10.32,3.81,6.61,s*13.32,9.03,6.42,2.68,.16,rim,6);
    }
    d.gem(0,-7.28,8.45,2.68,4.93,1.96,blue);
    d.gem(0,-7.27,9.87,1.78,3.12,1.21,ice);
    d.tube(0,3.81,10.53,0,8.51+1.46*strike,12.32,2.74,.2,'#f1722d',6);
    d.gem(0,3.61,12.37,3.1,3.22,2.64,gold);
    d.pop();
    d.pop();
  }

  function jelly(d,t,p){
    const {wind,strike,lift,bounce}=p;
    const navy='#231548',grape='#662ad8',purple=p.flash?ivory:'#a456fb';
    const bolt=p.accent||'#38f8ff',high='#d8ffff';
    const pulse=sin(6*t),dy=bounce-1.24*pulse;
    // Sample a traveling wave down each tentacle. Front and rear strands
    // differ in length and depth and trail the bell as it contracts.
    for(let j=-3;j<=3;j++){
      let x=j*4.26,y=-17+dy,z=j%2?-2.67:2.34,r=2.75;
      const reach=-1.64-abs(j)*1.49-2.35*lift-1.66*wind;
      for(let i=1;i<=5;i++){
        const k=i/5,wave=t*6.67-4.54*k+j;
        const a=j*(4.26+k*(.23+1.27*wind))+sin(wave)*k*(3.54+2.12*strike);
        const h=(-17+dy)*(1-k)+reach*k+.55*k*cos(wave);
        const v=(j%2?-2.67:2.34)+k*1.63*cos(wave),size=2.81-k*1.96;
        d.tube(x,y,z,a,h,v,r,size,i===4?bolt:j%2?grape:purple,6);
        x=a;y=h;z=v;r=size;
      }
      d.ball(x,y,z,1.42,1.32,1.42,bolt,7,4);
    }
    d.push(0,-24.95+dy,0,.04,.1,.03*sin(4*t),1+.04*pulse+.06*wind,1-.04*pulse,1);
    d.ball(0,4.96,0,17.52,5.91,12.91,navy,12,6);
    d.ball(0,-.93,0,17.09,13.88,12.52,grape,12,8);
    d.ball(0,-2.05,.36,16.81,12.69,12.32,purple,12,8);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      d.ball(15.17*sin(a),5.26+sin(8*t+2*a)*.59,10.3*cos(a),4.24,3.1,3.83,bolt,8,5);
    }
    d.ball(0,.4,7.62,13.61,8.17,6.52,navy,12,7);
    for(const s of sides){
      d.ball(7.57*s,-8.87,6.86,3.38,2.13,1.84,'#f092ff',8,5);
      d.gem(12*s,-5.45,7.6,1.48,2.29,1.36,high);
      gaze(d,5.53*s,-.54,13.04,s,p.iris||bolt,1.45,p.blink,.22);
      d.tube(s*9.6,-4.77,11.3,s*1.85,-2.61,14.44,1.29,.73,bolt,6);
      d.tube(s*2.78,3.08,13.42,0,4.47+strike,13.46,.58,.52,high,5);
      if(wind||strike){
        const x=s*(19.72+1.36*sin(29*t)),y=-6.81+1.17*sin(24*t);
        d.tube(s*15,.84,2,x,y,2,1.01,.63,bolt,5);
        d.tube(x,y,2,x-s*3,y-1,2,.68,.63,high,5);
        d.tube(x-s*3,y-1,2,x+s*.43,y-7,2,.72,.06,bolt,5);
      }
    }
    d.gem(0,-10,9.49,3.09,4.36,2.54,bolt);
    d.gem(0,-10,11.48,1.98,3.12,1,high);
    d.pop();
  }

  function magma(d,t,p,b){
    const {wind,strike,lift,bounce,step}=p;
    const dark='#1a152c',coal=p.flash?ivory:'#423349',iron='#6b455a';
    const lava=p.accent||'#ff3815',heat='#ff8424';
    if(b.mode==='attack'&&b.attack==='roll'){
      // Travel drives the rotation. Mirroring the whole rig also reverses
      // the angular direction, so the point of contact tracks the ground.
      d.push(0,-19.8,0,0,0,abs(b.x-(b.start??0))/19.8);
      d.ball(0,0,0,18.87,18.87,16.63,lava,12,8);
      for(let i=0;i<8;i++){
        d.push(0,0,0,0,0,tau*i/8);
        d.ball(0,-13.62,0,6.58,6.65,11.67,coal,9,6);
        d.gem(0,-11.26,11.54,4.77,6.83,3.86,dark);
        d.gem(0,-12.15,14.25,1.84,3.76,1.62,i%2?heat:sun);
        d.pop();
      }
      d.ball(0,0,14.98,9.64,9.64,4.11,dark,10,6);
      d.gem(0,0,18.9,7.54,8.68,3.92,gold);
      d.gem(0,0,21.42,4.27,6.36,2.46,lava);
      d.pop();
      return;
    }
    for(const s of sides){
      const x=s*8.74+step*s*1.72,y=-3.66-2.93*lift-max(0,s*step)*2.43;
      d.ball(x,y,0,6.32,3.56,6.12,dark,9,5);
      for(let i=-1;i<=1;i++)
        d.tube(x+i*2.52,y,2.34,x+i*2.94+1.17,y+1.35,7.32,1.82,.09,gold,6);
    }
    d.push(0,bounce,0);
    d.ball(0,-15,0,16.03,14.37,11.39,dark,12,7);
    for(let i=0;i<3;i++){
      const y=-8-i*4;
      d.ball(0,y,6,8.97+i,3.37,5.42,lava,9,5);
      d.ball(0,y-.4,7.1,8.41+i,2.56,5.02,coal,9,5);
    }
    for(const s of sides){
      d.ball(s*9,-18,-3,10.48,12.33,10.49,lava,10,6);
      d.ball(s*9.67,-18.5,-3,10.27,12.09,10.47,coal,10,6);
      d.tube(s*13,-24,-1,s*19,-32-2.5*wind,-3,3.43,.19,gold,6);
      const y=-11.1+2.04*step*s-6.93*wind-1.85*strike;
      d.tube(s*14,-17,1,s*16.18,y,4,4.95,4.61,dark,7);
      d.ball(s*16,y,4,6.67,6.75,5.78,lava,9,6);
      d.ball(s*16,y-1.53,4,6.69,6.21,5.92,coal,9,6);
      d.gem(s*16,y-1.82,9.71,3.3,4.24,1.87,heat);
      d.gem(s*16,y-1.82,10.83,1.57,2.51,1.55,sun);
    }
    d.push(.92,-22.67,3,.1,.14,.06*p.beat+.2*wind);
    d.ball(0,0,0,13.48,10.63,10.48,dark,12,7);
    d.ball(0,-2,.37,13.81,9.47,10.86,coal,12,7);
    for(const s of sides){
      d.tube(s*10.68,-1.61,5.7,s*1.39,1.31,10.94,2.94,2.73,lava,7);
      gaze(d,5.83*s,1.04,10.03,s,sun,1.62,.73*p.blink,.29);
      d.tube(s*10.67,-3.98,6.2,s*.74,-.89,12.13,2.34,1.78,iron,7);
      d.tube(7*s,5,8,s*4.53,9.28,9.82,2.94,1.74,heat,7);
      d.tube(s*4.53,9.28,9.82,s*1.48,6.5,11,1.83,.13,gold,6);
    }
    d.tube(0,-3.5,8.23,0,-13.89,8.47,5.03,2.85,gold,8);
    for(const s of sides)d.tube(0,-13.16,8.47,s*4.95,-19.02,8.78,2.94,.24,sun,7);
    d.gem(0,-7.36,12.02,1.89,4.23,1.61,ivory);
    d.pop();
    d.pop();
  }

  function rose(d,t,p){
    const {wind,strike,lift,bounce,step}=p;
    const plum='#8d174b',berry='#d92366',pink=p.flash?ivory:'#ff6294';
    const blush='#ffb4c2',pearl='#fff7ed',jewel=p.accent||'#34dee6';
    // Five plumes fan out from the hips. Flexing the second joint with a
    // delay keeps each white tip following the arc of its own tail.
    for(let i=-2;i<=2;i++){
      const phase=4*t+i*1.62,a=i*.64+.09*sin(phase)+i*.08*wind;
      const length=13.68-abs(i)*1.56;
      d.push(2*i,-10+bounce,-6.4-abs(i),.06,0,a);
      d.tube(0,0,0,0,-length,0,2.97,5.42,berry,8);
      d.push(0,-length,0,0,0,.23*sin(phase-.73)+.12*i*strike);
      d.ball(0,0,0,5.64,8.83,4.64,pink,9,6);
      d.tube(0,-3.1,0,0,-9.22,0,5.37,3.29,blush,8);
      d.tube(0,-9.22,0,.76*sin(phase-1),-14.3,0,3.31,.14,pearl,7);
      d.gem(0,-6.41,4.01,1.73,4.26,1.43,gold);
      d.pop();
      d.pop();
    }
    for(const s of sides){
      const x=s*5.72+s*step*1.87,y=-2.75-2.41*lift-2.64*max(0,s*step);
      d.ball(s*6,-6.54+bounce,0,5.14,5.53,5.31,berry,9,5);
      d.ball(x,y,1,4.48,2.67,4.29,pearl,8,5);
    }
    d.push(0,bounce,0);
    d.ball(0,-12,0,9.1,9.35,7.52,pink,10,6);
    d.ball(0,-11,4,6.24,7.21,4.2,pearl,9,5);
    for(const s of sides){
      const x=s*(8.74+3*strike),y=-8-6*wind-2*s*step;
      d.tube(s*6,-16,2,x,y,4,3.81,2.92,berry,7);
      d.ball(x,y,4.67,3.24,3.21,3.66,pearl,8,5);
    }
    d.ball(0,-15.88,4,10.06,3.91,6.97,plum,10,5);
    d.gem(0,-13.91,10.7,3.61,4.38,2.74,gold);
    d.gem(0,-13.92,12.71,2.14,2.97,1.57,jewel);
    d.push(.47,-24.78,1,.05,.17,.06*p.beat-.07*wind);
    d.ball(0,0,0,13.22,10.77,9.24,pink,12,8);
    for(const s of sides){
      const tip=s*(13.81+1.23*wind+.55*sin(5*t+s));
      d.tube(s*7.6,-4.26,0,tip,-15.94,0,5.94,.24,berry,7);
      d.tri(s*5.38,-6.43,4.4,s*11.56,-3.62,4,tip,-14.36,.55,blush);
      d.tube(s*6.44,3.53,4.43,s*15.26,.17,3.81,5.11,.14,pearl,7);
      d.ball(s*5.34,1.53,5.26,6.43,6.53,4.6,pearl,10,6);
      gaze(d,s*5.47,.08,9.35,s,p.iris||jewel,1.28,p.blink,.23);
      d.tube(s*9.23,-4.22,7.35,s*2.57,-2.25,10.29,1.43,1.09,plum,6);
      d.ball(s*7.08,3.68,9.1,1.69,.91,.79,blush,7,4);
    }
    d.ball(0,4.26,8.91,5.22,3.72,3.84,pearl,9,6);
    d.ball(0,3.68,12.37,1.93,1.29,1.08,ink,8,5);
    for(const s of sides)d.tube(0,5.53,12.33,s*2.18,5.04,12.21,.39,.24,plum,5);
    d.gem(0,-4.49,8.94,1.62,2.82,1.2,gold);
    d.tube(0,-8.44,0,0,-11.64,0,5.74,6.24,gold,10);
    for(let i=0;i<5;i++){
      const x=5*sin(i*tau/5),z=5*cos(i*tau/5),y=i===0?-17.08:-15.37;
      d.tube(x,-11,z,1.14*x,y,1.14*z,2.45,.29,gold,6);
      d.ball(1.14*x,y,1.14*z,1.16,1.25,1.13,sun,6,4);
    }
    d.gem(0,-10.75,6.32,2.24,3,1.74,berry);
    d.gem(0,-10.75,7.72,1.13,1.84,.83,blush);
    d.pop();
    d.pop();
  }

  const guardians={3:mantis,4:crab,5:owl,6:jelly,7:magma,8:rose};

  function boss(d,b,cam,t){
    if(!b||b.hp<=0)return;
    const charge=b.windup>0,air=b.y<183;
    const stride=b.active&&!air&&!charge?sin(b.x*.28):0;
    const flash=b.invuln>0&&sin(t*47)>.1;
    d.push(b.x-cam,b.y,0,0,0,0,b.dir,1,1);
    const guardian=guardians[b.world];
    if(guardian)guardian(d,t,posture(b,t,charge,air,stride,flash),b);
    else (b.kind==='golem'?golem:dragon)(d,b,t,charge,air,stride,flash);
    if(charge){
      d.push(0,-53+sin(t*18),4,.08);
      d.box(0,0,0,7.5,15.7,2.6,'#441534');
      d.box(0,-2,1.47,3.69,8.28,1,sun);
      d.box(0,4.46,1.47,3.69,3.12,1,ivory);
      d.pop();
    }
    d.pop();
  }
  return {enemy,boss};
})();
