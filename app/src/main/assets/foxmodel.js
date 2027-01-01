// KoZay and MaK share a foot anchor and skeleton. All dimensions before the
// outer transform are in regular KoZay units, with the nose looking along +Z.
const FoxModel=(()=>{
  'use strict';
  const {sin,cos,PI,abs,max,min}=Math,turn=2*PI;
  const mix=(a,b,k)=>a+(b-a)*k;
  function ease(u){const v=max(0,min(u,1));return v*v*(3-2*v);}
  const ink='#271326',cream='#fff6da',gold='#ffbb16',light='#fff28b',rose='#ed3155';
  const sides=[-1,1];
  const wardrobe={
    classic:['#f55818',gold],
    rose:['#13b791','#ff5379'],
    prince:['#2477cf',gold],
    ninja:['#292954','#ef3157'],
    pirate:['#b31c45','#35dbc5'],
    maK:['#ec3679','#ab59ec']
  };

  function blossom(d,x,y,z,size){
    d.push(x,y,z,0,0,0,size,size,size);
    for(let i=0;i<5;i++){
      const a=i*turn/5;
      d.ball(1.4*sin(a),-1.4*cos(a),0,1.28,1.2,.94,i%2?'#ff527e':'#ff82a6',6,4);
    }
    d.ball(0,0,1,1.14,1.14,.9,gold,6,4);
    d.ball(-.36,-.34,1.7,.44,.44,.3,cream,6,4);
    d.pop();
  }
  function headdress(d,skin){
    if(skin==='prince'){
      // Gold coronet, points following the circumference, ruby on the brow.
      d.tube(0,-6,.35,0,-8.2,.35,6,6.35,gold,12);
      d.tube(0,-5.8,.35,0,-6.6,.35,6.2,6.3,'#e48012',12);
      for(let i=0;i<8;i++){
        const x=sin(i*PI/4),z=cos(i*PI/4),y=i%2?-10.2:-11.6;
        d.tube(x*5.25,-7.8,z*5.25+.35,x*6.8,y,z*6.8+.35,1.85,.24,gold,6);
        d.ball(x*6.8,y,z*6.8+.35,.72,.72,.72,light,6,4);
      }
      d.gem(0,-7.8,6.95,2.3,2.45,.95,light);
      d.gem(0,-7.8,7.68,1.54,1.8,.86,'#ed1642');
    }else if(skin==='ninja'){
      d.ball(0,-3.15,-.3,10,5.16,7.87,'#2a3059',12,7);
      d.tube(0,-2.4,0,0,-3.65,0,9.2,9,'#504c89',12);
      d.gem(0,-3.1,9,1.62,1.45,.45,'#6ce6fa');
      d.ball(0,3.9,.6,8.85,3.8,7.1,'#30294f',12,7);
      d.ball(0,3.9,7.5,4.2,2.7,2.91,'#41386a',10,6);
    }else if(skin==='pirate'){
      d.ball(0,-5.2,0,8.7,4.8,6.7,'#242139',10,6);
      for(const side of sides){
        d.push(side*5,-6.53,.3,0,0,-side*.34);
        d.box(0,0,0,12.27,2.53,11.6,'#2e284b');
        d.box(0,-.85,5.72,12.27,.86,.76,gold);
        d.pop();
      }
      d.gem(0,-6.6,6.9,2.4,2.05,.59,cream);
      d.ball(0,-6.6,7.5,.95,.83,.45,rose,6,4);
    }else if(skin==='rose'){
      for(const side of sides){
        d.gem(4*side,-5.2,4,4.8,1.8,.85,'#3dc279');
        d.ball(side*2.9,-7.75,1,3.5,2.65,2.45,rose,8,5);
      }
      d.ball(0,-7.65,2,1.9,2,2,'#ff899c',6,4);
      blossom(d,-6.85,-4.64,3.85,.96);
    }else if(skin==='maK'){
      for(const s of sides){
        d.gem(s*3.4,-6.4,3.65,3.1,1.92,1.4,'#9c57d4');
        d.ball(9*s,2.6,1.94,.84,1.16,.82,gold,8,5);
        d.gem(9*s,4.3,1.94,.94,1.57,.93,'#28eace');
      }
      d.gem(0,-7.25,4,2,3.05,1.8,'#843ade');
      d.gem(0,-7.25,5.13,1,1.9,1.3,'#ffb9ea');
      blossom(d,-6.74,-5.25,4.4,1.34);
      blossom(d,-8.69,-2.76,3.1,.72);
    }
  }
  function faceDetails(d,skin,coat,blink,smile,hurt){
    const princess=skin==='maK';
    d.ball(0,0,0,9.68,7.56,7.48,coat,16,10);
    d.ball(0,3.58,.6,8.4,4.02,6.79,cream,12,7);
    for(const s of sides){
      // Layered ear pinnae, a dark inner triangle and a soft rounded tip.
      d.tube(5.3*s,-3.6,.1,8.45*s,-11.4,.5,4.36,.8,coat,8);
      d.ball(8.45*s,-11.4,.5,.82,.85,.83,cream,6,4);
      d.tri(4.52*s,-5.35,3.84,8.23*s,-10.57,1.63,8.88*s,-5.24,2.35,'#7c2635');
      d.tri(5.45*s,-5.85,3.95,8*s,-9.5,2.22,8.48*s,-5.78,2.97,'#ff8b81');
      d.ball(5.7*s,3.45,3.45,3.94,2.81,3.13,cream,10,6);
      d.tube(6.33*s,3.8,2.72,10.89*s,2.2,2.7,2.58,.05,cream,8);
      d.ball(6.54*s,3.14,5.99,1.51,.74,.52,princess?'#ff6487':'#ffa07a',8,5);
      d.push(4.15*s,.12,6.58,0,s*.37);
      if(skin==='pirate'&&s<0){
        d.ball(0,.2,.62,2.97,2.86,1.36,ink,10,6);
        d.tube(-3,-4,-.72,2.1,.74,2,.54,.55,ink,6);
      }else if(blink||smile||hurt){
        const e=smile||hurt?-.81:.83;
        for(const j of sides)d.tube(0,e,.95,j*1.88,.04,.76,.49,.39,ink,6);
      }else{
        d.ball(0,0,0,2.67,3.44,1.06,'#ffcc83',10,6);
        d.ball(.13,.16,.62,2.2,2.8,1.07,ink,12,7);
        d.ball(.39,1.57,1.29,1.21,.77,.32,'#8b3944',8,5);
        d.ball(-.46,-.8,1.54,.84,.89,.5,'#ffffff',8,5);
        d.ball(1.14,.62,1.46,.38,.42,.34,cream,6,4);
        if(princess)d.tube(s*1.33,-1.35,.9,s*2.93,-2.36,.49,.47,.2,ink,6);
      }
      if(skin!=='ninja')d.tube(-s*1.3,-3.14,.21,s*.82,-3.69,-.48,.33,.41,cream,6);
      d.pop();
    }
    if(skin!=='ninja'){
      d.ball(0,4.82,7.42,smile?1.7:1.22,smile?1.44:1,.77,ink,8,5);
      if(!hurt)d.ball(0,5.47,7.94,smile?1.12:.62,smile?.64:.42,.36,rose,6,4);
      for(const s of sides)d.ball(s*1.7,3.72,7.27,2.75,1.69,1.96,cream,10,6);
      d.ball(0,2.85,9.12,1.67,1.09,1.01,ink,10,6);
      d.ball(-.41,2.47,10,.54,.27,.22,'#aa8181',6,4);
    }
    headdress(d,skin);
  }

  function tail(d,t,dy,trail,run,coat,fire){
    const flick=sin(4.6*t)+run*sin(12*t);
    const root=-6.85+dy*.58,high=-15.7+run*5.3-trail*4+flick;
    d.tube(-2.2,root,-2.5,-10.3,root-1,-3.65,2.36,4.52,coat,8);
    d.ball(-10.3,root-1,-3.65,5.3,4.56,4.63,coat,10,6);
    const y=high*.54+root*.46,z=-3.65+sin(t*3.7)*1.67;
    d.tube(-10.3,root-1,-3.65,-15.1,y+.5,z,4.26,4.12,coat,8);
    d.ball(-16,y,z,4.42,4.31,4.41,fire?gold:cream,12,7);
    d.tube(-16,y,z,-20.95,high,z+.44,3.96,.61,fire?gold:cream,8);
    if(fire){
      d.ball(-19,high+.94,z,2.9,2.72,2.72,gold,8,5);
      for(let i=0;i<3;i++){
        const x=-16.55-i*1.57;
        d.tube(x,high+.89,z+.49,x-2.44,high-5.43+1.42*sin(t*19+i*2),z+.31,2.29,.08,i===1?light:'#ff6416',8);
      }
    }
  }
  function suit(d,skin,coat,cloth,sash,run,t,trail){
    const princess=skin==='maK';
    if(skin==='prince'){
      const v=sin(7.1*t)-trail*2;
      d.tube(-2,-12,-2.75,-10,-6-run*3+v,-3.92,2.7,3.78,'#cd174e',8);
      d.tube(-10,-6-run*3+v,-3.92,-11,-5.7-run*3+v,-3.92,3.8,3.86,gold,8);
    }
    d.push(0,-8.35,0,0,.53);
    d.ball(0,0,0,5.52,5.87,4.61,skin==='classic'?coat:cloth,12,7);
    if(skin==='classic')d.ball(0,.35,3.28,3.89,4.2,1.73,cream,10,6);
    else if(princess){
      d.tube(0,.43,0,0,6.64,0,5.52,7.72,'#863acf',12);
      d.tube(0,5.52,0,0,6.1,0,7.44,7.7,gold,12);
      for(let i=-2;i<=2;i++)d.gem(6.96*sin(i*.5),3.58,6.96*cos(i*.5),1.2,1.56,.8,'#ffabe4');
    }else{
      d.tube(0,1.32,0,0,2.74,0,5.59,5.17,'#4a243b',12);
      d.box(0,2,5.3,2.42,1.91,.62,gold);
    }
    d.tube(0,-5,0,0,-2.5,0,6.07,5.82,princess?gold:sash,12);
    d.gem(0,-2,5.75,1.81,1.79,1.28,princess?'#58e8ce':skin==='prince'?rose:light);
    d.pop();
    if(!princess){
      const v=sin(6.1*t)+.6*run*sin(12*t)-trail*1.62-run*2.57;
      d.tube(-4,-12,-.8,-11,-13+v,-1.53,1.77,1.65,sash,6);
      d.tube(-11,-13+v,-1.53,-16-run*3,-12+v+sin(6*t-1.4),-1.33,1.72,.52,sash,6);
    }
  }

  function hero(d,x,y,face,pose,t,skin='classic',form='normal',rig=Motion.neutral(),scale=1){
    const princess=skin==='maK',fire=form==='fire',mini=form==='mini';
    const [cloth,sash]=wardrobe[skin]||wardrobe.classic;
    const coat=fire?'#ff8f12':princess?'#fc7045':'#fa601b';
    const hurt=pose==='hurt',smile=pose==='smile',hold=pose==='hold'||smile;
    const blink=(pose==='idle'||hold)&&t%3.4>2.4&&t%3.4<2.54;
    const {cycle,lean,trail,impact}=rig;
    const air=hurt?1:rig.air,run=rig.run*(1-air);
    const rise=ease(-rig.vy/290),fall=ease(rig.vy/320);
    const cast=fire&&!hurt?rig.cast:1,reach=1-ease((cast-.25)/.75);
    const recoil=sin(PI*min(1,cast/.68))*(1-cast);
    const land=sin(impact*PI*.79)*impact*1.55;
    const bob=cos(turn*2*(cycle-.14));
    const breath=sin(t*4.4)*(1-run)*(1-air);
    const dy=run*(bob*.83-.6)+air*(.33-rise*1.25)+land*2.2+.33*breath;
    const dx=1.89*lean-1.46*recoil+land*.63-(hurt?2:0);
    const size=scale*(mini?.67:1);
    d.push(x,y,0,0,0,0,face*size,size,size);
    tail(d,t,dy,trail,run,coat,fire);
    // Separate arcs for the planted and swinging foot. Both knees follow the
    // pelvis, but the contacting boot remains at the foot plane.
    for(const side of sides){
      const phase=(cycle+(side>0?.5:0))%1;
      const swing=max(0,(phase-.33)/.67),lift=sin(PI*swing);
      const span=mini?31/.67:38;
      const step=swing===0?span*(.165-phase):span*.165*(2*ease(swing)-1)-1.32*sin(turn*swing);
      const fx=mix(mix(side*(2.78+land),step,run),side*(5.7+rise*1.77),air);
      const fy=-1.74-lift*run*(6.3-3.5*swing)-air*(side>0?2+rise*1.4-fall*2:.67+rise+fall);
      const fz=-side*1.99;
      const kx=mix(side*2,fx,.52)+.93+1.16*land,ky=mix(-6.37+dy,fy,.47)-1.2;
      d.tube(side*1.8,-6.1+dy,fz,kx,ky,fz,2.06,1.92,coat,8);
      d.tube(kx,ky,fz,fx,fy,fz,1.97,1.59,'#a63819',8);
      d.ball(fx+.53,fy,fz,3.18,1.76,2.21,'#6d2821',8,5);
      d.ball(fx+1.45,fy-.41,fz+.28,2.12,.99,2.08,'#a0492c',8,5);
    }
    d.push(dx*.32,dy,0);
    suit(d,skin,coat,cloth,sash,run,t,trail);
    d.pop();
    for(const side of sides){
      const front=side>0,sz=-side*2.63;
      const sx=side*3.94+dx*.32,sy=-10.5+dy;
      const sweep=side*cos(turn*(cycle-.14));
      let hx=mix(mix(side*6.1,side*3.87+sweep*6.5,run),side*(9.61+fall),air);
      let hy=sy+3.5-run*(1.84+3.1*abs(sweep))-air*(3.8+(front?rise*3.9:fall*2));
      if(front){
        if(hold){hx=10.5;hy=sy;}
        hx=mix(hx,13.65-1.02*recoil,reach);hy=mix(hy,-13,reach);
      }
      const ex=mix(sx,hx,.51)-1,ey=mix(sy,hy,.56)+1.05;
      const hz=sz+1.82+run*2;
      d.tube(sx,sy,sz,ex,ey,sz+.81,2.18,1.73,skin==='classic'?coat:cloth,8);
      d.tube(ex,ey,sz+.81,hx,hy,hz,1.8,1.43,coat,8);
      d.ball(hx,hy,hz,2.21,2.04,2,princess?cream:'#90361e',8,5);
      if(front&&cast<.33){
        const burst=1-cast/.33;
        d.gem(17,-13,0,3*burst,4.5*burst,2.4*burst,gold);
        d.gem(17,-13,1,4.4*burst,1.9*burst,2.6*burst,light);
      }
    }
    const tilt=.22+air*(rise*.13-fall*.16)-.08*run+.1*recoil;
    const headScale=mini?1.045:1;
    d.push(dx,-19.66+dy+land*.43+.15*breath,0,tilt,.35+run*.16+.1*reach,
      .038*run*sin(cycle*turn)-.046*breath+(hurt?-.19:0),headScale,headScale,headScale);
    faceDetails(d,skin,coat,blink,smile,hurt);
    d.pop();
    d.pop();
  }
  return {hero};
})();
