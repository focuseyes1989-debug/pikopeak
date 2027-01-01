// The moon bridge. Drawn in the game's native pixel grid, with a deterministic
// clock so pausing or replaying the ending never leaves a backlog of particles.
const Reunion = (() => {
  'use strict';
  const {sin,cos,floor,round,abs,min,max,sqrt,PI,exp}=Math;
  const full=PI*2;
  const clip=n=>max(0,min(n,1));
  const mod=(v,n)=>(v%n+n)%n;
  const colors=['#fff68a','#ff9194','#ffcee9','#70f2ff','#eee7ff'];
  const flowers=['#502360','#842874','#c43979','#fd6a90','#ffbead','#fff7ce'];
  const spire=['#1e1847','#34184f','#63245d','#b55060','#ffb558','#fff3ab'];
  const cache=new Map();
  let c,scene,seed;
  function rnd(maximum){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return floor(seed/4294967296*maximum);
  }
  function r(x,y,w,h,hue){
    c.fillStyle=hue;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function pixel(x,y,hue){r(x,y,1,1,hue);}
  function oval(x,y,w,h,hue){
    for(let j=-h;j<=h;j++){
      const span=round(w*sqrt(1-j*j/((h+.22)*(h+.22))));
      r(x-span,y+j,span*2+1,1,hue);
    }
  }
  function line(x,y,a,b,hue,width=1){
    const n=max(1,abs(a-x),abs(b-y));
    for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,width,width,hue);
  }
  function column(y,h,stops){
    const grad=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((col,i)=>grad.addColorStop(i/(stops.length-1),col));
    return grad;
  }
  function layer(width,height,paint){
    const old=c,src=document.createElement('canvas');
    src.width=width;src.height=height;
    c=src.getContext('2d');
    c.imageSmoothingEnabled=false;
    paint();
    c=old;
    return src;
  }
  function halo(x,y,rad,hue){
    // Share small, soft light halos across every moving lantern and burst.
    const key=hue+rad;
    let img=cache.get(key);
    if(!img){
      img=layer(2*rad,2*rad,()=>{
        const g=c.createRadialGradient(rad,rad,0,rad,rad,rad);
        g.addColorStop(0,hue+'bf');
        g.addColorStop(.46,hue+'38');
        g.addColorStop(1,hue+'00');
        r(0,0,rad*2,rad*2,g);
      });
      cache.set(key,img);
    }
    c.drawImage(img,round(x)-rad,round(y)-rad);
  }
  function glint(x,y,hue='#fff7bc'){
    r(x-2,y,5,1,hue);r(x,y-2,1,5,hue);pixel(x,y,'#fff');
  }
  function pagoda(x,y,level){
    const h=level*3;
    r(x-h,y-10,h*2+1,16,spire[0]);
    r(x-h,y-10,h*2+1,1,spire[2]);
    for(let i=-h+2;i<=h-1;i+=4){
      r(x+i,y-7,2,4,spire[3]);r(x+i,y-7,1,3,spire[4]);
    }
    let top=y-10;
    for(let k=0;k<level;k++){
      const span=h-k*2+1;
      r(x-span,top,span*2+1,2,spire[0]);
      for(let j=0;j<=span;j++){
        const edge=round(3*Math.pow(1-j/span,2))+round(2*Math.pow(j/span,5));
        for(let d of [-1,1]){
          r(x+d*j,top-edge,1,edge+1,spire[1]);
          pixel(x+d*j,top-edge,spire[3]);
          if(j%4===0)pixel(x+d*j,top-edge+1,spire[4]);
        }
      }
      r(x-3,top-5,7,4,spire[1]);r(x-1,top-5,2,3,spire[4]);top-=5;
    }
    r(x-1,top-4,3,5,spire[2]);r(x,top-12,1,10,spire[4]);
    r(x-1,top-7,3,2,spire[3]);
    glint(x,top-12);
  }
  function sky(w){
    const m=floor(w/2);
    r(0,0,w,148,column(0,148,['#110e3a','#271758','#6f3889','#d36586','#ffb06f']));
    for(let i=0;i<w*.47;i++){
      const x=rnd(w),y=rnd(124);
      if(i%18===0)glint(x,y,'#9394ea');
      else pixel(x,y,['#a994d4','#7a72be','#dabaef','#d9daf8'][rnd(4)]);
    }
    halo(m,115,116,'#ff8181');
    for(let n=0;n<3;n++)oval(m,119,48+n*6,48+n*6,'#fff8c014');
    oval(m,119,42,42,'#fffbe6');oval(m,120,41,41,'#ffe9a4');
    oval(m-3,117,39,39,'#fff5c9');
    for(let j=0;j<25;j++){
      const x=rnd(w),y=84+rnd(35),a=rnd(26)+8;
      r(x,y,a,1,'#ffcfac44');r(x+a/4,y-2,a/3,2,'#ffbdb544');
    }
    for(let n=0;n<3;n++){
      let span=0;
      for(let x=0;x<w;x++){
        if(x%3===0)span=max(-4,min(4,span+rnd(3)-1));
        const y=round(118+n*9+sin(.05*x+n*3.5)*6+cos(.106*x+n)*3+span);
        r(x,y,1,150-y,['#813775','#5f2e71','#391f5a'][n]);
      }
    }
    for(let j=0;j<w;j+=2+rnd(5)){
      const h=rnd(9)+2,y=144-h;
      r(j,y,5,h,spire[1]);r(j,y,2+rnd(3),1,spire[3]);
      if(rnd(3))r(j+1,y+2,2,1,spire[4+rnd(2)]);
    }
    for(let dir of [-1,1]){
      const center=round(w*(dir<0 ? .17 : .83));
      pagoda(center-dir*21,142,2);
      pagoda(center+dir*25,141,3);
      pagoda(center,140,dir<0?5:4);
    }
    r(0,144,w,98,column(144,98,['#934778','#3c316c','#272557','#16133b']));
    for(let i=0;i<280;i++){
      const x=rnd(w),y=145+rnd(95);
      r(x,y,rnd(11)+1,1,i%2?'#ffe6bd33':'#21174666');
    }
    for(let i=0;i<w;i+=6){
      if(rnd(4))continue;
      for(let j=0;j<4;j++)r(i+rnd(4),145+j*3,rnd(5)+1,1,'#ffa063aa');
    }
    for(let k=0;k<56;k++){
      const y=143+rnd(85);
      r(m+rnd(42)-28,y,5+rnd(18),1,'#ffb18b80');
    }
  }
  function cluster(x,y,size){
    for(let n=0;n<13;n++){
      const u=x+rnd(size*2)-size,v=y+rnd(size)-floor(size/2),s=rnd(5)+4;
      oval(u,v,s,s-2,flowers[0]);oval(u-1,v+1,s-2,s-3,flowers[1]);
      oval(u-1,v+2,s-3,2,flowers[2]);
      r(u-2,v+2,4,2,flowers[3]);pixel(u,v+4,flowers[4]);
    }
    for(let n=0;n<size;n++){
      const u=x+rnd(size*2)-size,v=y+rnd(size)-2;
      r(u,v,2,1,flowers[3]);pixel(u+1,v+1,flowers[4]);
      if(n%3===0)pixel(u+1,v-1,flowers[5]);
    }
  }
  function tree(w,reverse){
    c.save();
    if(reverse){c.translate(w,0);c.scale(-1,1);}
    const spread=round(w*.16);
    line(-8,100,16,55,spire[0],8);line(16,55,spread,39,spire[0],6);
    line(0,71,43,60,spire[0],4);line(16,58,22,22,spire[0],5);
    for(let x=6;x<=spread;x+=16)cluster(x,55-x*.34+rnd(9),15);
    cluster(3,70,16);cluster(7,30,23);
    c.restore();
  }
  function lantern(x,y){
    halo(x,y,26,'#ff742d');
    r(x-4,y-11,9,22,spire[0]);
    oval(x,y,9,9,'#711a47');oval(x,y,8,9,'#df2941');oval(x,y,6,8,'#ff5c32');
    oval(x,y,4,8,'#ff9f37');oval(x,y,2,8,'#ffde64');
    for(let dy of [-5,0,5])r(x-7,y+dy,15,1,'#b42e4255');
    r(x-3,y+9,7,1,'#ffce4f');r(x-3,y-10,7,1,'#ffce4f');
    r(x-1,y+11,3,3,'#ffcf55');r(x-1,y+14,3,7,'#de3751');
    r(x,y+14,1,7,'#ff7750');
  }
  const arch=(x,w)=>177+round(18*Math.pow((x-w/2)/(w/2),2));
  function bridge(w){
    const m=floor(w/2);
    for(let x=0;x<w;x++){
      const y=arch(x,w);
      r(x,y-22,1,5,'#351934');pixel(x,y-21,'#ff9580');pixel(x,y-20,'#ad4061');
      r(x,y-12,1,3,'#4a2247');pixel(x,y-12,'#e06163');
      r(x,y,1,17,'#201634');r(x,y+3,1,8,'#813052');
      r(x,y+2,1,3,'#d1584b');pixel(x,y,'#ffe398');pixel(x,y+1,'#ff954f');
      pixel(x,y+9,'#61214a');pixel(x,y+12,'#d97661');
      if(x%18===0)r(x,y+4,1,5,'#4a1e40');
      if(x%36===0)r(x-3,y+13,7,8,'#221639');
    }
    for(let x=(m+16)%32;x<w;x+=32){
      const y=arch(x,w);
      r(x-3,y-26,7,26,'#381b41');r(x-2,y-23,4,22,'#aa4053');
      r(x-2,y-23,1,22,'#ef6f58');r(x-3,y-25,7,2,'#ffb350');
      oval(x,y-28,3,3,'#7b2b52');oval(x,y-29,2,2,'#ffc761');pixel(x-1,y-30,'#ffffbb');
      r(x-5,y-3,11,3,'#401e40');r(x-4,y-3,9,1,'#ec924f');
    }
    for(const x of [26,w-27]){
      const y=arch(x,w),dir=x<50?1:-1;
      r(x-4,71,9,y-71,'#191340');r(x-2,72,4,y-72,'#752853');
      r(x+dir*2,74,1,y-74,'#d67067');
      for(let v of [73,78,102,y-18,y-11]){
        r(x-5,v,11,4,'#231437');r(x-5,v,11,1,'#ffb751');
      }
      line(x,93,x+dir*14,79,'#2c1738',3);
      line(x-dir*8,77,x+dir*32,77,'#291637',4);
      line(x-dir*8,77,x+dir*32,77,'#f3af5a');
      r(x+dir*23,80,1,13,'#391639');lantern(x+dir*23,99);
      r(x-6,y-8,13,8,spire[0]);r(x-6,y-8,13,2,'#dd6350');
    }
    for(let side of [-1,1]){
      for(let n=0;n<w*.18;n++) {
        const d=rnd(round(w*.24)),x=side<0?d:w-d;
        const y=186+round((d+5)*.65)+rnd(20);
        oval(x,y,10,6,'#1d153a');
        if(n%3===0)cluster(x,y,5);
      }
    }
  }
  function build(w){
    seed=4397;
    return {
      w,sky:layer(w,240,()=>sky(w)),front:layer(w,240,()=>{tree(w,false);tree(w,true);bridge(w);}),
      sparks:Array.from({length:40},()=>[rnd(w),25+rnd(83),rnd(35)]),
      lights:Array.from({length:17},()=>[rnd(w),rnd(155),rnd(5),rnd(3)]),
      petals:Array.from({length:30},()=>[rnd(w),rnd(200),rnd(9)]),
      heart:layer(13,12,()=>{
        const shape=['..###...###..','.#sMM###MMm#.','#sWMMmmmMmmm#','#WWMMmmmmmmm#',
          '#MMmmmmmmmmD#','.#mmmmmmdmd#.','..#mmmmmdd#..','...#mmmdd#...','....#mdd#....',
          '.....#d#.....','......#......'];
        const colors={'#':'#6d153a',s:'#ffcba5',M:'#ff7286',m:'#fb2f55',d:'#c21658',D:'#962039',W:'#ffffbf'};
        shape.forEach((row,j)=>Array.from(row).forEach((a,i)=>{if(a!=='.')pixel(i,j,colors[a]);}));
      }),
    };
  }
  function heart(x,y,scale){
    const w=round(13*scale),h=round(12*scale);
    Detail.draw(c,scene.heart,round(x-w/2),round(y-h/2),w,h);
  }
  function lights(t){
    for(const [x,y,p] of scene.sparks){
      const a=sin(t*1.7+p+x)*.5+.5;
      if(a>.966)glint(x,y,'#ffdced');
      else if(a>.5)pixel(x,y,'#fff5c6');
    }
    for(const [x,y,p,size] of scene.lights){
      const v=154-mod(y+t*(4+size),162),u=x+sin((p+t)*.9)*4;
      if(abs(u-scene.w/2)<35)continue;
      halo(u,v,9+size*4,'#ff7822');
      r(u-size-1,v-size-1,3+2*size,4+size*2,'#ff844f');
      r(u-size,v-size,1+2*size,3+size*2,'#ffcf70');
      r(u,v,1,2+size,'#fffad9');r(u-size,v+size+3,1+2*size,1,'#c74359');
    }
    for(let i=0;i<57;i++){
      const x=i*37%scene.w+sin(i+t*2)*5,y=146+i*23%90;
      const a=sin(t*2+i*7);
      if(a>0)r(x,y,1+5*a,1,i%5===0?'#ffd091':'#ed99d38a');
    }
  }
  function fireworks(t){
    const w=scene.w;
    for(let slot=0;slot<3;slot++){
      const moment=(t+.85-slot*1.15)/3.45;
      const i=floor(moment)*3+slot;
      const age=mod(moment,1)*3.45;
      if(age>2.75||i<0)continue;
      const x=round(w*(i%2 ? .735 : .265)+cos(i*3)*.058*w);
      const y=62+round(12*sin(i*7));
      const color=colors[mod(i,colors.length)];
      if(age<.6){
        const v=y+(137-y)*Math.pow(1-age/.6,1.6);
        r(x,v,1,7,color);r(x-1,v,3,3,'#fff5be');
        continue;
      }
      const a=age-.6;
      const heartShape=i%3===1;
      const scale=(1-exp(-3*a))*(heartShape?1.82:1);
      const decay=clip((1.95-a)/.9);
      c.globalAlpha=decay;
      halo(x,y,37,color);
      for(let j=0;j<44;j++){
        const theta=j*full/44+i;
        const u=heartShape?16*Math.pow(sin(theta),3):(j%2?33:23)*cos(theta);
        const v=heartShape?-13*cos(theta)+5*cos(theta*2)+2*cos(theta*3)+cos(theta*4):(j%2?33:23)*sin(theta);
        const endX=x+u*scale,endY=y+v*scale+a*a*5;
        if(j%4===0&&sin(j+t*7)>.46)glint(endX,endY,color);
        else r(endX,endY,j%2?2:1,2,j%3===0?'#fffae6':color);
        pixel(x+u*scale*.84,y+v*scale*.84+a*a*5,color);
      }
      c.globalAlpha=1;
    }
  }
  function actors(t,skin,threeD){
    const w=scene.w,m=floor(w/2);
    const models=threeD&&Stage.ready()?Stage.begin(w):null;
    const scale=w>=500?3:2;
    for(const d of [-1,1]){
      const isHero=d<0;
      const run=clip((t-(isHero ? .2 : .52))/1.95);
      const hop=clip((t-2.85-(isHero ? 0 : .13))/.62);
      const dist=round((min(.37*w,m-22*scale)-20*scale)*(1-run)+scale*(20-8*hop));
      const x=m+d*dist,base=arch(x,w);
      const leap=round(56*hop*(1-hop));
      const meeting=t>3.6;
      const smile=meeting&&mod(t-3.6,5)<1.55;
      const pose=run>0&&run<1?'run':leap>0?(hop<.5?'jump':'fall'):smile?'smile':meeting?'hold':'idle';
      oval(x,base,scale*10,2,'#391836a8');
      if(models){
        const rig=Motion.neutral();
        if(pose==='run'){rig.cycle=t*2;rig.run=1;rig.lean=.56;}
        if(leap>0){rig.air=1;rig.vy=(hop-.5)*480;rig.trail=rig.vy/300;}
        FoxModel.hero(models,x,base-leap,-d,pose,t+(isHero?0:.12),isHero?skin:'maK','normal',rig,scale);
        continue;
      }
      c.save();
      c.translate(x,base-leap);
      c.scale(scale,scale);
      if(isHero)Sprites.hero(c,0,0,1,pose,t,skin);
      else Sprites.maK(c,0,0,-1,pose,t+.12);
      c.restore();
    }
    if(models)models.paint(c,w);
    if(t<3.46)return;
    const age=t-3.46;
    const y=(scale===3?56:77)+sin(t*3)*2;
    const beat=Math.pow(max(0,cos(3.25*t)),6);
    const grow=clip(age*2.8);
    halo(m,y,30,'#ff6488');
    heart(m,y,(2+beat*.3)*grow);
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const a=mod(age-i*.9,2.7)/2.7;
        if(age<i*.9)continue;
        const x=m+d*(scale*27+a*31+sin(t*3+i)*5),v=127-a*80;
        c.globalAlpha=clip((1-a)*3);
        if(i%2===0)heart(x,v,.68+sin(t*2)*.12);
        else glint(x,v);
      }
    }
    c.globalAlpha=1;
    heart(m,177-8*scale,1.15);
  }
  function draw(ctx,width,t,skin='classic',threeD=false){
    c=ctx;
    c.save();
    c.imageSmoothingEnabled=false;
    if(!scene||scene.w!==width)scene=build(width);
    c.drawImage(scene.sky,0,0);
    lights(t);
    fireworks(t);
    c.drawImage(scene.front,0,0);
    actors(t,skin,threeD);
    for(const [x,y,p] of scene.petals){
      const u=mod(x+sin(p+t*1.5)*11+t*(p+2),width),v=mod(y+t*(p+7),222);
      if(abs(u-width/2)<(width>=500?77:51)&&v<178)continue;
      r(u,v,2,1,flowers[4]);r(u+sin(t*3+p),v+1,2,1,flowers[3]);
    }
    c.restore();
  }
  return {draw};
})();
