// Procedural pixel scenery. Build the wide parallax layers and terrain once per stage.
const Art=(()=>{
  'use strict';
  const {sin,cos,round,floor,max,min,abs,sqrt,PI}=Math;
  let seed=1, c;
  function rand(n){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return floor(n*seed/4294967296); }
  function canvas(w,h,fn){
    const old=c,a=document.createElement('canvas'); a.width=w; a.height=h;
    c=a.getContext('2d'); c.imageSmoothingEnabled=false; fn(c); c=old; return a;
  }
  function r(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function oval(x,y,w,h,col){
    for(let d=-h;d<=h;d++){
      const l=round(w*sqrt(1-d*d/((h+0.3)*(h+0.3))));
      r(x-l,y+d,2*l+1,1,col);
    }
  }
  function line(x,y,u,v,col,w=1){
    const n=max(1,abs(x-u),abs(y-v));
    for(let i=0;i<=n;i++) r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col);
  }
  const hd=()=>Detail.enabled;
  // Gradients and lighting are painted once when building the scenery.
  function wash(ctx,x,y,w,h,colors){
    const g=ctx.createLinearGradient(x,y,x,y+h);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    ctx.fillStyle=g;
    ctx.fillRect(x,y,w,h);
  }
  function halo(x,y,radius,color){
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    r(x-radius,y-radius,2*radius,2*radius,g);
  }
  // The far ridges take the color of the horizon. Keep the lower layers
  // quieter and cooler to separate them from the playable silhouettes.
  function haze(img,t,depth){
    if(!hd())return;
    const ctx=img.getContext('2d'),horizon=t.sky[3];
    ctx.save();ctx.globalCompositeOperation='source-atop';
    if(depth<0){
      wash(ctx,0,32,img.width,142,['#fffffa29',t.cloud[1]+'26',t.cloud[0]+'79',horizon+'89']);
    }else{
      const start=[36,52,95][depth];
      wash(ctx,0,start,img.width,229-start,[
        horizon+'21',t.sky[2]+['31','13','08'][depth],
        t.sky[2]+['54','36','24'][depth],horizon+['7e','5a','3d'][depth]
      ]);
    }
    ctx.restore();
  }
  function daylight(index,x,y,radius){
    const night=index===2||index===7,fire=index===8;
    const tint=night?'#9cb9ff':fire?'#ff9131':'#ffed9b';
    halo(x,y,126,tint+'56');
    // A few rays in the upper sky. Clouds and distant mountains cover them.
    if(!night){
      const g=c.createRadialGradient(x,y,10,x,y,121);
      g.addColorStop(0,'#fff8dc38');g.addColorStop(1,'#fff8dc00');
      c.fillStyle=g;
      for(const a of [.37,1.16,1.97,2.49,2.81,3.8,4.21,5.5,6.03]){
        const end=a+.05+.09*abs(sin(a*3));
        c.beginPath();c.moveTo(x,y);
        c.lineTo(x+cos(a)*124,y+sin(a)*124);
        c.lineTo(x+cos(end)*124,y+sin(end)*124);
        c.fill();
      }
    }
    halo(x,y,62,tint+'9a');halo(x,y,33,night?'#bdfcffad':'#fffadaba');
    const disc=c.createLinearGradient(x,y-radius,x,y+radius);
    disc.addColorStop(0,fire?'#fff599':'#ffffff');
    disc.addColorStop(1,night?'#afebff':fire?'#ff9016':'#ffef9d');
    oval(x,y,radius,radius,disc);
    if(night){
      oval(x+6,y-6,radius-3,radius-3,index===7?'#6551a7':'#635eb2');
      sparkle(c,x+8,y-5,3,'#fffbdb');
    }
  }
  function waterline(t,width,x){
    if(!hd())return null;
    return canvas(width,30,ctx=>{
      wash(ctx,0,0,width,30,[t.water[0],t.near[2]]);
      // The sun's reflection breaks into smaller strips across the ripples.
      for(let j=1;j<30;j+=2){
        const w=19+round(8*sin(j*5)+j*.37);
        r(x-w+sin(j)*11,j,2*w,1,t.water[2]+'55');
      }
    });
  }
  const themes=[
    {sky:['#269beb','#57cdf7','#a8efee','#fff4be'],cloud:['#a2e4f2','#daf6ed','#fffee1','#ffffff'],
      far:['#93d9d5','#ade4ce','#81d2da'],mid:['#50b6bd','#6bcbb7','#45a9b3'],
      near:['#278f99','#43b695','#217787'], water:['#32aec1','#71e6de','#a6ffe6'],
      temple:['#574663','#ae5a50','#f38f42','#ffdc7a'], grass:['#245d4a','#389233','#6cc625','#a7ea32','#e6ff72'],
      rock:['#492e49','#743e48','#945245','#b46a47','#d78d52','#edad63']},
    {sky:['#795fc5','#ee8591','#ffbf87','#ffe6a1'],cloud:['#da8896','#f9aa84','#ffe298','#fff4ac'],
      far:['#df8c93','#f5a685','#c78199'],mid:['#af6790','#d77e89','#985887'],
      near:['#6b497d','#a56480','#514075'],water:['#8252a0','#fc8f84','#ffe690'],
      temple:['#47314f','#99465f','#ea6f34','#ffe583'],grass:['#8b4142','#cc4b2a','#fe7c1f','#ffb62d','#ffef71'],
      rock:['#311d40','#582940','#924242','#b65637','#e8793d','#ffa551']},
    {sky:['#171449','#383390','#7063c4','#f197c6'],cloud:['#54469d','#6d60bb','#8789d2','#adb3fa'],
      far:['#7667b3','#8e80ce','#675ba3'],mid:['#474595','#6964bd','#403580'],
      near:['#272c66','#3d5293','#241c55'],water:['#4147aa','#52afc8','#d7fff3'],
      temple:['#271940','#4e3c79','#d16c6e','#fff7a1'],grass:['#12384d','#117974','#1dbb9d','#52edbf','#d9ff98'],
      rock:['#181632','#2a1c45','#433364','#544784','#735bac','#9677c3']},
    // Bamboo Falls
    {sky:['#118da8','#67dfcb','#c5f9cd','#fffd9c'],cloud:['#7fdfcc','#a0efcb','#e4ffc8','#fffbd4'],
      far:['#81d9ac','#a1e8b0','#70ccac'],mid:['#41b898','#5ccd99','#26a597'],
      near:['#178678','#2da97b','#11646c'],water:['#1294aa','#44e3d0','#b8ffe4'],
      temple:['#21334c','#963f3c','#ed7239','#fff189'],grass:['#185548','#1f9850','#51c836','#96e91f','#efff73'],
      leaves:['#103934','#155d42','#22894c','#60b630','#9cdb39','#e8ff71'],
      rock:['#193043','#2c4a46','#396753','#548360','#8dac64','#b1de74']},
    // Stone Watch
    {sky:['#698ab4','#e7b794','#ffdaa2','#ffeabc'],cloud:['#efb593','#ffd5a1','#ffebc3','#fff6de'],
      far:['#d5a090','#f5bf98','#c59188'],mid:['#9e7881','#c88773','#816077'],
      near:['#595775','#807180','#393b56'],water:['#386486','#44b9b9','#befadd'],
      temple:['#342b50','#685e79','#f39650','#fff699'],grass:['#604350','#936047','#c79145','#eeb74c','#fff690'],
      leaves:['#573548','#9e5239','#b07337','#d4a130','#ffd853','#fff6ad'],
      rock:['#241b35','#39334d','#574d68','#796878','#ae9290','#efe6ae']},
    // Dune Temple
    {sky:['#4389cc','#6cd1eb','#ffe4af','#ffca80'],cloud:['#badcd5','#d6f1dc','#fff7ca','#fffbe4'],
      far:['#f6be79','#ffdb83','#eaa26b'],mid:['#de8355','#ffaf61','#bd6753'],
      near:['#be6043','#ff8e47','#aa4b46'],water:['#b75749','#e28355','#ffbd70'],
      temple:['#672747','#a83e4a','#ef7722','#ffec6f'],grass:['#8b4931','#cb7631','#ffb83f','#ffdc5f','#fff3a1'],
      leaves:['#184548','#246960','#24845b','#3eb575','#91db5b','#ebf97b'],
      rock:['#5b2d44','#93413e','#b35d3a','#db7933','#ffa042','#ffc55c']},
    // Frost Lake
    {sky:['#325ab6','#67bfe1','#d0f8ff','#fff0ef'],cloud:['#b7dafa','#d5f5ff','#f2f8ff','#ffffff'],
      far:['#76b3db','#a5d9f0','#6ea4d9'],mid:['#4483c4','#5ea5dc','#4c68b1'],
      near:['#354888','#32699a','#292f66'],water:['#3976b5','#72ddfe','#e1ffff'],
      temple:['#282455','#4c3d83','#c33f71','#ffe4b1'],grass:['#3450aa','#398cd2','#78d5ff','#c9fcfc','#ffffff'],
      leaves:['#162553','#25376f','#10597e','#2893a2','#86def5','#efffff'],
      rock:['#232550','#263b73','#3b5795','#436ab4','#629ce1','#98dfff']},
    // Star Bridge
    {sky:['#101343','#292077','#7841a0','#fa7ec1'],cloud:['#3a3989','#5053ae','#8377c3','#b8a0ec'],
      far:['#8559ac','#a366bf','#60449b'],mid:['#483f89','#6454ac','#363077'],
      near:['#27204e','#413775','#1b1744'],water:['#373087','#5e50ae','#ff9ad5'],
      temple:['#1b113f','#6240a6','#e059b6','#feffad'],grass:['#523380','#8562dc','#43b8eb','#59edff','#e6ffff'],
      leaves:['#251b55','#413884','#5f56c3','#418fd5','#61cde4','#c7fff7'],
      rock:['#140e32','#241545','#39246c','#523389','#8852af','#ad6fee']},
    // Ember Falls
    {sky:['#361537','#ab2e41','#ff782e','#ffd86b'],cloud:['#7d234b','#a93743','#d65e39','#ec7d46'],
      far:['#bc4a3c','#e8613d','#aa3750'],mid:['#7f2650','#b3383c','#581640'],
      near:['#411638','#6d2247','#290e29'],water:['#ef3a13','#ffab16','#ffff92'],
      temple:['#241027','#6c2445','#ed4232','#ffd460'],grass:['#5a233a','#8b3f56','#ba5364','#e39277','#ffebac'],
      leaves:['#3d0e28','#78214a','#ba2e40','#ef3920','#ff7b10','#ffeb58'],
      rock:['#140f28','#221225','#3e193e','#682b4a','#933653','#c95549']},
    // Heart Peak
    {sky:['#653e9c','#e372a3','#ffb098','#ffeec1'],cloud:['#e185a1','#ffaea6','#ffd3af','#ffe4b9'],
      far:['#dd7896','#f49091','#b95a90'],mid:['#994889','#bb679c','#713979'],
      near:['#5c356d','#8c4775','#492858'],water:['#934482','#f578b5','#fff0d5'],
      temple:['#451b47','#972b5a','#f02e55','#ffeaa6'],grass:['#693153','#be4579','#fb80a4','#ffb5c8','#fff7d8'],
      leaves:['#602552','#a82b58','#e8417b','#f87591','#ffa7b7','#ffefea'],
      rock:['#2a153a','#481d48','#683453','#93445a','#be676a','#ff9e99']}
  ];
  function cloud(x,y,width,hue){
    // A wide base with overlapping sunlit lobes.
    const pct=width/100;
    const lumps=[[13,4,10,5],[24,1,10,9],[36,0,13,12],[51,-6,16,18],[65,-1,12,13],[76,3,11,8],[86,6,8,4]];
    const puff=lumps.map(([a,b,w,h])=>[x+a*pct,y+(b-rand(4))*pct,round(w*pct),round(h*pct)]);
    for(let k=0;k<3;k++){
      for(const [a,b,w,h] of puff)oval(a-2*k,b-1*k,w,h,hue[k]);
      r(x+k*5,y+4-k*2,width-k*10,5,hue[k]);
    }
    for(let i=0;i<7;i++){
      const [a,b,w,h]=puff[i]; oval(a-5,b-h+1,w*0.64,1+floor(h/5),hue[3]);
    }
    for(let i=0;i<10;i++)r(x-9+rand(width+8),y+6+rand(8),rand(16)+5,1+rand(2),hue[rand(2)]);
  }
  function temple(x,y,k,pal){
    const [dark,wall,roof,gold]=pal;
    const bar=(left,bottom,w,h,color)=>r(x+left*k,y-(h+bottom)*k,max(1,w*k),max(1,h*k),color);
    bar(-16,0,32,4,dark); bar(-14,4,28,2,roof);
    bar(-9,6,18,13,wall); bar(-6,6,2,11,roof); bar(6,6,2,11,dark);
    bar(-3,5,6,8,dark); bar(-2,13,4,1,dark); bar(-1,14,2,1,dark);
    for(let n=0;n<3;n++){
      const b=16+n*8,a=15-3*n;
      bar(-a,b,a*2,2,dark);
      for(let i=0;i<6;i++){
        const z=round(a*(1-i/7)); bar(-z,b+i+2,z*2,1.3,i===0?gold:roof);
        bar(1,b+i+2,z-1,1.3,wall);
      }
      bar(-a,b+2,1,2,gold); bar(a-1,b+2,1,2,gold);
      bar(-5+n,b+7,10-n*2,2,dark);
    }
    bar(-2,40,4,3,gold); bar(-1,42,2,6,gold);bar(0,48,1,4,gold);
  }
  function hill(x,y,w,pal,vary){
    // Rounded karst ridges in several faceted planes.
    const [base,lit,shade]=pal;
    let drift=0;
    for(let i=-w;i<=w;i++){
      const f=i/w;
      if(i%3===0)drift=min(4,max(-4,drift+rand(5)-2));
      const top=round(y+(211-y)*(1-Math.pow(1-f*f,3.8))+drift);
      const main=f<-.1?lit:f>.38?shade:base;
      r(x+i,top,1,226-top,main);
      if(i%5===0){
        const l=rand(max(1,203-top));
        r(x+i-3,top+6,rand(4)+2,l,rand(3)?base:shade);
      }
      if(vary&&i%6===0){
        oval(x+i,top+2,4+rand(4),3+rand(5),main);
        oval(x+i-2,top-1,4+rand(3),2+rand(3),lit);
      }
    }
  }
  function ridge(width,t,depth,offset){
    const colors=[t.far,t.mid,t.near][depth];
    return canvas(width,240,()=>{
      seed=76+depth*313;
      const step=[59,91,102][depth];
      for(let x=-24;x<width+75;x+=step+rand(35)){
        const y=[95+rand(40),120+rand(49),158+rand(40)][depth];
        hill(x,y,step+rand(40),colors,depth>0);
        if(depth===0&&rand(2)) temple(x,y+2,.45,[colors[0],colors[0],colors[0],colors[0]]);
      }
      if(depth===1){
        const at=round(offset);
        for(let x=at;x<width+80;x+=359){
          hill(x,127,90,colors,true);
          temple(x+22,139,.65,[colors[2],colors[2],colors[0],colors[1]]);
          temple(x-4,130,1.25,[colors[2],colors[2],colors[0],colors[1]]);
        }
      }
      if(depth===2){
        for(let x=round(offset);x<width+80;x+=401){
          hill(x,136,77,colors,true);
          temple(x-10,140,.93,t.temple);
          for(let i=0;i<16;i++) oval(x-30+rand(51),139+rand(7),3+rand(7),3+rand(4),colors[rand(3)]);
        }
        for(let i=0;i<width;i+=8)oval(i,203+rand(7),8+rand(7),4+rand(9),colors[2]);
      }
    });
  }
  function balloon(size,pal){
    return canvas(size*2+1,size*3+3,()=>{
      const x=size,y=size;
      for(let i=0;i<size*1.9;i++){
        const v=(i/size-0.82)/.86;
        const w=round(sqrt(max(0,1-v*v))*size*(i>size?(1-(i-size)/size*.45):.98));
        if(w===0)break;
        for(let d=-w;d<=w;d++){
          const f=d/w, white=abs(f)>.25&&abs(f)<.69;
          r(x+d,i,1,1,pal[(white?3:0)+(f>.42||i>size*1.32?0:f<-.24&&i<size?2:1)]);
        }
      }
      for(const d of [-1,1])line(x+round(d*size*.52),round(size*1.43),x+round(d*size*.17),round(size*2.02),pal[0]);
      const b=round(size*.28);
      r(x-b,y+size,b*2+1,b+2,'#713542');
      r(x-b,y+size,b*2+1,2,'#ffca5e');
      r(x-b+1,y+size+2,b,1,'#e47938');
    });
  }
  // The backdrops below use only integer raster shapes. Static silhouettes are
  // painted into scrolling strips, keeping the per-frame work independent of detail.
  function bamboo(x,y,h,p){
    for(let i=0;i<3;i++){
      const u=x+i*9-9,v=y-h+rand(31),dir=i===0?-1:1;
      for(let a=v;a<y;a+=13){
        const d=min(13,y-a);
        r(u-2,a,5,d,p[0]);r(u-1,a,3,d,p[2]);r(u-1,a,1,d,p[4]);
        r(u-3,a,7,2,p[1]);r(u-2,a,4,1,p[4]);
        if(a>v&&rand(3)!==0)continue;
        const s=rand(2)?dir:-dir;
        line(u,a+3,u+s*12,a-5,p[1]);
        for(let j=0;j<3;j++){
          const tx=u+s*(5+j*3),ty=a+1-j*3;
          for(let z=0;z<11;z++){
            r(tx+s*z,ty+round(z*(j-1)*.6),1,z<3||z>8?1:3,p[1+j]);
            if(z<7)r(tx+s*z,ty+round(z*(j-1)*.6),1,1,p[4]);
          }
        }
      }
    }
  }
  function pine(x,y,h,p){
    r(x-2,y-h+9,5,h-9,p[0]);
    for(let n=2;n>=0;n--){
      const tip=y-h+round(n*h*.218),rows=round(h*.44);
      for(let j=0;j<rows;j++){
        const k=floor(j*(.38+n*.09)+sin(j*.64));
        r(x-k,tip+j,2*k+1,1,p[0]);r(x-k,tip+j,k,1,p[2]);
        if(j<rows*.58){
          r(x-k,tip+j,2*k+1,1,p[4]);r(x-k,tip+j,k+1,1,p[5]);
        }else if(j<rows*.78){
          const d=round((j/rows-.56)*14);
          r(x-k,tip+j,d+1,1,p[4]);r(x+k-d,tip+j,d+1,1,p[4]);
          if(j<rows*.7)r(x-1,tip+j,3,1,p[5]);
        }
      }
    }
  }
  function peak(x,y,w,p,mode){
    const snow=mode===6,volcano=mode===8;
    const cap=volcano?11:1;
    const length=214-y;
    const lodes=[-1,-.64,-.15,.21,.56,.85];
    for(let i=0;i<length;i++){
      const l=round(cap+w*i/length);
      const seam=round(i*.21+sin(i*.23)*3);
      const left=x-l+round(2*sin(i*.42)),right=x+l+round(3*cos(i*.17));
      r(left,y+i,right-left+1,1,p[2]);r(left,y+i,seam+x-left,1,p[1]);
      r(x+seam,y+i,round(l*.31),1,p[0]);
      if(snow&&i<length*.34){
        const edge=round(sin(i*.27)*2);
        r(left,y+i,right-left+1,1,'#a3cff1');r(left,y+i,x+edge-left,1,'#ecfdff');
      }
      if(snow&&i>=length*.34&&i<length*.52){
        for(let j=1;j<lodes.length;j++){
          const d=round(length*.53-i-abs(j-3)*4);
          if(d>0)r(x+lodes[j]*l,y+i,Math.ceil(d*.43),1,j<3?'#ecfdff':'#a3cff1');
        }
      }
      if(volcano){
        for(const f of [-.67,-.11,.46]){
          const a=x+round(f*l+sin(i*.27+f)*2);
          r(a-1,y+i,4,1,'#ef391e');r(a,y+i,1,1,'#ff9f15');
        }
      }
    }
    if(volcano){
      for(let i=0;i<11;i++)oval(x+rand(16)-8,y-i*4,5+rand(12),4+rand(7),'#6c214766');
      if(hd())halo(x,y-1,35,'#ff7b206e');
      r(x-11,y,24,3,'#ff9733');r(x-10,y,21,1,'#fff890');
    }
  }
  function pyramid(x,y,w,p){
    for(let i=0;i<=w;i++){
      r(x-i*1.32,y+i,i*2.64+1,1,p[2]);
      r(x-i*1.32,y+i,i*1.6,1,i%6===0?p[0]:p[1]);
      if(i<8)r(x-i*1.32,y+i,i*1.6,1,'#ffeeb3');
      if(i>9&&i%4===3){
        r(x-i*.57,y+i,5,1,p[0]);r(x-i*.87,y+i,3,1,p[0]);
      }
    }
  }
  function column(x,y,h,p,head=false){
    const w=head?18:7;
    r(x-w,y-h,w*2+1,h,p[2]);r(x-w+1,y-h,w+3,h,p[0]);
    r(x-w+2,y-h,3,h,p[1]);r(x-w+6,y-h,2,h,p[1]);
    for(let i=9;i<h;i+=12)r(x-w,y-h+i,2*w+1,1,p[2]);
    r(x-w-3,y-h-1,w*2+7,6,p[2]);r(x-w-3,y-h-1,w*2+7,2,p[1]);
    if(head){
      const v=y-h+9;
      r(x-14,v,29,27,p[2]);r(x-13,v,25,25,p[0]);
      r(x-11,v+3,22,7,p[2]);r(x-10,v+6,6,2,'#6bf2d5');r(x+4,v+6,6,2,'#6bf2d5');
      r(x-3,v+3,7,12,p[1]);r(x-2,v+5,4,10,p[0]);
      r(x-8,v+17,17,3,p[2]);
      for(let j=0;j<6;j++)r(x-8+3*j,v+18,2,2,p[1]);
      for(let j=0;j<4;j++)oval(x+rand(29)-14,v-10-rand(4),6,3,'#777251');
    }
  }
  function castle(x,y,p,light){
    const [wall,bright,shadow]=p;
    r(x-33,y-27,66,30,shadow);r(x-32,y-25,64,27,wall);
    for(let z=-32;z<33;z+=7)r(x+z,y-30,4,5,bright);
    for(const [dx,height,w] of [[-28,37,6],[28,37,6],[-13,46,6],[13,48,6],[0,61,9]]){
      const u=x+dx,top=y-height;
      r(u-w,top,w*2+1,height,shadow);r(u-w+1,top,w+3,height,wall);r(u-w+1,top,2,height,bright);
      r(u-w-2,top,w*2+5,4,shadow);r(u-w-2,top,w*2+5,1,light);
      for(let j=0;j<w*2;j++){
        const z=round((w*2-j)*.65);
        r(u-z,top-1-j,2*z+1,1,shadow);r(u-z,top-1-j,z,1,bright);
      }
      r(u,top-w*2-9,1,10,light);
      for(let j=0;j<5;j++)r(u+1,top-2*w-9+j,8-abs(j-2)*2,1,light);
      for(let j=7;j<height-5;j+=13){
        r(u-1,top+j,3,6,shadow);r(u,top+j,1,4,light);
        if(hd())halo(u,top+j+2,6,light+'52');
      }
    }
    oval(x,y-11,5,5,shadow);r(x-5,y-11,11,13,shadow);
  }
  function viaduct(width,y,h,p){
    for(let x=0;x<width;x+=64){
      for(let i=0;i<64;i++){
        const d=round(30-sqrt(max(0,900-(i-32)*(i-32))));
        const fill=i<4||i>=60?h:8+d;
        r(x+i,y,1,fill,p[2]);r(x+i,y+2,1,fill-4,p[0]);
        if(fill<h)r(x+i,y+fill-3,1,1,p[1]);
      }
      r(x,y,64,2,p[1]);r(x-3,y-6,6,6,p[2]);
      r(x-2,y-12,4,6,'#ffa471');r(x-1,y-11,2,4,'#fffad2');r(x-3,y-13,6,1,p[1]);
    }
  }
  function layer(index,width,depth,t){
    const p=[t.far,t.mid,t.near][depth];
    return canvas(width,240,()=>{
      seed=827+index*517+depth*361;
      if(index===5){
        if(depth===1){
          for(let x=20;x<width+100;x+=282){
            pyramid(x+78,103,66,t.far);pyramid(x,80,91,p);
            column(x+155,187,81,p);pyramid(x+189,114,58,p);
          }
        }
        const y=[110,142,165][depth];
        for(let x=0;x<width;x++){
          const limit=round(y+sin(x*.027+2*depth)*11+sin(x*.044+depth)*5);
          r(x,limit,1,217-limit,p[0]);
          r(x,limit,1,3+3*sin(.052*x),p[1]);r(x,limit+16,1,2,p[2]);
        }
        return;
      }
      if(depth===0&&(index===6||index===8)){
        for(let x=10;x<width+150;x+=80+rand(75))peak(x,61+rand(46),100+rand(51),p,index===6?6:0);
        return;
      }
      for(let x=-24;x<width+80;x+=67+rand(57)){
        const y=[96,133,168][depth]+rand(32);
        hill(x,y,91+rand(28),p,depth!==0);
      }
      if(depth===0)return;
      if(index===3){
        if(depth===1)for(let x=68;x<width+90;x+=221)hill(x,86+rand(20),103,p,true);
        else for(let x=0;x<width+20;x+=62+rand(35)){
          bamboo(x,210,58+rand(57),[p[2],p[0],p[0],p[0],p[1]]);
        }
      }else if(index===4){
        if(depth===1){
          for(let x=32;x<width+80;x+=205){
            column(x,176,85,p);column(x+51,176,85,p);column(x+83,176,60,p);
            r(x-12,77,76,13,p[2]);r(x-13,76,78,4,p[1]);r(x-10,81,72,5,p[0]);
            for(let j=0;j<8;j++)r(x-7+j*9,72+rand(4),8,4,p[0]);
          }
        }else for(let x=14;x<width+80;x+=251){
          column(x,190,74,p,true);column(x+42,190,40,p);
          hill(x+6,173,89,p,true);
        }
      }else if(index===6){
        if(depth===1)for(let x=10;x<width+140;x+=192)peak(x,117+rand(12),125,p,6);
        else for(let x=0;x<width+30;x+=13+rand(18)){
          pine(x,206,37+rand(49),[p[2],p[2],p[0],p[0],p[1],'#93ceea']);
        }
      }else if(index===7){
        if(depth===1){
          for(let x=100;x<width+50;x+=321)castle(x,147,p,'#fba99d');
          viaduct(width,139,66,p);
        }else for(let x=40;x<width+20;x+=152){
          column(x,200,56+rand(24),p);
          hill(x,174,74,p,true);
        }
      }else if(index===8){
        if(depth===1)for(let x=98;x<width+80;x+=249)peak(x,88+rand(20),153,p,8);
        else for(let x=20;x<width+80;x+=55+rand(22))peak(x,136+rand(46),49,p,0);
      }else if(index===9){
        if(depth===1)for(let x=91;x<width+80;x+=277){
          castle(x,146,p,'#ffdd98');hill(x,144,90,p,true);
        }
        else for(let x=-8;x<width+50;x+=89){
          r(x,130,3,61,p[2]);
          for(let i=0;i<89;i++){
            const h=137+round(sin(PI*i/89)*17);
            r(x+i,h,1,1,p[2]);
            if(i%9===5)r(x+i-1,h+1,3,3,'#ffd38d');
          }
          oval(x,127,6,8,'#ff975a');r(x-3,120,6,15,'#ffde94');
          if(hd())halo(x,127,25,'#ffb33177');
          r(x-4,118,9,2,p[2]);r(x-4,134,9,2,p[2]);
          bush(x-5,190,46,17,[p[2],p[0],p[0],p[1],p[1],'#d7628c']);
        }
      }
    });
  }
  function campaignScene(index,width){
    const t=themes[index],night=index===7,ice=index===6,fire=index===8;
    const sky=canvas(width,240,ctx=>{
      seed=917;
      const grad=ctx.createLinearGradient(0,0,0,166);
      t.sky.forEach((v,i)=>grad.addColorStop(i/3,v));
      r(0,0,width,240,grad);
      const x=round(width*.72),y=69;
      if(night||ice){
        for(let i=0;i<width;i++){
          const top=round(34+sin(i*.015)*11+sin(i*.051)*3);
          const h=round(30+sin(i*.063)*12);
          for(let j=0;j<4;j++)r(i,top+j*6,1,h,night?'#75bfff10':'#32ffd617');
        }
      }
      if(night||index===9){
        for(let i=0;i<140;i++){
          const a=rand(width),b=rand(109);
          r(a,b,1,1,'#ffefcb');
          if(i%11===0){r(a-1,b,3,1,'#fffcac'); r(a,b-1,1,3,'#b8dfff');}
        }
      }
      if(hd())daylight(index,x,y,18);
      else{
        for(let i=5;i>0;i--)oval(x,y,18+i*5,18+i*5,'#fffec220');
        oval(x,y,18,18,night?'#fffce3':fire?'#ffb62c':'#fffddb');
        if(night){
          oval(x+6,y-6,15,15,'#65429e');
          r(x+3,y-2,9,1,'#fff5c7');r(x+7,y-6,1,9,'#fff5c7');
        }
      }
      for(let i=0;i<44;i++)r(rand(width),42+rand(83),rand(21)+2,1,'#fffbd92b');
    });
    const clouds=canvas(width+390,240,()=>{
      seed=123;
      for(let x=-55;x<width+425;x+=151+rand(84)){
        if(index===5){
          for(let i=0;i<7;i++)r(x+rand(36),65+rand(12),24+rand(56),1,'#ffffd994');
        }else cloud(x,(night?112:85)+rand(24),79+rand(47),t.cloud);
      }
    });
    const far=layer(index,width+301,0,t),mid=layer(index,width+562,1,t),near=layer(index,width+1015,2,t);
    haze(clouds,t,-1);haze(far,t,0);haze(mid,t,1);haze(near,t,2);
    const surface=waterline(t,width,round(width*.72));
    return (ctx,cam,time)=>{
      c=ctx;
      c.drawImage(sky,0,0);c.drawImage(clouds,-round(cam*.11+8+sin(time*.17)*8),0);
      c.drawImage(far,-round(cam*.09),0);c.drawImage(mid,-round(cam*.17),0);
      if(index===3||fire){
        const spacing=fire?249:221;
        for(let x=(fire?91:59)-round(cam*.17);x<width+20;x+=spacing){
          if(x<-50)continue;
          // Waterfall over the green cliffs, or a narrow flow of hot lava.
          const y=fire?126:114;
          const span=fire?13:33;
          r(x-6,y-3,span+13,4,t.mid[2]);
          r(x-4,y-2,span+8,92,t.mid[2]);
          r(x,y,span,92,t.water[1]);r(x+7,y,span/2,92,t.water[0]);
          r(x+2,y,2,92,t.water[2]);r(x+span-1,y,2,92,t.water[2]);r(x,y,span,2,t.water[2]);
          for(let i=0;i<17;i++)r(x+(i*7)%span,y+((i*67+floor(time*53))%89),1,3+i%8,t.water[2]);
          for(let i=0;i<4;i++){
            const left=x-5+i*(span+9)/3;
            oval(round(left),y-2,5,2,i===0||i===3?t.mid[0]:t.water[1]);
          }
        }
      }
      c.drawImage(near,-round(cam*.31),0);
      if(surface)c.drawImage(surface,0,210);
      else r(0,210,width,30,t.water[0]);
      r(0,210,width,2,t.water[2]);
      for(let i=0;i<67;i++){
        const x=((i*127-round(cam*.46)+floor(time*6)+2100)%(width+26))-20;
        r(x,211+i*19%29,i*7%19+2,i%4===3?2:1,t.water[1+(i%5===0?1:0)]);
      }
      if(night){
        for(let i=0;i<4;i++){
          const x=(i*173+round(time*68)-round(cam*.09))%(width+175);
          const y=round(21+((x-37*i)%141)*.29);
          if(x<0||x>width||y<10||y>58)continue;
          for(let j=0;j<14;j++)r(x-j,y-round(j*.38),1,1,'#ffceb9');
          sparkle(c,x,y,2,'#ffffdc');
        }
      }
      const hue=[null,null,null,'#e6ff83','#ffdb9b','#fff1af','#ffffff','#ffe599','#ffb635','#ffd9de'][index];
      const n=ice||fire?52:21;
      for(let i=0;i<n;i++){
        const v=round(time*(fire?-29:ice?12:8)*(1+i%4*.27));
        const x=(i*73+round(sin(time+i)*7+time*5-cam*.36)+2800)%(width+8)-4;
        const y=((i*37+v)%214+214)%214;
        if(index===9||index===3){
          r(x,y,3,1,hue);r(x+round(sin(i+time)),y+1,2,1,index===9?'#ff95b8':'#83cf69');
        }else r(x,y,1+i%2,fire?2:1+i%2,hue);
      }
    };
  }
  function scene(index,width,menu){
    if(index>2)return campaignScene(index,width);
    const t=themes[index],sky=canvas(width,240,ctx=>{
      seed=31;
      let grad=ctx.createLinearGradient(0,0,0,171);
      t.sky.forEach((v,i)=>grad.addColorStop(i/3,v));
      r(0,0,width,240,grad);
      if(index===2)for(let i=0;i<125;i++){
        let x=rand(width),y=rand(139);
        r(x,y,1,1,'#fffade');
        if(i%9===0){r(x-1,y,3,1,'#b1dbff');r(x,y-1,1,3,'#b1dbff');}
      }
      const sx=round(width*(menu ? .77 : .70)),sy=menu?66:69;
      if(hd())daylight(index,sx,sy,17);
      else{
        for(let i=5;i>0;i--)oval(sx,sy,17+i*6,17+i*6,'#fff6c41c');
        oval(sx,sy,17,17,index===2?'#d6faff':'#ffffd5');
        if(index===2){oval(sx+7,sy-6,14,14,'#7168be');}
      }
      for(let i=0;i<40;i++)r(rand(width),42+rand(88),rand(18)+3,1,'#fffbd92b');
    });
    const clouds=canvas(width+700,240,()=>{
      seed=123;
      cloud(-26,76,108,t.cloud);
      cloud(round(width*.29),92,89,t.cloud);
      cloud(width-93,81,128,t.cloud);
      for(let i=width+67;i<width+680;i+=100+rand(57))cloud(i,57+rand(56),70+rand(68),t.cloud);
      for(let x=-22;x<width+740;x+=97+rand(49))cloud(x,125+rand(22),110+rand(50),t.cloud);
    });
    const far=ridge(width+260,t,0,0);
    const mid=ridge(width+530,t,1,width*.28);
    const near=ridge(width+970,t,2,width*.83);
    haze(clouds,t,-1);haze(far,t,0);haze(mid,t,1);haze(near,t,2);
    const surface=waterline(t,width,round(width*.7));
    const hot=balloon(13,['#a73b4d','#e95040','#ff8961','#efa758','#ffdc7c','#fff2ad']);
    const small=balloon(7,['#8f5167','#cc5250','#ff8a47','#d9964d','#ffd26d','#fff5bd']);
    const waterX=round(width*.83)+17;
    return function draw(ctx,cam,time){
      c=ctx;
      const scroll=(factor)=>round(cam*factor);
      c.drawImage(sky,0,0);
      c.drawImage(clouds,-scroll(.117)-round(9+sin(time*.12)*9),0);
      c.drawImage(far,-scroll(.075),0);
      c.drawImage(mid,-scroll(.155),0);
      const balloonX=(pos,speed)=>round(((pos-cam*speed+width*3+770)%(width+250))-20);
      Detail.draw(c,hot,balloonX(width*.17,.196),round(36+sin(time*.7)*4));
      Detail.draw(c,small,balloonX(width*.87,.16),round(52+sin(time*.73+2)*3));
      for(let i=0;i<5;i++){
        const x=round(((.58*width+width*3+620-time*7-cam*.1+i*11)%(width+176)+width+176)%(width+176))-95;
        let y=round(53+sin(time+i)*2+abs(3-i)*4);
        const dy=sin(time*5+i)>0?1:-1;
        r(x,y,2,1,t.mid[2]);r(x-2,y+dy,2,1,t.mid[2]);r(x+2,y+dy,2,1,t.mid[2]);
      }
      c.drawImage(near,-scroll(.305),0);
      for(let x=waterX-scroll(.305);x<width+10;x+=401){
        if(x<-35)continue;
        r(x,155,14,62,t.water[1]);r(x+4,155,7,62,t.water[0]);
        r(x-1,154,15,3,t.water[2]); r(x+13,157,2,53,t.water[2]);
        for(let i=0;i<8;i++)r(x+i*2,156+((i*67+floor(time*55))%51),1,5+i%4,t.water[2]);
        for(let i=0;i<6;i++)oval(x+i*4-3,209+round(sin(time*4+i)*2),5,3,t.water[2]);
      }
      if(surface)c.drawImage(surface,0,210);
      else r(0,210,width,30,t.water[0]);
      r(0,210,width,2,t.water[1]);
      for(let i=0;i<93;i++){
        const x=((i*119-scroll(.45)+floor(time*6)+2000)%(width+26))-20;
        r(x,211+i*19%29,i*7%19+2,i%4===3?2:1,t.water[1+(i%5===0?1:0)]);
      }
    };
  }

  const green=['#124541','#146145','#25883e','#59b839','#95d832','#d4f360'];
  const yellow=['#532a4d','#a43d42','#cb5e31','#f48523','#ffb32e','#ffe66a'];
  const blue=['#161d44','#163858','#156576','#228f82','#41c5a3','#a2ffcc'];
  function bush(x,y,w,h,p){
    const lumps=[];
    for(let i=0;i<14;i++){
      const dx=rand(w*2)-w;
      lumps.push([x+dx,y-round((1-abs(dx/w)*.8)*h*(.45+rand(55)/100)),5+rand(7)]);
    }
    oval(x,y-round(h*.35),w+3,round(h*.62),p[1]);
    for(const [a,b,s] of lumps)oval(a,b,s+1,s+1,p[0]);
    for(const [a,b,s] of lumps){
      oval(a,b,s,s,p[1]);
      oval(a-1,b-2,s-1,s-2,p[2]);
      oval(a-2,b-s*.48,s-2,round(s*.47),p[3]);
      oval(a-3,b-s*.73,round(s*.52),1,p[4]);
      r(a-3,b-s+1,2,1,p[5]);r(a+3,b-1,2,2,p[3]);
    }
    for(let i=0;i<w;i++)r(x-w+rand(w*2),y-rand(h),2,1,p[1+rand(3)]);
  }
  function tree(x,y,k,leaves,rock){
    const [a,b,d,e,f]=rock;
    const h=round(70*k);
    for(let l=0;l<h;l++){
      const drift=round(sin(l*.072)*k*3),z=x+drift,w=round((9+max(0,9-l/1.5)-l/h*5)*k);
      r(z-w,y-l,w*2,1,a);r(z-w+2,y-l,w*1.42,1,b);r(z-w+3,y-l,w*.62,1,e);
      if(l%7<5)r(z-w+5,y-l,1,1,d);
    }
    for(let dir of [-1,1]){
      line(x-3,y-round(h*.39),x+dir*round(26*k),y-h+7,a,8);
      line(x,y-round(h*.42),x+dir*round(26*k),y-h+7,d,4);
    }
    bush(x,y-round(h*.76),round(35*k),round(18*k),leaves);
    bush(x+round(9*k),y-h,round(29*k),round(19*k),leaves);
    bush(x-round(9*k),y-h-9,round(20*k),round(15*k),leaves);
    for(let i=0;i<28*k;i++){
      const u=x+rand(round(70*k))-round(35*k),v=y-h+rand(21)-13;
      r(u,v,3,2,leaves[4]); r(u+3,v-1,1,2,leaves[3]);
    }
    bush(x-3,y,round(19*k),11,leaves);
  }
  function flower(x,y,p){
    const h=rand(7)+6,top=y-h;
    r(x,y-h,1,h,'#256045');r(x-3,y-5,3,2,'#2d9b39');r(x+1,y-4,3,2,'#5fbe27');
    const color=['#ff5364','#fffde0','#ffb310','#ff78ab'][p%4];
    oval(x,top+1,3,3,'#984654');r(x-1,top-3,3,7,color);r(x-3,top-1,7,3,color);
    r(x-2,top-2,2,2,'#fff5b8');r(x-1,top,3,2,p%4===2?'#b03522':'#ff9f15');
  }
  function sign(x,y){
    r(x-3,y-25,7,26,'#522e3d');r(x-1,y-23,3,23,'#c57442');
    for(let i=0;i<3;i++){
      const col=['#4f2b3a','#f7bb61','#b66136'][i];
      r(x-14+i,y-30+i,24-i*2,16-2*i,col);
      for(let j=-7+i;j<=7-i;j++)r(x+8-i,y-22+j,9-abs(j),1,col);
    }
    r(x-11,y-27,17,2,'#e3943e'); r(x-11,y-17,16,1,'#8d4034');
    r(x-7,y-24,13,4,'#fff6bf');
    for(let i=-5;i<=5;i++)r(x+2,y-22+i,7-abs(i),1,'#fff6bf');
    if(hd()){
      r(x-11,y-27,16,1,'#ffdd88');r(x-11,y-18,14,1,'#75393f');
      for(const sy of [-25,-21]){
        r(x-11,y+sy,2,3,'#772f36');r(x-11,y+sy,2,1,'#ffd17c');
      }
    }
  }
  function turf(x,y,w,solid,t){
    const stone=t.rock,p=t.grass,h=solid?244-y:19,lit=hd();
    r(x+3,y,w-6,h,stone[0]); r(x+1,y+3,w-2,h-6,stone[0]);
    r(x+2,y+3,w-4,h-6,stone[1]);
    for(let j=5;j<h-3;j+=11) for(let i=1+((j%2)*-8);i<w-2;){
      const block=12+rand(16);
      const left=max(x+2,x+i),right=min(x+w-2,x+i+block-1),bw=right-left;
      if(bw>2){
        const sy=y+j;
        r(left+2,sy,bw-3,10,stone[0]);r(left,sy+1,bw,8,stone[0]);
        r(left+1,sy+1,bw-2,7,stone[2+rand(2)]);
        r(left+2,sy,bw-4,2,stone[3+rand(2)]);
        r(left+2,sy+5,bw-4,3,stone[2]);
        if(bw>9) {
          r(left+1,sy+5,rand(4)+1,2,stone[1]); r(left+bw-6,sy+3,rand(3)+1,2,stone[4]);
          if(rand(3)===1)r(left+rand(bw-5),sy+rand(4)+2,3,1,stone[1]);
          if(lit){
            r(left+1,sy+2,1,4,stone[4]+'ad');
            r(left+2,sy,min(8,bw-4),1,stone[5]+'bd');
            r(right-2,sy+2,1,6,stone[0]+'99');
            r(left+2,sy+7,bw-4,1,stone[0]+'70');
          }
        }
      }
      i+=block;
    }
    if(lit){
      // Recess the masonry below the grass and leave a bright, readable lip.
      wash(c,x+2,y+6,w-4,h-8,[stone[0]+'a6',stone[0]+'18',stone[0]+'57',stone[0]+'9e']);
      r(x+2,y+7,1,h-10,stone[4]+'b0');
      r(x+w-4,y+7,2,h-10,stone[0]+'a0');
      if(solid)wash(c,x+3,y+6,w-6,11,['#100c3880','#100c3800']);
      else r(x+3,y+h-2,w-6,1,stone[0]);
    }
    if(!solid){
      for(let j=0;j<4;j++){
        const u=x+rand(w-10)+4,depth=5+rand(11);
        r(u,y+13,1,depth,p[0]);r(u+1,y+9,1,depth,p[1]);
        for(let k=0;k<depth;k+=4) r(u+rand(4)-2,y+12+k,3,2,p[rand(3)]);
      }
    }
    r(x,y+2,w,6,p[0]);r(x+1,y,w-2,7,p[1]);
    for(let i=1;i<w-3;){
      const v=min(w-i-1,4+rand(8)),h=5+rand(6);
      r(x+i,y+3,v,h,p[0]);r(x+i+1,y+3,v-2,h-1,p[1]);
      r(x+i,y+1,v,h-2,p[2]);r(x+i+1,y+1,v-1,rand(4)+2,p[3]);
      if(lit){
        r(x+i+1,y+h+2,v-1,1,'#11183164');
        if(v>5)r(x+i+1,y+3,1,h-3,p[4]+'64');
      }
      i+=v;
    }
    r(x+2,y,w-4,2,p[4]);r(x+1,y+2,w-3,1,p[3]);
    for(let i=3;i<w-5;i+=rand(7)+3){
      r(x+i,y+rand(4),2,1,p[3+rand(2)]);
      if(rand(3)===1){r(x+i,y-2,2,3,p[3]);r(x+i-1,y-3,1,2,p[4]);r(x+i+3,y-1,2,1,p[2]);}
    }
    if(lit){
      r(x+2,y,w-4,1,'#ffffe187');
      r(x+1,y+1,1,5,p[4]);r(x+w-2,y+1,1,5,p[1]);
      r(x+3,y+1,5,1,'#fffde6');
    }
  }
  function gate(x,y,t){
    const [dark,red,light,gold]=t.temple;
    for(let i of [-22,16]){
      r(x+i-2,y-53,10,54,'#341f36');r(x+i,y-51,7,52,red);r(x+i,y-50,2,50,light);
      r(x+i-2,y-10,11,10,dark); r(x+i-1,y-11,9,3,gold);
    }
    r(x-28,y-45,56,5,dark);r(x-27,y-45,54,2,gold);
    r(x-30,y-60,60,10,dark);r(x-27,y-57,54,3,red);
    for(let d=-32;d<33;d++){
      const u=y-57-round(d*d/256);
      r(x+d,u-5,1,7,dark);r(x+d,u-4,1,3,light);r(x+d,u-5,1,1,gold);
    }
    r(x-7,y-58,15,14,dark);r(x-6,y-57,13,12,gold);r(x-5,y-56,11,10,red);
    for(let d=-4;d<=4;d++)r(x+abs(d)-4,y-51+d,9-2*abs(d),1,gold);
    for(let i of [-28,28]){
      r(x+i,y-53,1,15,dark);r(x+i-3,y-44,7,9,dark);
      oval(x+i,y-39,4,5,'#e03829');r(x+i-1,y-43,3,9,'#ff9a24');
      r(x+i,y-33,1,4,gold);
      if(hd()){
        halo(x+i,y-39,18,'#ffb92979');
        r(x+i,y-41,1,5,'#fff39d');r(x+i-2,y-34,5,1,dark);
      }
    }
  }
  function crystal(x,y,h,p){
    const w=max(2,round(h*.27));
    for(let j=0;j<h;j++){
      const z=min(w,round(j*.69));
      r(x-z,y-h+j,z*2+1,1,p[0]);r(x-z+1,y-h+j,z,1,p[3]);
      r(x,y-h+j,z,1,p[1]);
      if(j<h*.62)r(x,y-h+j,1,1,p[4]);
    }
    if(hd()&&h>16){
      r(x+1,y-h+6,1,h-8,p[2]);
      line(x-w+2,y-h+8,x-1,y-h+3,'#ffffffaa');
      r(x,y-h+1,1,2,'#fff8d4');
    }
  }
  function decoration(index,x,y,t,tall){
    const p=t.leaves,big=tall||rand(3)===0;
    if(index===3&&big)bamboo(x,y,65+rand(24),p);
    else if(index===4&&big)column(x,y,28+rand(25),[t.rock[3],t.rock[4],t.rock[1]]);
    else if(index===5){
      const h=big?47:19;
      r(x-4,y-h,9,h,p[0]);r(x-3,y-h+1,6,h-1,p[2]);r(x-2,y-h+2,2,h-2,p[4]);
      for(const s of [-1,1]){
        const v=y-h+round(h*(s<0?.44:.67));
        r(x+min(0,s*12),v,13,6,p[0]);r(x+s*12-3,v-7,7,12,p[0]);
        r(x+s*12-2,v-6,5,10,p[2]);r(x+s*12-1,v-5,2,8,p[4]);r(x+min(0,s*12),v+1,12,3,p[2]);
      }
      if(!big)flower(x+1,y-h+7,3);
    }else if(index===6&&big)pine(x,y,67+rand(20),p);
    else if(index===6||index===7||index===8){
      for(let i=-1;i<=1;i++)crystal(x+i*8,y,(big?46:19)-abs(i)*10+rand(7),p);
    }else if(index===9&&big)tree(x,y,tall?1.02:.72,p,t.rock);
    else bush(x,y,12+rand(12),8+rand(9),p);
  }

  // The travel rail is baked into terrain, the brass lift moves with its hitbox.
  const lifts=new Map();
  function moving(ctx,f,cam,index){
    const key=index+':'+f.w;
    let img=lifts.get(key);
    if(!img){
      img=canvas(f.w,21,()=>{
        const w=f.w,p=themes[index].grass;
        r(1,1,w-2,15,'#271d3e');r(3,4,w-6,14,'#271d3e');
        r(1,1,w-2,4,'#ffba26');r(2,1,w-4,2,'#fffa9b');
        r(4,6,w-8,9,p[0]);r(5,7,w-10,7,p[1]);
        for(let i=-3;i<=3;i++)for(const d of [-1,1]){
          r(w/2+(11-abs(i))*d-1,10+i,3,1,'#fffede');
        }
        for(const x of [5,w-6]){
          oval(x,10,5,5,'#49283c');oval(x,10,4,4,'#ffb62c');r(x-2,9,5,2,'#83443c');
        }
      });
      lifts.set(key,img);
    }
    Detail.draw(ctx,img,Detail.snap(f.x-cam),Detail.snap(f.y));
  }
  function terrain(level,width,menu){
    const index=level.theme===undefined?level.index:level.theme,t=themes[index],leaves=t.leaves||[green,yellow,blue][index];
    const left=round(width*.305),right=round(width*.72);
    return canvas(menu?width:level.goal+width,240,()=>{
      seed=56+index;
      if(menu){
        tree(8,174,1.42,leaves,t.rock);
        bush(34,172,38,22,leaves); bush(left-31,174,25,14,leaves);
        tree(width-8,190,.94,leaves,t.rock);
        bush(right+58,189,51,19,leaves);
        for(let x=5;x<left-6;x+=rand(14)+11) if(x<left-58||x>left-20)flower(x,173,rand(5));
        for(let x=right+8;x<width;x+=rand(13)+9)flower(x,189,rand(5));
        turf(-12,173,left+12,true,t);turf(right,189,width-right+13,true,t);
        return;
      }
      for(const f of level.platforms){
        if(!f.solid)continue;
        if(level.vault){turf(f.x,f.y,f.w,true,t);continue;}
        const end=f.x+f.w;
        for(let i=f.x+26;i<end-25;i+=50+rand(80)){
          if(level.bossKind&&i>level.goal-240)continue;
          if(level.portal&&abs(i-level.portal.x)<40)continue;
          if(level.blocks&&level.blocks.some(b=>abs(i-b.x-10)<35))continue;
          if(level.index===11){crystal(i,f.y,7+rand(12),t.grass);continue;}
          if(index>2)decoration(index,i,f.y,t,false);
          else if(i>170&&i<level.goal-78&&abs(i-level.checkpoint)>62&&rand(3)===1)tree(i,f.y,.68+rand(30)*.01,leaves,t.rock);
          else bush(i,f.y,12+rand(17),rand(10)+6,leaves);
        }
        for(let x=f.x+10;x<end-9;x+=rand(49)+20){
          if(level.bossKind&&x>level.goal-240)continue;
          if(index===6||index===7||index===8)crystal(x,f.y,5+rand(7),t.grass);
          else {flower(x,f.y,rand(4)); if(rand(4)===1)flower(x+7,f.y+2,rand(4));}
        }
        if(f.x<0){
          if(level.index===11)crystal(12,f.y,30,t.grass);
          else if(index>2)decoration(index,6,f.y,t,true);
          else tree(1,f.y,.93,leaves,t.rock);
          sign(48,f.y);
        }
        if(end>level.goal){
          if(level.index===11)crystal(level.goal+70,f.y,32,t.grass);
          else if(index>2)decoration(index,level.goal+72,f.y,t,true);
          else tree(level.goal+86,f.y,1.16,leaves,t.rock);
          gate(level.goal,f.y,t);
        }
        turf(f.x,f.y,f.w,true,t);
      }
      for(const f of level.platforms)if(!f.solid){
        if(f.moving){
          const left=f.home-f.range,right=f.home+f.w+f.range;
          for(let x=left;x<right;x+=6)r(x,f.y+9,3,2,'#fff9bfad');
          for(const x of [left,right]){oval(x,f.y+10,3,3,'#40234b');oval(x,f.y+10,2,2,'#ffed77');}
          continue;
        }
        if(rand(4)===1)flower(f.x+9,f.y+1,rand(5));
        turf(f.x,f.y,f.w,false,t);
      }
    });
  }
  function sparkle(ctx,x,y,k=2,hue='#fffde3'){
    c=ctx;r(x-k,y,2*k+1,1,hue);r(x,y-k,1,2*k+1,hue);
    if(k>2)r(x-1,y-1,3,3,hue);
  }
  const coinFrames=[];
  for(let i=0;i<8;i++){
    const w=[5,5,4,3,1,3,4,5][i];
    coinFrames.push(canvas(13,16,()=>{
      oval(6,8,w,7,'#823620');oval(6,7,w,6,'#db710b');
      oval(6,7,max(0,w-1),6,'#ffda11');
      if(w>2){
        oval(6,7,w-2,4,'#ea7711');oval(7,7,w-3,4,'#ffbd08');
        r(6,5,1,5,'#fff377');r(6-w,4,2,4,'#fff9b7');r(4,1,4,2,'#fffba7');
      }
    }));
  }
  const starLines=[
    '.......OOO.......','......OYYYO......','......OYWYO......','.....OYWWYYO.....',
    '....OYYWYYYYO....','.OOOOYYYYYYYOOOO.','OYWYYYYYYYYYYYGGO','OYWWYYYYYYYYYGGGO',
    '.OYYYYYYYYYYYGGO.','..OGYYYYYYYYGGO..','...OGYYYYYYGGO...','...OYYYYYYYGGO...',
    '..OYYYYYYGYGGGO..','..OYYYGGOOGGGGO..','..OYGGOO..OOGGO..','..OGGO......OGO..','...OO........O...'];
  function icon(lines,palette){
    return canvas(lines[0].length,lines.length,()=>{
      lines.forEach((l,y)=>Array.from(l).forEach((u,x)=>{if(palette[u])r(x,y,1,1,palette[u]);}));
    });
  }
  const starImg=icon(starLines,{Y:'#ffdc17',G:'#ff9209',O:'#994117',W:'#ffffc9'});
  const emptyStar=icon(starLines,{Y:'#38647d',G:'#31576f',O:'#12324b',W:'#59819b'});
  const heartLines=['.ooo..ooo.','oWWWooRRRo','oWPRRRRPRo','oRRRRRRRRo','oRRRRRRRRo','.oRRRRRDo.','..oRRRDo..','...oRDo...','....oo....'];
  const heartImg=icon(heartLines,{o:'#711d3b',R:'#fb3951',P:'#ff757a',D:'#c21d39',W:'#fff8d5'});
  const emptyHeart=icon(heartLines,{o:'#152c49',R:'#3b5c73',P:'#37546f',D:'#38556f',W:'#598299'});
  const polished=new WeakMap();
  function polish(src){
    if(polished.has(src))return polished.get(src);
    const sharp=Detail.enhance(src);
    const img=canvas(sharp.width,sharp.height,ctx=>{
      ctx.drawImage(sharp,0,0);
      ctx.globalCompositeOperation='source-atop';
      wash(ctx,0,0,sharp.width,sharp.height,['#fff5bb35','#ffffff00','#61153147']);
      if(src===starImg){
        // Facets, cut at half-pixel intervals, keep the outline distinct on clouds.
        for(let i=0;i<8;i++){
          r(17,5+i,1+floor(i*.52),1,'#ffad26');
          r(16-i,14+i,1+i,1,'#fff98997');
          r(17,14+i,2+i,1,'#ffad2a78');
        }
        r(12,10,2,4,'#fffcec');r(11,11,4,2,'#ffffea');
      }else if(src===heartImg){
        r(5,3,3,1,'#fff5d7');r(4,4,1,2,'#fff');
        r(8,12,5,1,'#c81545');
      }else if(coinFrames.includes(src)){
        const n=coinFrames.indexOf(src);
        if(n!==4){
          const radius=[10,10,8,6,2,6,8,10][n];
          const left=13-radius;
          r(left,9,1,11,'#ffdb57');r(left+1,8,1,6,'#fffed0');
          r(13+radius,11,1,10,'#a13e1f');
          if(radius>6){
            r(10,3,7,1,'#fffde7');r(11,8,4,1,'#ffec8b');
            r(13,10,1,9,'#fffce7');r(10,20,5,1,'#c25313');
            r(7,24,8,1,'#ffe959');
          }
        }
      }
    });
    polished.set(src,img);
    return img;
  }
  function symbol(ctx,kind,x,y,time=0,scale=1,empty=false){
    const img=kind==='star'?(empty?emptyStar:starImg):kind==='coin'?coinFrames[floor(time*8)%8]:(empty?emptyHeart:heartImg);
    const w=round(img.width*scale),h=round(img.height*scale);
    ctx.drawImage(hd()?polish(img):img,round(x-w/2),round(y-h/2),w,h);
  }
  function checkpoint(ctx,x,on,time){
    c=ctx;
    const col=on?'#13dc95':'#eb3a43';
    r(x-2,143,5,41,'#482842');r(x-1,142,2,41,'#ffdf82');
    for(let i=0;i<23;i++){
      let y=146+round(2*sin(i*.25-time*6)),height=i<=14?14:14-floor((i-14)*1.55);
      r(x+2+i,y,1,height+2,'#5b2445');r(x+2+i,y,1,height,col);
      r(x+2+i,y+1,1,1,on?'#87fdc6':'#ff8870');
    }
    oval(x,142,4,4,'#924126');oval(x,141,3,3,'#ffde43');
    if(hd()){
      r(x-1,139,2,2,'#fffde4');r(x+1,146,1,31,'#cb7734');
      r(x+2,147,1,13,'#3d345763');
    }
    if(on) sparkle(c,x,141,2);
    r(x-4,178,9,6,'#4e3048');r(x-3,179,7,2,'#ffc14d');
    if(hd())r(x-3,178,6,1,'#ffdd71');
  }
  const coils=new Map();
  function spring(ctx,x,y,t){
    const d=t>.19?3:t>0?-3:0;
    if(hd()){
      if(!coils.has(d))coils.set(d,canvas(31,24,()=>{
        springArt(15,22,d);
        r(8,9+d,7,1,'#ffbf78');r(17,9+d,3,1,'#fff4a1');
      }));
      Detail.draw(ctx,coils.get(d),round(x)-15,round(y)-22);
    }else{
      c=ctx;springArt(x,y,d);
    }
  }
  function springArt(x,y,d){
    r(x-7,y-8,14,8,'#602e3b');r(x-5,y-8,10,7,'#ffbc3f');
    r(x-4,y-8,3,7,'#fff999');
    oval(x,y-8+d,14,6,'#7d1a46'); oval(x,y-9+d,13,5,'#ec2441');
    r(x-11,y-9+d,23,3,'#ff5c40');r(x-11,y-4+d,23,2,'#ffd485');
    for(let j of [-1,1]){
      r(x+j*9-1,y-11+d,3,3,'#fff3d7');
      line(x,y-14+d,x+j*4,y-10+d,'#fffeaf',2);
    }
  }
  // Small drifting details in the middle distance, behind every playable object.
  function weather(ctx,w,cam,t,world){
    if(!world||world<3)return;
    c=ctx;
    for(let n=0;n<floor(w/17);n++){
      const v=t*(9+n%5*3),wind=sin(.9*t+n*7);
      const x=round((n*137+v*.59+8*wind-cam*(.1+.04*(n%4))+4800)%(w+12))-6;
      const y=round((n*119+v)%214);
      if(world===3||world===8){
        const petals=world===8;
        r(x,y,3,2,petals?'#ff84ac':'#9ddd60');
        r(x+(wind>0?2:-1),y-1,2,2,petals?'#ffe6d9':'#efff9d');
      }else if(world===4){
        r(x,65+y%125,4+n%6,1,'#fff2b790');
      }else if(world===5){
        if(n%5===1)sparkle(ctx,x,y,1,'#d8faff');
        else r(x,y,2,2,'#fffffff0');
      }else if(world===6){
        const k=round(1.8*sin(n+t*2));
        if(k>0)sparkle(ctx,x,200-y,k,'#fffaad');
      }else if(world===7){
        r(x,204-y,1,3,'#ff8f39');r(x,204-y,2,1,'#fff491');
      }
    }
  }
  return {scene,terrain,moving,checkpoint,spring,symbol,sparkle,canvas,weather};
})();
