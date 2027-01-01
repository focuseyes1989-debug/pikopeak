// Small trail foes share the instanced StageGL meshes. Local +x faces the
// player on the right, z points out of the stage, and y=0 is the foot plane.
const CritterModel=(()=>{
  'use strict';
  const {sin,cos,abs,min,max,PI}=Math,sides=[-1,1];
  const ink='#211631',milk='#fffbe7',gold='#ffae19',lemon='#fff25a',ice='#b4fbff';
  const clamp=v=>max(0,min(1,v));

  function eye(d,p,x,y,z,iris=milk,scale=1){
    d.push(x,y,z,.18,.07,0,scale,scale,scale);
    const open=p.open;
    d.ball(0,0,0,1.8,2.15*open,1.1,ink,8,5);
    if(open>.25){
      d.ball(0,0,.44,1.49,1.83*open,1.04,iris,8,5);
      d.ball(.35,0,1.36,.9,1.35*open,.56,ink,6,4);
      d.gem(.12,-.6*open,1.93,.42,.49*open,.24,milk);
    }
    const s=x<0?-1:1;
    d.tube(1.85*s,-2.03-.58*p.brace,.66,-1.12*s,-1.42+.43*p.brace,1.49,.62,.47,ink,5);
    d.pop();
  }

  // Wing tips lag behind the wing root. The airborne legs tuck in phase
  // with the body's rise; patrol feet travel opposite the body's motion.
  function wings(d,p,color,edge,height){
    if(!p.fly)return;
    for(const s of sides){
      const lift=sin(p.flap+.13*s);
      d.push(-1,height,s*2.6,.13,s*.3,.29+.85*lift);
      d.ball(-5.3,0,0,6.5,2.26,1.11,edge,8,4);
      d.ball(-5.3,-.41,.35,6,1.67,1.03,color,8,4);
      d.tube(-.5,0,1,-9.3,-.14,1,.5,.22,edge,5);
      d.gem(-11.16,1.45*cos(p.flap),0,1.85,.91,.75,color);
      d.pop();
    }
  }
  function feet(d,p,color,wide=false){
    for(const s of sides){
      const stride=s*p.step;
      const x=s*(wide?4.1:2.5)+1.5*stride;
      const y=-1.33-p.tuck-1.2*max(0,s*p.kick);
      d.tube(s*3.01,-5,0,x,y,1.44,1.13,.83,ink,5);
      d.ball(x+.39,y,1.44,2.44,1.29,2,color,7,4);
    }
  }

  function lantern(d,p){
    const red='#e41b3e',ruby='#941b37',glow=p.brace>.4?milk:lemon;
    feet(d,p,gold,true);
    wings(d,p,milk,gold,-11);
    d.push(0,-8.18+p.bob,0,.1,.37,.065*p.step);
    // Ribbed paper shell with a metal cap, base ring and a lit crest.
    d.ball(0,0,0,7.53,6.44,6.05,ruby,9,6);
    for(let i=-1;i<=1;i++)
      d.ball(0,i*2.47,0,7.91-.72*abs(i),2.29,6.34-.61*abs(i),red,9,5);
    for(const s of sides){
      d.tube(0,s*4.85,0,0,s*6.26,0,5.26,4.69,gold,9);
      const x=s*(5.08+.66*sin(p.clock-.5*s)),y=-9.15+.59*sin(p.clock+s);
      d.tube(s*2.03,-5.03,0,x,y,1.03,.52,.38,ink,5);
      d.ball(x,y,1.03,1.22,1.24,1.21,glow,6,4);
      d.ball(s*6.08,0,3.12,1.49,1.32,1.23,gold,6,4);
    }
    d.ball(0,.38,4.37,6.43,4.26,2.62,'#422244',9,5);
    for(const s of sides)eye(d,p,2.68*s,.31,6.24,glow,.98);
    d.gem(0,2.61,7.23,1.1,.77,.53,gold);
    d.gem(0,-3.86,5.38,1.64,1.79,.86,glow);
    d.pop();
  }

  function scorpion(d,p){
    const orange='#ff8820',shade='#be3721',light='#ffd255';
    wings(d,p,light,shade,-11);
    for(const s of sides)for(const i of [-1,0,1]){
      const gait=(i===0?1:-1)*s,x=i*3.16;
      const k=x+gait*p.step*1.62-p.go;
      const y=-.95-p.tuck-1.36*max(0,gait*p.kick);
      d.tube(x-2,-4.53,s*2.21,k-1,y,s*5.53,1.21,.75,shade,5);
      d.ball(k-.49,y,s*5.53,1.72,.97,1.3,orange,6,4);
    }
    d.push(0,p.bob,0);
    d.ball(-2.77,-5.59,0,5.22,3.66,4.39,shade,8,5);
    // A segmented stinger curls forward as the dash winds up.
    let x=-5,y=-6;
    for(let i=0;i<5;i++){
      const a=2.53-i*.59-.23*p.brace+.25*p.go+.086*sin(p.clock-.39*i);
      const nx=x+2.95*cos(a),ny=y-2.95*sin(a);
      d.tube(x,y,-1,nx,ny,-1,1.3,1.5,shade,6);
      d.ball(nx,ny,-1,1.67,1.65,1.73,i%2?light:orange,7,4);
      x=nx;y=ny;
    }
    d.tube(x,y,-1,x+2.37,y+3.83,-1,1.82,.08,ink,6);
    d.push(1.53,-7.31,0,.04,.37,.13*p.go);
    d.ball(0,0,0,6.54,4.79,5.4,orange,9,6);
    d.ball(0,1.92,2.27,5.83,2.96,3.57,light,8,5);
    for(const s of sides){
      eye(d,p,s*2.5,-.2,4.57);
      const reach=1.65*p.go,grip=1.11+.77*p.brace+.45*sin(p.clock+s);
      d.tube(s*3,2,1,s*7.3,1.76,3+reach,1.3,.97,shade,6);
      d.push(7.42*s,1.59,4.81+reach,0,.32*s+.18,.18*s);
      d.ball(0,0,0,2.42,2.32,2.3,shade,7,4);
      for(const a of sides)d.tube(0,a*1.26,.3,1.02,grip*a,4.41,1.47,.12,orange,6);
      d.pop();
    }
    d.pop();
    d.pop();
  }

  function serpent(d,p){
    const jade='#059361',lime='#8ee72d',pale='#f4ffa4';
    wings(d,p,lime,jade,-10);
    const sway=sin(p.clock),reach=1.24*p.go-1.23*p.brace;
    for(let i=0;i<5;i++){
      const x=-8+i*2.48,y=-2.68+sin(p.clock-.8*i)*.44-(i===0?1.44:0);
      const r=i===0?1.66:2.43;
      d.ball(x,y,-1+sin(p.clock-.74*i)*2.11,r+.44,r,r,i%2?lime:jade,7,4);
    }
    d.tube(1,-3,.6,2+sway+reach,-10,1,3.23,2.67,jade,8);
    d.ball(2,-5.33,2.48,2.55,3.23,1.38,pale,7,4);
    d.push(1.69+.77*sway+reach,-10.05+.63*cos(p.clock),0,.13,.49,.09*sway);
    d.ball(0,0,0,6.6,5.1,5.8,jade,9,6);
    d.ball(0,.3,1.92,6.22,4.3,4.4,lime,9,5);
    for(const s of sides){
      d.push(s*1.74,-4,0,0,0,s*(.95+.26*sin(p.clock-s)));
      d.gem(0,-2.18,0,2.46,4.18,1.42,jade);
      d.tube(0,0,1.04,0,-5,.14,.56,.1,lime,5);
      d.pop();
      eye(d,p,s*2.67,-.22,5.04,lemon);
    }
    d.ball(0,2,4.34,4.17,2.14,2.98,pale,8,5);
    d.ball(0,2.22,7,.98,.5+1.02*p.go,.61,ink,6,4);
    if(!p.go){
      const flick=.82*sin(p.clock*2);
      d.tube(0,2.3,7.3,1.1,3.12+flick,9.51,.46,.29,'#ff2640',5);
    }
    d.pop();
  }

  function puffer(d,p){
    const aqua='#09b9ad',blue='#00658f',size=1+.16*p.brace-.05*p.go;
    const fin=sin(p.flap*.58);
    d.push(0,-8.77+p.bob-1.04*p.brace,0,.08,.4,.097*fin,size,size,size);
    d.push(-6,0,0,.12,.66*fin,0);
    d.gem(-3,0,0,2.84,4.84,1.54,gold);
    d.pop();
    d.ball(0,0,0,7.51,7,6.66,aqua,10,6);
    d.ball(0,1.54,2.14,6.6,5.41,5.49,'#ffdd29',10,6);
    for(let i=0;i<8;i++){
      const a=PI*i*.25;
      d.tube(6*cos(a),5.8*sin(a),.21,10.1*cos(a),8.6*sin(a),.56,1.56,.14,gold,6);
    }
    for(const s of sides){
      d.push(6.45*s,.51,1,0,.29*s,s*fin*(p.fly?.99:.46));
      d.ball(s*2.29,0,0,p.fly?5.61:3.6,1.95,1.06,blue,7,4);
      d.ball(s*2.47,-.33,.66,p.fly?5.18:3.2,1.53,.77,ice,7,4);
      d.pop();
      eye(d,p,s*3.07,-.65,5.85,milk,1.13);
      d.gem(s*4.54,2.06,5.61,.85,.79,.72,'#ff6322');
    }
    d.ball(0,2.3,7.19,2.34,1.73+.58*p.go,1.31,'#ff6b28',8,5);
    d.ball(0,2.35,8.33,1.31,.85+.65*p.go,.43,ink,7,4);
    d.pop();
  }

  function penguin(d,p){
    const navy='#152775',coat='#197cdc',orange='#ff831e',slide=p.go;
    d.push(-5.68*slide,0,0);
    feet(d,p,orange);
    d.pop();
    d.push(-1.76*slide,-6.35+p.bob+.22*slide,0,.05,.31,.14*p.step+1.35*slide);
    d.ball(0,0,0,5.96,6.02,5.57,navy,9,6);
    d.ball(0,.73,2.72,5.04,4.96,3.46,milk,8,5);
    for(const s of sides){
      const wave=p.fly?1.05+1.01*sin(p.flap):.56+.33*p.step*s;
      d.push(4.34*s*(1-slide),-1,4.06*s*slide,0,0,-s*wave*(1-slide));
      d.ball(0,2.69,0,1.95,4.14,2.34,coat,8,4);
      d.gem(0,5.32,.47,1.41,2.17,1.68,ice);
      d.pop();
    }
    d.tube(0,-1.73,0,0,-3.66,0,6.17,5.47,'#25e8ea',9);
    d.pop();
    d.push(4.58*slide,-11.17+p.bob+4.42*slide,1,.08,.35+.25*slide,.04*p.step);
    d.ball(0,0,0,6.72,5.68,5.64,coat,10,6);
    d.gem(-1,-5.28,0,1.84,2.91,1.42,ice);
    for(const s of sides){
      d.ball(s*2.34,.87,3.06,3.54,4.17,3.03,milk,8,5);
      eye(d,p,s*2.56,.15,5.37,ice,.89);
    }
    d.tube(0,1.73,5.67,.89,2.46,9.06,2.04,.15,orange,6);
    d.pop();
  }

  function ghost(d,p){
    const violet='#8643ee',deep='#43158e',cyan='#28faff';
    d.push(0,-9.02+.84*cos(p.clock),0,.1,.33,.15*sin(p.clock));
    d.ball(0,-.56,0,7.04,6.47,6.28,violet,10,6);
    for(let i=-2;i<=2;i++){
      const a=sin(p.clock+.84*i),x=i*2.56;
      d.tube(x,1,0,x+1.58*a,7.04+1.2*a-.42*abs(i),.4,2.43,.43,i%2?deep:violet,6);
    }
    d.ball(0,-.28,3.39,6.02,4.68,3.24,'#291656',9,6);
    const flare=sin(p.flap*.45);
    for(const s of sides){
      const x=s*(7.4+p.brace+1.31*p.go),y=2.43+1.67*flare-3.54*p.brace;
      d.ball(x,y,1.65,1.95,2.23,1.91,violet,7,4);
      d.gem(x,y+.07,3.29,1.13,1.55,.92,cyan);
      eye(d,p,s*2.38,-.86,5.75,cyan);
      const u=x+s*2.4,v=y-2.34;
      d.tri(x,y,2.1,u-s,v-1,2.1,u,v+1,2.1,cyan);
      d.tri(u-s,v-1,2.1,u,v+1,2.1,u+s*(p.fly?3.3:1.89),v-3,2.1,ice);
    }
    d.gem(0,1.82,6.53,1.03,.75,.31,cyan);
    d.tri(-2,-3.86,5.82,2,-4.57,5.82,.75,-9.86,4.21,cyan);
    d.tri(-.94,-6.1,5.02,2,-5.71,5.02,-.94,-3.44,6.49,ice);
    d.pop();
  }

  function salamander(d,p){
    const rock='#33263b',lava='#ff4616',rust='#b92c17';
    wings(d,p,gold,rust,-9);
    d.push(0,p.bob,0);
    d.ball(-2.64,-5,0,5.72,3.75,4.25,rock,8,5);
    const tip=-10+sin(p.clock)*.71,h=-8+1.63*cos(p.clock);
    d.tube(-5,-4,0,tip,h,0,2.74,1.03,rock,6);
    d.tube(tip,h,0,tip+.5+sin(p.flap),h-5.18-1.47*p.brace,0,2.53,.1,lava,7);
    d.gem(tip,h-.82,1.45,1.51,2.82,1.11,lemon);
    for(const s of sides){
      for(const side of sides){
        const k=side*s,x=side*3.37-1.24;
        const y=-1.35-p.tuck-max(0,p.kick*k);
        d.tube(x,-5,s*2.18,x+p.step*k,y,s*4.02,1.25,.93,rock,5);
        d.ball(x+p.step*k,y,s*4.2,2.2,1.23,1.62,lava,6,4);
      }
    }
    d.pop();
    d.push(2.34+p.go,-8.09+p.bob+.49*sin(p.clock),0,.12,.57,-.09*p.brace);
    d.ball(0,0,0,7.11,5.85,5.58,rock,10,6);
    for(let i=-1;i<=1;i++)d.tube(i*3.73,-3.6,0,i*4.93,-8.12+.97*abs(i),0,1.81,.18,lava,6);
    for(const s of sides){
      eye(d,p,s*3.09,-.84,4.54,lemon,1.07);
      d.gem(5.71*s,.6,3.71,.81,1.55,.92,gold);
    }
    d.ball(0,1.44,4.91,5.13,2.33,2.82,rust,8,5);
    d.ball(0,1.46,6.53,3.79,.52+p.go,1.47,p.brace||p.go?lemon:lava,8,4);
    for(const s of sides)d.gem(2.78*s,1.39,7.01,.68,1.2,.56,milk);
    d.pop();
  }

  function rabbit(d,p){
    const fur='#ff84b3',rose='#e81866',pale='#ffe5d9';
    wings(d,p,milk,fur,-8);
    feet(d,p,rose);
    d.ball(-5.26,-5+p.bob,-.44,3.09,2.87,2.82,milk,7,4);
    d.push(0,p.bob,0,.05,.33,.05*p.step);
    d.ball(0,-5.42,0,5.26,4.22,4.91,fur,8,5);
    d.ball(0,-4.13,2.47,4.12,2.77,3.21,pale,8,5);
    for(const s of sides){
      const a=.46+.12*sin(p.clock+s*.52)+.56*p.brace+.2*p.air;
      d.push(s*2.52,-12.77,0,-.18,0,a*s-.24*p.go);
      d.ball(0,-3.43,0,1.94,5.1,1.67,fur,8,5);
      d.ball(0,-3.43,1.01,1.26,4.39,.87,rose,7,4);
      d.pop();
      d.ball(s*4.66,-4.34-.75*p.kick*s-p.tuck,2.91,1.54,1.74,1.53,pale,6,4);
    }
    d.ball(0,-9.99,0,6.89,5.41,5.57,fur,10,6);
    for(const s of sides){
      d.ball(s*1.92,-8.37,3.37,3.77,3,2.76,pale,8,5);
      eye(d,p,s*2.72,-10.32,4.67,milk,.96);
      d.ball(s*4.64,-8.1,4.41,1.08,.59,.69,rose,6,4);
    }
    d.gem(0,-8.37,6.36,1.06,.75,.63,rose);
    for(let i=0;i<5;i++){
      const a=2*PI*i/5;
      d.ball(-4.48+1.58*sin(a),-13.48+1.58*cos(a),3.64,1.37,1.39,1.24,rose,6,4);
    }
    d.ball(-4.48,-13.48,4.49,1.33,1.31,1.31,lemon,6,4);
    d.pop();
  }

  const models=[null,lantern,scorpion,serpent,puffer,penguin,ghost,salamander,rabbit];
  function enemy(d,b,cam,t){
    const age=b.dead?max(0,t-b.when):0;
    if(age>=.3)return;
    if(b.dead)t=b.when;
    const seed=b.left*.051,fly=b.fly,flap=t*(b.kind==='bat'?21:27)+seed;
    const air=fly?1:clamp((b.base-b.y)/10);
    const pace=b.x*b.dir*.37;
    const step=cos(pace)*(1-air),kick=sin(pace)*(1-air);
    const clock=t*7+seed,blink=cos(t*2.51+seed);
    const ready=b.warn>0?clamp(1-b.warn/b.charge):0;
    const brace=b.action>0?clamp(1-(b.duration-b.action)*12):ready;
    const go=b.action>0?clamp(12*min(b.duration-b.action,b.action)):0;
    const p={step,kick,clock,fly,flap,air,brace,go,tuck:air*1.71,
      bob:fly?.58*cos(flap*.5):-.58*abs(kick),
      open:go||brace?1:max(.12,clamp((.994-blink)*78))};
    const squash=b.dead?.74+.11*sin(age*38):.13*brace-.07*air;
    const size=1-clamp((age-.17)/.13);
    const y=b.fly?b.y+150*age*age:min(b.base,b.y+150*age*age);
    d.push(b.x-cam,y,0,0,0,0,b.dir*(1+.15*squash)*size,(1-squash)*size,size);
    models[b.world](d,p);
    d.pop();
  }
  return {enemy};
})();

