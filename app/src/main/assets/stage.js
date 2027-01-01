// The same simulation drives both renderers. This scene uses the existing
// painted sky as a backdrop; all geometry in the play lane has real depth.
const Stage=(()=>{
  'use strict';
  const {sin,cos,PI,round,min,max,abs,floor}=Math;
  const gold='#ffb612',light='#fff799',wood='#733440',red='#ed4153',dark='#382746';
  let device,failed=false;
  function ready(){
    if(!device&&!failed){
      try{device=new StageGL.Renderer();}
      catch(e){failed=true;console.warn('3D mode unavailable',e.message);}
    }
    return !!device&&device.ready();
  }
  function unavailable(){return failed||!!device&&!device.ready();}
  function begin(width){
    const d=device;
    d.begin(width,Detail.scale);
    return d;
  }
  function shade(d,x,y,r,z=0){
    if(r>0)d.ball(x,y-.12,z,r,.18,r*.56,'#42314c',12,4);
  }
  function heart(d,x,y,z,k){
    d.push(x,y,z,0,0,0,k,k,k);
    for(const a of [-1,1])d.ball(a*2.65,-2,0,3.7,3.4,2.9,red,8,5);
    d.gem(0,-.1,0,6.2,6.7,3.2,'#ff3758');
    d.ball(-3.2,-3.5,2.47,1.45,.79,.63,'#fff3d6',6,4);
    d.pop();
  }
  function star(d,x,y,t){
    d.push(x,y,0,.16,sin(t*3.7)*.8,.12*sin(2*t));
    for(let i=0;i<10;i++){
      const a=i*PI/5,b=a+PI/5,r=i%2?5.5:11.3,s=i%2?11.3:5.5;
      const u=r*sin(a),v=-r*cos(a),w=s*sin(b),h=-s*cos(b);
      d.tri(0,0,4,u,v,0,w,h,0,i%2?'#ffbd0c':'#ffea45');
      d.tri(0,0,-4,w,h,0,u,v,0,gold);
      d.tube(u,v,0,w,h,0,.62,.62,'#bc5521',5);
    }
    d.ball(-1.9,-2,3.1,1.3,1.35,.8,'#fffcec',6,4);
    d.pop();
  }
  function coin(d,x,y,z,angle,k=1){
    d.push(x,y,z,.16,angle,0,k,k,k);
    d.tube(0,0,-1.18,0,0,1.18,5.4,5.4,'#e48310',12);
    for(const side of [-1,1]){
      d.tube(0,0,side*1.17,0,0,side*1.63,5.35,4.65,'#ffda27',12);
      d.tube(0,0,side*1.64,0,0,side*1.72,3.64,3.64,'#f49110',10);
      d.gem(0,0,side*1.8,1.9,3,.65,light);
    }
    d.pop();
  }
  function fruit(d,x,y,t,berry){
    const color=berry?'#ff214b':'#ffb10d';
    d.push(x,y,0,.15,.19*sin(t*3),berry?.12:.51);
    if(berry){
      d.ball(0,-.7,0,6.9,5,5,color);
      d.tube(0,0,0,0,7,0,6.4,1.4,color,10);
      for(let j=-1;j<=1;j++)d.gem(j*3,0,4.87-abs(j),.65,.94,.55,light);
    }else{
      d.ball(0,0,0,5.6,7.6,5.1,color);
      d.ball(-1.36,3.7,0,4.2,5.1,4.1,'#ff9213',8,6);
    }
    d.tube(0,-5,0,1,-9.6,0,1,.5,wood);
    for(const side of [-1,1])
      d.tube(.5,-7,0,side*6,-9,0,2.6,.1,side<0?'#31ae47':'#9adb23',6);
    d.ball(-2.9,-2.4,4.15,1.52,1.34,.85,'#fffbc6',7,4);
    d.pop();
  }
  function token(d,kind,x,y,z,t,k=1){
    if(kind==='coin')return coin(d,x,y,z,t,k);
    if(kind==='star')return star(d,x,y,t);
    if(kind==='grow'||kind==='fire')return fruit(d,x,y,t,kind==='fire');
    if(kind==='heart')return heart(d,x,y,z,k);
    d.push(x,y,z,.18,.23*sin(t*4),0,k,k,k);
    if(kind==='shield'){
      d.gem(0,.4,0,8,8,3,'#144ab0');
      d.box(0,-3.2,0,12.4,6.7,4.2,'#2585ef');
      d.gem(0,0,2,6,6.8,2.4,'#50ecff');
      d.gem(0,-1,4,2.1,4,1,'#fff9bd');
    }else if(kind==='wings'){
      for(const s of [-1,1])for(let i=0;i<3;i++)
        d.tube(1.8*s,3+i,0,(8-i)*s,-6+i*3.7,0,2.2,.76,i%2?'#8ddfff':'#fffeef',7);
      d.gem(0,2,1,3,4.55,2,gold);
    }else if(kind==='magnet'){
      for(const s of [-1,1]){
        d.box(s*5,-4,0,4.7,5,4.5,'#fff1dc');d.box(s*5,1,0,4.7,6,4.5,red);
        d.tube(s*5,2.4,0,0,5.6,0,2.3,2.3,'#e22151');
      }
    }else{
      d.tri(1,-7,0,6,-7,0,-5,1,0,light);
      d.tri(5,-1,0,-4,8,0,0,-1,0,gold);
      d.box(0,0,0,9,2,2,'#ffdb20');
    }
    d.pop();
  }
  function brick(d,b,x,t){
    const y=b.y+10-5*sin(PI*min(1,b.bump*5));
    if(b.kind==='secret'||b.kind==='crack'){
      d.box(x,y,0,19.9,19.9,13,'#572638');
      for(let i=-1;i<=1;i++){
        const split=i===0?5.6:11.5;
        d.box(x-9.6+split/2,y+i*6.5,0,split-.75,5.75,14.4,i===0?'#c45326':'#e47735');
        d.box(x+split/2,y+i*6.5,0,18.45-split,5.75,14.4,i===0?'#eb7a3a':'#c85325');
      }
      for(let i=0;i<4;i++)d.tube(x+(i%2? -2:2),y-9.6+i*4.8,7.3,x+(i%2?2:-2),y-4.8+i*4.8,7.3,.9,.9,dark,5);
      return;
    }
    const money=b.kind==='coin';
    d.box(x,y,0,19.7,19.7,14,b.used?'#574b6e':money?'#d9650e':'#28579b');
    d.box(x,y,.25,18.8,18.8,14.6,b.used?'#847294':money?'#ffb111':'#36bfff');
    d.box(x,y,7.5,14,14,1,b.used?'#6b6386':money?'#9f4012':'#203c83');
    for(const a of [-8,8])for(const b of [-8,8])d.gem(x+a,y+b,7.5,.85,.85,1,'#fffed7');
    if(!b.used)token(d,b.kind,x,y,8.7,0,.88);
    else if(b.bump>0)token(d,b.kind,x,y-36+b.bump*110,0,t);
  }
  function gate(d,x,y,t,kind){
    const goal=kind==='goal',exit=kind==='exit',used=kind==='used';
    const beam=used?'#766182':exit?'#1fb7b3':'#d94337';
    const trim=used?'#9993ac':exit?'#8effe4':gold;
    const w=goal?20:14,h=goal?56:32;
    d.push(x,y,-11);
    if(!goal){
      d.box(0,-h/2,-3,w*2,h,5,used?'#483952':exit?'#13569c':'#572397');
      if(used)for(let j=-2;j<=2;j++)d.box(j*4,-15,.5,1.5,30,2,dark);
      else{
        for(let j=0;j<8;j++){
          const phase=(t*.6+j*.39)%1;
          d.gem(9*sin(j*11),-phase*26,1,.65,1.3,.6,'#fff6b2');
        }
        if(exit)d.tri(-4,-21,2,5,-15,2,-4,-9,2,'#fffeec');
        else heart(d,0,-15+sin(t*5),1,.88);
      }
    }
    d.box(0,-h+6,0,2*w+13,4.5,7,beam);
    for(const s of [-1,1]){
      const x=s*w;
      d.tube(x,-1,0,x,-h,0,3.8,3.1,beam);
      d.box(x,-4,0,9,8,9,wood);
      d.box(x,-9,0,9,2.5,9,trim);
      d.box(x,-h+5,0,8,6,8,trim);
      const u=x+7*s;
      d.tube(u,-h,0,u,-h+7,0,.55,.55,wood,5);
      d.ball(u,-h+11,0,3.5,5.1,3.5,beam,8,5);
      d.box(u,-h+11,3,2.1,6,1.4,'#ffdf79');
      d.tube(u,-h+15,0,u,-h+19,0,.63,.82,trim,5);
      d.push(0,-h,0,0,0,-s*.17);
      d.box(s*(w+10)*.5,0,0,w+12,7,15,dark);
      d.box(s*(w+10)*.5,-3,0,w+12,1.7,16,trim);
      d.box(s*(w+10)*.5,2,7.4,w+12,2,1,beam);
      d.pop();
    }
    d.gem(0,-h-2,7,10,10,4,trim);
    if(goal)d.gem(0,-h-2,10,6.5,6.5,2,'#c92943');
    else heart(d,0,-h-2,10,.94);
    d.pop();
  }
  function landmarks(d,L,g,cam,width,t){
    const visible=x=>x>-50&&x<width+50;
    if(visible(48-cam)&&!g.inVault){
      const x=48-cam;
      d.box(x,173,-11,4,22,4,wood);
      d.box(x,165,-11,23,13,4,'#77332a');
      d.box(x,165,-9,21,11,2,'#d68042');
      d.box(x-1,165,-7,13,2.6,1,light);
      d.tri(x+2,160,-6,x+8,165,-6,x+2,170,-6,light);
    }
    if(visible(L.goal-cam))gate(d,L.goal-cam,184,t,g.inVault?'exit':'goal');
    if(L.portal&&visible(L.portal.x-cam))
      gate(d,L.portal.x-cam,L.portal.y,t,g.portalUsed?'used':'open');
    const x=L.checkpoint-cam;
    if(!g.inVault&&visible(x)){
      d.tube(x,184,-5,x,142,-5,1.55,1.3,gold);
      d.ball(x,141,-5,3,3,3,light,8,5);
      d.box(x,181,-5,8,6,7,wood);
      const color=g.saved?'#19ca87':'#fd2d53';
      for(let i=0;i<7;i++){
        const l=15-max(0,i-4)*3.4;
        d.box(x+2+i*3.1,146+l*.5+sin(i*.6-t*6)*1.6,-5,3.32,l,1.5,color);
      }
    }
    for(const s of L.springs)if(visible(s.x-cam)){
      const x=s.x-cam,y=s.y-9+(s.t>.19?3:s.t>0?-3:0);
      d.tube(x,s.y,0,x,y,0,7,6,'#ef871e');
      d.ball(x,y,0,13.4,5.9,9.2,red,12,6);
      for(const u of [-7,0,7])d.ball(x+u,y-2,u?6:8,1.65,1.7,1.4,'#fff9cc',6,4);
    }
  }
  function bird(d,x,y,face,t,k=1){
    d.push(x,y+2*sin(4*t),0,0,0,0,face*k,k,k);
    d.ball(0,0,0,5.9,4.65,4.54,'#ffd635');
    d.ball(.7,1.6,1,4.67,3.48,3.62,'#ffefad',8,5);
    d.ball(3,-1.6,3.58,1,1.3,.88,dark,7,4);
    d.tube(4,.25,0,9,.37,0,1.72,.2,'#f26917');
    for(const s of [-1,1])d.tube(-1,0,s*3,-7,-2+sin(16*t)*4,s*5.1,2.31,1,'#efa11f',7);
    d.tube(-1,-3,0,-2,-7,0,1.63,0,gold);
    d.pop();
  }
  // Orient the silhouette along velocity, including vertical drops and
  // the returning leaf. The collision point stays at the luminous centre.
  function spell(d,a,x,y,t){
    const angle=Math.atan2(a.vy,a.vx);
    d.push(x,y,1,0,0,angle);
    switch(a.kind){
      case 'leaf':
        d.push(0,0,0,0,0,12*t);
        d.ball(0,0,0,6.77,4.33,2.31,'#045a41',8,5);
        d.ball(0,0,.79,6.55,3.84,2.08,'#54e943',8,5);
        for(const s of [-1,1]){
          d.tube(s*3,0,.76,s*8.26,s*2.92,.46,2.69,.1,'#b4ff32',6);
          d.tube(0,0,2.86,s*5.78,s*1.49,2,.79,.27,'#fff994',5);
        }
        d.pop();
        break;
      case 'bubble':{
        const bob=sin(14*t)*.41;
        d.ball(0,0,0,6.27+bob,6.34-bob,5.8,'#1148ae',10,6);
        d.ball(0,0,1.43,5.83+bob,5.94-bob,5.66,'#39deff',10,6);
        d.ball(0,.17,3.46,4.99,4.99,4.12,'#2994ff',10,6);
        d.ball(-1.81,-2.21,6.53,1.69,1.31,.68,'#f2ffff',7,4);
        d.gem(1.71,1.11,7.18,1.25,1.73,.82,'#9dffff');
        break;
      }
      case 'ice':
        d.push(0,0,0,t*8);
        d.gem(0,0,0,8.88,5.97,5.97,'#3278df');
        d.gem(1.16,0,0,7.87,5.42,5.42,'#89f9ff');
        for(let i=0;i<4;i++){
          d.push(0,0,0,i*PI/2);
          d.tube(-1,4.94,0,8.97,0,0,.8,.12,'#efffff',5);
          d.gem(-4,3.7,0,3.16,1.88,1.84,'#41b9ff');
          d.pop();
        }
        d.pop();
        break;
      case 'spark':
        d.ball(0,0,0,6.23,5.24,4.62,'#7430e5',9,5);
        for(const s of [-1,1]){
          d.tube(-1.07*s,2.12*s,4.22,s*8.5,s*(.87+sin(28*t)),2,2.24,.04,'#36f9ff',6);
          d.tube(-1.07*s,1.78*s,5.64,s*6.5,s*1.31,4,1.4,.02,'#efffff',5);
        }
        d.gem(0,0,5.33,2.37,4.56,1.74,'#faffff');
        break;
      case 'ember':
        for(let i=-1;i<=1;i++)
          d.tube(-2,i*2.4,0,-12+4*abs(i),i*4+1.43*sin(23*t+i),0,2.65,.07,'#ff4930',6);
        d.push(0,0,0,t*9,t*6,t*5);
        d.ball(0,0,0,5.49,5.49,5.49,'#572338',8,5);
        for(let i=0;i<3;i++){
          d.push(0,0,0,i*PI/3);
          d.ball(0,0,0,6.05,6.05,1.68,i===1?light:'#ff7a14',8,4);
          d.pop();
        }
        d.pop();
        break;
      case 'petal':
        for(let i=0;i<5;i++){
          d.push(0,0,0,.16*sin(10*t),0,t*7+i*2*PI/5);
          d.ball(0,-3.48,0,2.97,3.91,2.16,'#c00f54',7,5);
          d.ball(0,-3.48,1,2.61,3.42,1.93,'#ff6495',7,5);
          d.gem(0,-3.87,2.98,.77,1.62,.54,'#ffe7e4');
          d.pop();
        }
        d.ball(0,0,2.91,2.57,2.64,2.51,light,8,5);
        break;
      default:
        d.pop();
        return false;
    }
    d.pop();
    return true;
  }
  function missile(d,a,cam,t){
    const x=a.x-cam,y=a.y;
    if(a.kind==='rock'){
      d.push(x,y,0,t*7,t*9,0);
      d.ball(0,0,0,5.1,5.6,5,'#735870',6,4);
      d.gem(-2,-1,3,2.2,2,2,'#c3bcd8');
      d.pop();return;
    }
    if(a.hostile&&a.kind!=='flame'&&spell(d,a,x,y,t))return;
    const s=Math.sign(a.vx),body=a.hostile?'#ff470d':'#00bfff';
    d.tube(x,y,0,x-s*14,y,0,4.6,.04,body);
    d.ball(x,y,0,5.2,5.1,5,body,9,5);
    d.ball(x+s,y,2.45,3.85,3.64,3.42,a.hostile?'#fff04b':'#eaffff',8,5);
    for(let i=0;i<3;i++){
      const f=(t*5+i/3)%1;
      d.gem(x-s*(8+f*10),y+sin(16*t+i*8)*3.6,2,2.3,1,.8,i%2?body:'#fff6bd');
    }
  }
  function title(ctx,width,t,data,size){
    const d=begin(width),x=round(width*.305)-40,u=round(width*.72)+36;
    Diorama.menu(d,width,t);
    shade(d,x,173,11*size);shade(d,u,189,11*size);
    d.layer();
    FoxModel.hero(d,x,173,1,'idle',t,data.skin,'normal',Motion.neutral(),size);
    FoxModel.hero(d,u,189,-1,'idle',t+.4,'maK','normal',Motion.neutral(),size);
    if(data.pip)bird(d,x-31,110,1,t,1.4);
    d.paint(ctx,width);
  }
  function heroShade(d,L,cam,p,form,motion){
    let floorY=Infinity;
    for(const f of L.platforms){
      if(f.y<p.y||f.y>=floorY)continue;
      const a=f.moving?motion.at(f).x:f.x;
      if(p.x>=a&&p.x<a+f.w)floorY=f.y;
    }
    for(const b of L.blocks||[]){
      if(!b.broken&&b.solid!==false&&p.y<=b.y&&p.x>=b.x&&p.x<b.x+20)floorY=min(b.y,floorY);
    }
    shade(d,p.x-cam,floorY,(form==='mini'?7.8:10.6)*max(0,1-(floorY-p.y)/112));
  }
  function heroEffects(ctx,actor,cam,p,t){
    Powers.aura(ctx,actor,cam,p);
    if(p.shield&&!p.stun){
      const r=actor.form==='mini'?13:18;
      for(let i=0;i<4;i++){
        const a=t*5+i*PI/2;
        Art.sparkle(ctx,p.x-cam+r*cos(a),p.y-r+r*sin(a),1,'#fff8aa');
      }
    }
  }
  function play(ctx,width,cam,view,g,data,motion,guest=false){
    const {p,t,partner}=view;
    const d=begin(width),L=g.level,x=p.x-cam;
    const visible=x=>x>-30&&x<width+30;
    const mate=partner&&partner.p;
    Diorama.terrain(d,L,cam,width,t,motion);
    landmarks(d,L,g,cam,width,t);
    for(const b of L.blocks||[]){
      if(!b.broken&&visible(b.x+10-cam))brick(d,b,b.x+10-cam,t);
    }
    heroShade(d,L,cam,p,g.form,motion);
    if(mate)heroShade(d,L,cam,mate,partner.form,motion);
    for(const e of L.enemies){
      if(e.dead||!visible(e.x-cam)||e.fly)continue;
      const b=motion.at(e);
      shade(d,b.x-cam,b.base,8-(b.base-b.y)*.082);
    }
    if(g.boss&&g.boss.hp&&g.boss.x-cam<width+65)
      shade(d,motion.at(g.boss).x-cam,184,18-(184-g.boss.y)*.09);
    d.layer();
    for(const i of L.items){
      const u=i.x-cam;
      if(i.taken||!visible(u))continue;
      const y=i.flight?i.y:i.y+sin(3*t+i.x/21)*1.86;
      const heartRow=g.inVault||L.index===40&&i.x<410||L.index===41&&i.x>1820&&i.x<1960;
      const angle=heartRow?.36*sin(t*3+y/24):3.65*t+i.x*.013;
      token(d,i.kind,u,y,0,i.kind==='coin'?angle:t);
      if(i.kind==='star'||i.kind==='coin'&&sin(2*angle)>.95)
        d.gem(u-4,y-5,4,1.1,1.6+sin(t*11)*.7,.7,'#fffef3');
    }
    for(const e of L.enemies){
      if(visible(e.x-cam)&&(!e.dead||t-e.when<=.3))FoeModel.enemy(d,motion.at(e),cam,t);
    }
    if(g.boss&&g.boss.hp&&g.boss.x-cam<width+65)FoeModel.boss(d,motion.at(g.boss),cam,t);
    for(const shot of g.shots)if(visible(shot.x-cam))missile(d,motion.at(shot),cam,t);
    if(data.pip)bird(d,x-p.face*25,p.y-29,p.face,t);
    d.layer();
    // Draw the local fox last. Only crossing paths needs separate depth buffers.
    const overlap=mate&&abs(mate.x-p.x)<47&&abs(mate.y-p.y)<44;
    for(let i=mate?1:0;i>=0;i--){
      const isMaK=mate&&(guest?i===0:i===1);
      const {p:body,rig}=isMaK?partner:view;
      FoxModel.hero(d,body.x-cam,body.y,body.face,body.pose,t,
        isMaK?'maK':data.skin,isMaK?partner.form:g.form,rig);
      if(i&&overlap)d.layer();
    }
    d.paint(ctx,width);
    if(g.boss&&g.boss.hp&&g.boss.x-cam<width+65){
      UI.box(L.goal-cam-12,92,24,24,UI.ink);
      UI.drawIcon('lock',L.goal-cam,103,'#ffde51');
    }
    heroEffects(ctx,g,cam,p,t);
    if(mate)heroEffects(ctx,partner,cam,mate,t);
  }
  return {ready,unavailable,begin,title,play};
})();
