// Terrain is anchored in world space. Tile seams, branches and the wind phase
// stay attached to the same stones when the camera pans or changes aspect ratio.
const Diorama=(()=>{
  'use strict';
  const {sin,cos,PI,min,max,round,ceil,floor,abs}=Math;
  // Mortar, three masonry shades, undergrowth, verge, field, sunlight, flower.
  const palette=[
    '40273e 753f42 9c5440 c87548 246045 4baa35 8adf3b d5fa65 fffada',
    '341c3c 713042 9f4341 c35a37 893e30 e16924 ffad2f fff18b fffad3',
    '171435 34255a 493477 665099 195568 159e87 56e5ac abffe3 c3ffff',
    '162f44 275152 396d53 588753 116542 36aa48 91d93c ddf96c ff9eb0',
    '211b38 423453 60546c 80687a 70424d b27743 ebaf49 ffea8e ffcb4d',
    '582338 9d413a c76738 e48637 9f5228 e6982d ffd467 fff7b3 cc4779',
    '161f49 253879 3c5aa7 5389c9 345ba8 67c9ff d7faff ffffff 8bdeff',
    '160f36 2c205c 452a84 6a46a7 553393 2ba7de 70edff ddffff edabff',
    '1b102c 401639 642243 9a3450 6e2541 e13d25 ff8343 ffec85 ffb433',
    '331535 592144 833354 b95267 9f2858 e74a7b ff93ae ffebc8 fffff2'
  ].map(p=>p.split(' ').map(h=>'#'+h));
  const cherry=['#a3215a','#dc3471','#f55788','#ff91aa','#ffc6cb'];
  const deciduous=['#155450','#27864a','#5dbb37','#91db36','#d0f559'];
  const autumn=['#912c3d','#d94b25','#fa831f','#ffb027','#ffe05c'];
  const brass='#ffb52c',gold='#fff29a',wood='#693041';
  function hash(n){
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return (n^(n>>>16))>>>0;
  }

  // Stone faces overlap the foundation by a small amount so that the side
  // remains solid when a step is viewed from the far edge of the screen.
  function island(d,x,y,w,ground,p,theme,screen,seed){
    const front=ground?18:10,back=ground?-22:-16;
    const z=(back+front)/2,depth=front-back,m=x+w*.5;
    const h=ground?248-y:16;
    d.box(m,y+(h+4)/2,z-1,w-1,h-4,depth-3,p[0]);
    const rows=ground?ceil((h-6)/12):1;
    for(let row=0;row<rows;row++){
      const span=ground?26:19,offset=(row%2)*span*.5;
      const first=max(0,floor((-x-28+offset)/span));
      for(let i=first;i*span-offset<w;i++){
        const u=x+i*span-offset;
        if(u>screen+18)break;
        const low=max(u,x),high=min(u+span,x+w),size=high-low;
        if(size<3)continue;
        const r=hash(seed+i*91+row*37);
        const f=front-1.1+(r%4)*.37;
        const a=(low+high)/2,b=y+6+row*12;
        const color=p[(row>2?1:2)+(r%5===1?1:0)-(r%7===2?1:0)];
        d.box(a,b+(ground?5.65:4.6),z+(f-front)*.5,size-.88,ground?11:9,depth+f-front,color);
        if(size>11&&(r&1)){
          const length=size*(.2+(r%6)*.055);
          d.box(low+1.2+length/2,b+1.2,f+.14,length,1.1,.5,p[row>2?2:3]);
        }
      }
    }
    // A visible, continuous plane marks the exact jump surface. Small patches
    // of light sit at either edge, keeping the centre of the lane clear.
    d.box(m,y+3.6,z,w,5.2,depth,p[4]);
    d.box(m,y+1.44,z,w+.12,2.88,depth+.26,p[6]);
    d.box(m,y+1.1,front-.36,w+.18,2.15,1.4,p[7]);
    for(let i=max(0,floor((-x-22)/12));i*12<w;i++){
      const a=x+12*i,len=min(12,w-12*i);
      if(a>screen+16)break;
      if(len<1.2)continue;
      const n=hash(seed+i*397),drop=3.1+(n%6)*.72;
      const u=a+len*.5;
      d.box(u,y+1.5+drop*.5,front+.14,len-.25,drop,1.2,p[5]);
      d.box(u,y+2.35,front+.74,len-.1,1.6+(n%4)*.58,.7,p[6]);
      if(n%3!==0){
        const sz=min(len-1,3+(n%6));
        const stripe=n%2?front-3-n%5:back+4+n%7;
        d.box(u,y-.08,stripe,sz,.21,1.1+(n%3),p[7]);
      }
      if(theme===6&&n%3===0){
        d.tube(u,y+4,front+.65,u,y+9+(n%7),front+.7,1.7,.08,p[6],4);
      }else if((theme===0||theme===3||theme===9)&&n%6===1){
        for(let j=0;j<3;j++)d.gem(u+sin(j*4),y+5+j*3,front+1.1,1.7,2.5,1,p[5-j%2]);
        d.tri(u-2,y,front-2,u-4,y-3.4,front-3,u+.6,y,front-2,p[5]);
        d.tri(u-1,y,front-2,u+2,y-3.6,front-3,u+1.8,y,front-2,p[6]);
      }
    }
  }

  function lift(d,f,x,cam){
    const y=f.y,m=x+f.w*.5,a=f.home-f.range-cam,b=f.home+f.w+f.range-cam;
    const dark='#422843';
    d.box((a+b)*.5,y+11,-9,b-a,1.8,2,dark);
    for(let u=a;u<b;u+=7)d.box(u,y+10.7,-7.8,3,1.2,.6,gold);
    for(const u of [a,b]){
      d.tube(u,y+11,-11,u,y+11,-6,4,4,dark,8);
      d.tube(u,y+11,-6,u,y+11,-4,2.8,2.1,brass,8);
    }
    d.box(m,y+7,-3,f.w,13,25,dark);
    d.box(m,y+2,-3,f.w+.3,4,25.5,brass);
    d.box(m,y+.65,9,f.w+.6,1.3,2,gold);
    d.box(m,y+8,9.5,f.w-4,6.8,.8,'#206787');
    for(let u=x+4;u<x+f.w-2;u+=7)d.box(u,y-.06,-3,2,.2,20,'#fff5a2');
    for(const dir of [-1,1]){
      const end=m+dir*(f.w*.5-5);
      d.tube(end,y+8,8,end,y+8,11,3.8,3.2,brass,8);
      d.tube(end,y+8,11,end,y+8,12,1.9,1.5,gold,6);
      for(const j of [-1,1])d.tube(m+dir*6,y+8+3*j,10.3,m+dir*10,y+8,10.3,1,1,gold,4);
    }
  }

  function lamp(d,x,y,z,t){
    d.push(x,y,z,0,0,sin(t*2+x)*.065);
    d.tube(0,0,0,0,11,0,.55,.55,wood,4);
    d.tube(0,9,0,0,11,0,3,4,brass,8);
    d.ball(0,16,0,5.7,6.7,5.7,'#fb3539',9,5);
    d.tube(0,13,0,0,19,0,5.71,5.71,'#ff7b20',9);
    d.gem(0,16,5.7,2,3,1,gold);
    d.tube(0,21,0,0,23,0,4,3,brass,8);
    d.tube(0,23,0,0,29,0,.65,1.45,'#e12b4d',5);
    d.pop();
  }

  function tree(d,x,y,s,colors,t,festive){
    d.ball(x+3*s,y-.1,-14,15*s,.32,6*s,colors[1],8,3);
    d.push(x,y,-16,0,0,0,s,s,s);
    d.tube(0,1,0,-4,-28,0,6.8,4.1,wood,7);
    d.tube(-4,-28,0,3,-53,0,4.1,2.2,'#84403e',7);
    for(let dir=-1;dir<=1;dir+=2){
      d.tube(-3,-25,0,dir*17,-37,0,3.5,2.3,wood,6);
      d.tube(dir*17,-37,0,dir*22,-52,-1,2.4,.85,'#934242',6);
      d.tube(dir*17,-37,0,dir*28,-43,-1,1.95,.8,wood,6);
      d.tube(-1,-10,0,dir*10,0,2,3.3,1.7,wood,5);
    }
    if(festive)lamp(d,x<50?18:-18,-39,2,t);
    const wind=sin(x*.05+t*1.35);
    d.push(wind*.45,0,0,0,0,wind*.011);
    const crown=[
      [0,-54,-3,26,19,0],[-20,-49,0,18,13,1],[21,-50,0,18,15,1],
      [-11,-64,0,19,15,2],[10,-62,0,20,16,2],[0,-47,7,16,13,1],
      [-22,-55,5,14,10,2],[22,-55,6,14,10,3],[-2,-71,4,14,11,3],
      [8,-57,11,13,10,3],[-15,-63,9,10,8,3]
    ];
    for(const [u,v,z,w,h,k] of crown)d.ball(u,v,z,w,h,w*.77,colors[k],7,4);
    for(let i=0;i<15;i++){
      const a=i*2.4,u=sin(a)*(12+i),v=-60+cos(a)*11;
      d.gem(u,v,19-abs(u)*.24,2.25,1.75,1.7,colors[3+i%2]);
    }
    d.pop();
    d.pop();
  }

  function pine(d,x,y,s){
    d.push(x,y,-17,0,0,0,s,s,s);
    d.tube(0,1,0,0,-53,0,3.7,2.2,'#532b47',7);
    for(let i=0;i<3;i++){
      const r=20-3.8*i,v=-14-i*15;
      d.tube(0,v,0,0,v-30,0,r,.25,i?'#118495':'#16618c',8);
      d.tube(0,v-6,0,0,v-32,0,r*.86,.1,'#e2ffff',8);
    }
    d.pop();
  }

  function bamboo(d,x,y,t){
    for(let i=-1;i<=1;i++){
      d.push(x+i*8,y,-17+i*2,0,0,.1*i+.022*sin(t+i+x));
      const h=60+11*i;
      d.tube(0,1,0,0,-h,0,2.2,1.55,i?'#22894d':'#56ac31',6);
      for(let j=11;j<h;j+=15){
        d.tube(0,-j,0,0,-j-1.5,0,2.4,2.2,'#b7dc51',6);
        const u=((j+i)&1)?-1:1;
        d.tri(0,-j,0,u*9,-j-8,1,u*5,-j-.5,1,'#3c9727');
        d.tri(0,-j,0,u*9,-j-8,1,u*3,-j-5,2,'#88ca40');
      }
      d.pop();
    }
  }

  function cactus(d,x,y){
    d.push(x,y,-16);
    d.tube(0,1,0,0,-31,0,5,4,'#248769',7);
    d.ball(0,-31,0,4,4,4,'#4ebc67',7,4);
    for(const dir of [-1,1]){
      const v=-16+dir*4;
      d.tube(0,v,0,12*dir,v-4,0,3.3,3.3,'#25845a',6);
      d.tube(12*dir,v-1.8,0,12*dir,v-13,0,3.3,2.8,'#36b372',6);
      d.ball(12*dir,v-13,0,2.8,3.3,2.8,'#84da5c',6,3);
    }
    d.gem(2,-36,0,3.2,3.4,3.2,'#ff477e');
    d.pop();
  }

  function crystals(d,x,y,p,h){
    for(let i=-1;i<=1;i++){
      d.push(x+i*h*.25,y,-15,0,0,i*.26);
      const b=h*(1-.36*abs(i)),r=h*.14;
      d.tube(0,1,0,0,-b*.72,0,r,r*.84,p[i?5:6],5);
      d.tube(0,-b*.72,0,0,-b,0,r*.84,.04,p[i?6:7],5);
      d.pop();
    }
  }

  function scenery(d,x,y,theme,p,t,s){
    if(theme===6)pine(d,x,y,s);
    else if(theme===3)bamboo(d,x,y,t);
    else if(theme===5)cactus(d,x,y);
    else if(theme===4){
      d.box(x,y-3,-15,17,6,11,p[3]);
      d.tube(x,y-5,-15,x,y-39,-15,6.6,5.9,p[2],8);
      d.box(x,y-40,-15,16,4,12,p[3]);
      d.box(x,y-43,-15,15,2,11,brass);
      d.gem(x,y-49,-15,6,7,6,p[5]);
    }else if(theme===2||theme===7||theme===8)crystals(d,x,y,p,40*s);
    else tree(d,x,y,s,theme===9?cherry:theme===1?autumn:deciduous,t,false);
  }

  function shrub(d,x,y,p,k){
    d.ball(x+2,y-.18,-14,15,.26,6.6,p[5],7,3);
    d.ball(x,y-5,-16,11,8,6.5,p[4],7,4);
    d.ball(x-7,y-4,-14,8,6,6,p[5],6,3);
    d.ball(x+8,y-3,-13,7,5,5,p[5],6,3);
    d.ball(x+2,y-8,-14,7,6,5,p[k?6:5],6,3);
  }
  function flower(d,x,y,z,p,k,t){
    const a=sin(t*2.1+x*.15)*.8,h=5.4+k*1.2;
    d.tri(x-2,y,z,x-6,y-5,z,x+2,y,z,p[5]);
    d.tri(x-1,y,z,x+5,y-6,z-1,x+2,y,z,p[5]);
    d.tube(x,y,z,x+a,y-h,z,.6,.45,p[4],4);
    const color=k===2?'#ff5e76':k===1?p[8]:'#ffb632';
    for(let i=0;i<5;i++){
      const w=i*2*PI/5;
      d.gem(x+a+sin(w)*1.8,y-h+cos(w)*1.8,z,1.55,1.6,1.15,color);
    }
    d.gem(x+a,y-h,z+1,1.3,1.3,1,gold);
  }

  function terrain(d,L,cam,width,t,motion){
    const theme=L.vault?7:L.theme===undefined?L.index:L.theme,p=palette[theme];
    for(const f of L.platforms){
      if(f.moving){
        const x=motion.at(f).x-cam;
        if(x+f.w+2*f.range>=-16&&x-2*f.range<=width+16)lift(d,f,x,cam);
        continue;
      }
      const x=f.x-cam,y=f.y,seed=round(f.x*57+y*31+L.index*19);
      if(x+f.w<-52||x>width+52)continue;
      island(d,x,y,f.w,f.solid,p,theme,width,seed);
      if(!f.solid)continue;
      const left=max(0,floor((-x-48)/32)),right=min(ceil(f.w/32),ceil((width-x+48)/32));
      for(let i=left;i<right;i++){
        const n=hash(seed+i*35),u=i*32+9+n%11;
        if(u>f.w-10)continue;
        const wx=f.x+u,v=x+u;
        const clear=(!L.portal||abs(L.portal.x-wx)>28)&&abs(wx-L.goal)>45&&
          (!L.bossKind||wx<L.goal-240)&&abs(L.checkpoint-wx)>18;
        const tall=clear&&wx>150&&i%6===4&&!L.blocks?.some(b=>abs(b.x+10-wx)<36)&&
          !L.platforms.some(f=>!f.solid&&f.y>y-68&&
            abs(wx-((f.moving?f.home:f.x)+f.w/2))<f.w/2+15+(f.range||0));
        if(tall)scenery(d,v,y,theme,p,t,.53+(n%5)*.045);
        else if(clear&&i%3===0){
          if(theme===6||theme===7||theme===8||L.vault)crystals(d,v,y,p,10+n%11);
          else shrub(d,v,y,p,n%2);
        }
        if(theme===6||theme===7||theme===8||L.vault){
          d.gem(v,y-1,-9,2.4,3.6,2.7,p[7]);
        }else if(clear&&n%4!==0)flower(d,v+4,y,-9,p,n%3,t);
        else d.gem(v,y-.7,-12,4,1.7,2,p[5]);
      }
      if(f.x<0&&cam<58)scenery(d,2-cam,y,theme,p,t,.86);
      if(f.x+f.w>L.goal&&L.goal+68-cam<width+52)
        scenery(d,L.goal+68-cam,y,theme,p,t,.86);
    }
  }
  function menu(d,width,t){
    const p=palette[9];
    for(const side of [-1,1]){
      const west=side<0;
      const end=round(width*(west?.305:.72)),y=west?173:189;
      const x=west?-15:end,w=west?end+15:width+15-end;
      island(d,x,y,w,true,p,9,width,41+side);
      const base=west?3:width-3;
      tree(d,base,y,west?1.18:1.06,cherry,t,true);
      shrub(d,base-side*24,y,p,1);
      shrub(d,end+side*23,y,p,0);
      for(let i=0;i<6;i++){
        const u=base-side*(i*7+2);
        flower(d,u,y,8+i%2*5,p,i%3,t);
      }
      flower(d,end+side*9,y,4,p,1,t);
      for(let i=0;i<13;i++){
        const age=(t*.16+i*.381)%1;
        const u=base-side*(i*19%43+age*24+sin(t*1.75+i)*6);
        d.push(u,y-76+age*75,-7,t*1.84+i,t*1.4,age*7);
        d.gem(0,0,0,1.9,1,.7,i%2?'#ffb5ca':'#fff6df');
        d.pop();
      }
    }
  }
  return {terrain,menu};
})();
