// Treasure tiles, lantern gates and the crystal grotto. Coordinates are on the game pixel grid.
const Lanterns=(()=>{
  'use strict';
  const {round,floor,min,max,sin,abs,PI}=Math;
  const ink='#221634',cream='#fff8be',tiles=new Map(),gates=new Map();
  function paint(ctx){
    return (x,y,w,h,col)=>{
      ctx.fillStyle=col;
      ctx.fillRect(round(x),round(y),round(w),round(h));
    };
  }
  function prize(ctx,kind,x,y){
    if(kind==='coin')Art.symbol(ctx,'coin',x,y);
    else Powers.token(ctx,kind,x,y,.86);
  }
  function tile(kind){
    if(!tiles.has(kind))tiles.set(kind,Art.canvas(20,20,ctx=>{
      const r=paint(ctx);
      if(kind==='crack'){
        r(0,0,20,20,'#391d34');
        for(let j=0;j<3;j++){
          const course=j===1?[[1,18]]:[[1,10],[11,8]];
          for(const [x,w] of course){
            const y=j*6+1;
            r(x,y,w,5,'#a24136');r(x,y,w-1,4,'#e9753b');
            r(x,y,w-1,1,'#ffbf6d');r(x+1,y+1,1,2,'#ff9e50');
            r(x+w-4,y+2,2,1,'#bd513a');
          }
        }
        // A fault tracks diagonally across the staggered courses.
        [12,11,10,9,8,7,8,9,10,11,10,9,8,7,8,9,8,7,6,5].forEach((x,y)=>{
          if(y%6!==0)r(x+2,y,1,1,'#ffd487');
          r(x,y,2,1,ink);
        });
        return;
      }
      const spent=kind==='spent',coin=kind==='coin';
      const [shadow,edge,face,glow,light]=spent?
        ['#363054','#504d72','#655f83','#8885a4','#afa7bc']:coin?
        ['#93352b','#e8681b','#ffad0e','#ffdb31','#fffba4']:
        ['#35358f','#0867c7','#159fec','#53e9f2','#d5ffff'];
      r(1,0,18,20,ink);r(0,1,20,18,ink);
      r(1,1,18,18,shadow);r(1,1,18,16,edge);r(1,1,17,15,face);
      r(1,1,18,3,glow);r(1,2,2,13,glow);r(2,1,15,1,light);r(1,2,1,5,light);
      r(4,3,12,14,shadow);r(3,4,14,12,shadow);
      r(4,4,12,12,spent?face:coin?'#d9671e':'#2d4997');
      for(const x of [2,16])for(const y of [2,15]){
        r(x,y,2,2,shadow);r(x,y,1,1,light);
      }
      if(!spent)prize(ctx,kind,10,10);
    }));
    return tiles.get(kind);
  }
  function secretIcon(ctx,cx,cy,scale=1){
    const size=round(20*scale);
    Detail.draw(ctx,tile('crack'),round(cx-size/2),round(cy-size/2),size,size);
  }
  function block(ctx,b,x,t){
    // Fruit stays hidden behind the exact same brick, including its animation.
    const k=b.used?'spent':b.kind==='secret'?'crack':b.kind;
    const u=b.bump>0?min(1,b.bump*5):0;
    const y=b.y-round(5*sin(PI*u));
    Detail.draw(ctx,tile(k),x,y);
    if(u&&b.used){
      ctx.save();ctx.globalAlpha=min(1,u*3);
      prize(ctx,b.kind,x+10,y-5-round((1-u)*21));
      ctx.restore();
    }else if(!b.used&&k!=='crack'){
      const phase=(t*1.2+b.x/340)%2;
      if(phase<.48){
        const dx=floor(phase*50)-4;
        Art.sparkle(ctx,x+min(17,dx+5),y+max(1,7-dx),phase<.32?1:2,cream);
      }
    }
  }

  // The raised lintel holds a heart seal. Beyond the arch two hanging lamps flank the passage.
  function gate(style){
    if(!gates.has(style))gates.set(style,Art.canvas(51,50,ctx=>{
      const r=paint(ctx),used=style==='used',exit=style==='exit';
      const [rim,edge,lit]=used?['#57456b','#88728c','#cca89d']:
        exit?['#1977ab','#51e9d0','#c2ffed']:['#b54339','#ffa32f',cream];
      for(let y=0;y<35;y++){
        const w=min(16,7+[0,3,5,6,7,8,8,9][min(y,7)]);
        r(25-w,14+y,w*2+1,1,ink);
        if(y<2)continue;
        r(27-w,14+y,w*2-3,1,edge);
        if(y<4)continue;
        r(28-w,14+y,w*2-5,1,rim);
        if(y<6)continue;
        r(30-w,14+y,w*2-9,1,ink);
        if(y<8)continue;
        r(31-w,14+y,w*2-11,1,used?'#553751':exit?'#153965':'#512776');
      }
      if(used){
        for(let i=-2;i<=2;i++)r(25+4*i,25,1,21,'#352344');
        for(let y=28;y<=40;y+=12)r(15,y,21,2,ink);
      }
      for(const d of [-1,1]){
        const x=25+d*14;
        r(x-3,24,7,21,ink);r(x-2,24,5,21,rim);
        r(x-1,25,2,20,edge);r(x-1,26,1,12,lit);
        for(const y of [22,40]){
          r(x-4,y,9,6,ink);r(x-3,y+1,7,4,rim);
          r(x-3,y+1,7,1,lit);r(x-2,y+2,5,1,edge);
        }
        const l=25+d*21;
        r(l,17,1,13,ink);r(l-2,23,5,12,ink);r(l-3,25,7,8,ink);
        r(l-2,25,5,7,rim);r(l-1,25,3,6,edge);r(l,26,1,4,lit);
        r(l,35,1,3,edge);
        // The roof sweeps up at both corners.
        for(let i=0;i<24;i++){
          const y=7+round(10*sin(i*.089))-max(0,i-19);
          r(25+d*i,y,1,7,ink);r(25+d*i,y+1,1,4,rim);
          r(25+d*i,y+1,1,2,edge);r(25+d*i,y+2,1,1,lit);
        }
      }
      for(let i=-9;i<=9;i++){
        const w=10-abs(i);
        r(25-w,10+i,2*w+1,1,ink);
        if(w>2)r(27-w,10+i,2*w-3,1,edge);
      }
      Art.symbol(ctx,'heart',25,11,0,1,used);
      r(6,45,39,5,ink);r(7,46,37,1,lit);r(8,47,35,2,rim);r(10,47,31,1,edge);
    }));
    return gates.get(style);
  }
  const bands={exit:['#124073','#116699','#1397b4','#29bcc7'],
    open:['#502980','#6a33a4','#a149c9','#d469c9']};
  function passage(ctx,x,y,t,style){
    Detail.draw(ctx,gate(style),x-25,y-50);
    if(style==='used')return;
    const r=paint(ctx),exit=style==='exit';
    const color=exit?'#67fff4':'#ffb9e4';
    for(let i=0;i<22;i++){
      const k=i<2?6+i*2:10;
      const band=floor(2+1.96*sin(i*.27-t*3));
      r(x-k,y-27+i,k*2+1,1,bands[style][band]);
    }
    for(let j=0;j<10;j++){
      const phase=(t*.6+j*.37)%1;
      const a=x+round((j%2?1:-1)*(j>5?20:7)+2*sin(j+t*3));
      const b=y-7-round(phase*(j>5?34:17));
      Art.sparkle(ctx,a,b,j>5&&phase>.25&&phase<.69?1:0,j%3?color:cream);
    }
    if(exit){
      const a=x+round(sin(t*5)*2);
      for(let i=-5;i<=5;i++)r(a+2-abs(i),y-16+i,3,1,'#f4ffff');
    }else Art.symbol(ctx,'heart',x,y-16+round(1.5*sin(4*t)),t,.85);
    for(const d of [-1,1]){
      const q=x+d*21;
      r(q-4,y-25,9,7,exit?'#8dffff44':'#ffb84555');
      Art.sparkle(ctx,q,y-22,round(1+sin(5*t+d)),cream);
    }
  }
  function draw(ctx,g,cam,width){
    const L=g.level;
    for(const b of L.blocks||[]){
      const x=Detail.snap(b.x-cam);
      if(!b.broken&&x>=-20&&x<=width)block(ctx,b,x,g.time);
    }
    if(!L.portal&&!g.inVault)return;
    const x=round((g.inVault?L.goal:L.portal.x)-cam);
    if(x< -26||x>width+26)return;
    passage(ctx,x,g.inVault?184:L.portal.y,g.time,g.inVault?'exit':g.portalUsed?'used':'open');
  }

  // Three cached, wrapping planes. Keep the middle quiet for the heart-shaped coin trail.
  const span=768,parallax=[.09,.24,.46],falls=[100,461,664];
  let cave;
  function buildCave(){
    const sky=Art.canvas(span,240,ctx=>{
      const r=paint(ctx),gradient=ctx.createLinearGradient(0,0,0,202);
      ['#100e33','#291865','#363494','#3563b2','#5ecbc9'].forEach((c,i)=>gradient.addColorStop(i/4,c));
      r(0,0,span,240,gradient);
      for(const x of [90,467,660]){
        const light=ctx.createRadialGradient(x,105,0,x,105,83);
        light.addColorStop(0,'#6ee8ff60');light.addColorStop(1,'#50c6ef00');
        r(x-83,22,166,166,light);
        for(let i=0;i<190;i++){
          const a=x-floor(i*.28);
          r(a,i,32,1,'#80dbff18');r(a+41,i,11,1,'#80dbff0e');
        }
      }
      for(let x=0;x<span;x++){
        const wave=sin(x*8*PI/span);
        const roof=round(31+14*wave+13*sin(x*18*PI/span)+7*sin(x*88*PI/span));
        r(x,0,1,roof,'#24175b');
        const y=round(153+13*wave+18*sin(x*22*PI/span)+4*sin(x*108*PI/span));
        r(x,y,1,207-y,'#343977');r(x,y,1,2,'#5087b0');
      }
      for(const x of falls){
        for(const [dx,w] of [[0,8],[9,2],[15,13]]){
          r(x+dx,0,w,210,'#66e2ed44');r(x+dx,0,1,210,'#b6ffff65');
          r(x+dx,154,w,56,'#65b7c833');
        }
      }
    });
    const ridge=Art.canvas(span,240,ctx=>{
      const r=paint(ctx);
      for(let x=0;x<span;x++){
        const roof=round(23+7*sin(x*8*PI/span)+6*sin(x*28*PI/span)+3*sin(x*96*PI/span));
        r(x,0,1,roof,'#1f154b');
        const base=round(184+10*sin(x*12*PI/span)+7*sin(x*32*PI/span));
        r(x,base,1,208-base,'#20225d');r(x,base,1,2,'#394881');
      }
      // A seam of luminous stone with a long central facet and a short, angled cap.
      function shard(x,y,height,w,tilt,p){
        const h=abs(height);
        for(let i=0;i<h;i++){
          const j=y+Math.sign(height)*(i-h);
          const u=x+round(tilt*(1-i/h)),a=min(w,floor(i*.72)),b=min(w,floor(i*.42));
          r(u-a,j,a+b+1,1,p[0]);
          r(u-a,j,a,1,i<w*1.6?p[3]:p[2]);
          r(u,j,b,1,i<w*2?p[2]:p[1]);
          r(u,j,1,1,i<h*.6?p[4]:p[2]);
          if(i<w*1.4)r(u-a,j,1,1,p[4]);
        }
      }
      const blue=['#19164d','#283e87','#2564ac','#3faed8','#7afaff'];
      const lilac=['#26164f','#46328b','#7049be','#a078e1','#f1baff'];
      const dim=['#1b1647','#28245a','#363679','#454094','#655fb5'];
      for(let n=0;n<17;n++){
        const x=22+44*n;
        shard(x,188,22+n*19%32,12,8,dim);
        shard(x,10,-(14+n*9%23),6,-8,dim);
      }
      for(const x of [50,374,589,712]){
        shard(x,12,-44,11,7,dim);shard(x+14,8,-29,7,2,blue);
        shard(x-10,10,-25,5,-5,lilac);
        shard(x-17,186,58,10,-14,lilac);shard(x,186,84,15,8,blue);
        shard(x+14,186,43,8,13,lilac);shard(x-13,186,29,9,4,dim);
      }
    });
    const front=Art.canvas(span,240,ctx=>{
      const r=paint(ctx);
      for(let x=0;x<span;x++){
        const h=round(12+4*sin(x*14*PI/span)+3*sin(x*68*PI/span));
        r(x,0,1,h,'#120f32');r(x,h,1,2,'#423377');
      }
      for(let i=0;i<29;i++){
        const x=6+i*26,h=11+i*19%24;
        r(x,4,1,h,'#17123b');
        for(let j=-3;j<=3;j++){
          const w=3-abs(j);
          r(x-w,h+3+j,2*w+1,1,'#533f98');
          r(x-w,h+3+j,w+1,1,i%3?'#2b73af':'#b880e1');
        }
        r(x-1,h+2,1,2,'#b0ffff');
      }
      r(0,205,span,35,'#203276');r(0,205,span,2,'#44ccdb');
      for(let i=0;i<92;i++)r(i*151%span,208+i*53%32,4+i%21,1,'#366aad');
    });
    return [sky,ridge,front];
  }
  function vault(ctx,cam,width,time){
    if(!cave)cave=buildCave();
    const r=paint(ctx);
    for(let i=0;i<cave.length;i++){
      const offset=round(cam*parallax[i])%span;
      for(let x=-offset;x<width;x+=span)ctx.drawImage(cave[i],x,0);
      if(i===0){
        for(let n=0;n<falls.length;n++){
          const x=falls[n]-offset;
          for(let j=0;j<13;j++){
            const dx=(x+j*7%27+span)%span;
            if(dx>=width)continue;
            const y=round((time*52+j*37+n*23)%201);
            r(dx,y,1,4+j%7,'#c2ffff66');
          }
        }
      }
    }
    for(let i=0;i<53;i++){
      const x=(i*131+2*span-round(cam*.32)+round(sin(time+i)*4))%span;
      const y=194-(i*57+floor(time*(4+i%3)))%162;
      if(x>width+2)continue;
      const size=sin(i*5+time*2);
      if(size>-.55)Art.sparkle(ctx,x,y,size>.88?1:0,i%3?'#7be5ff':'#d0affe');
      r(x,208+i*43%30,2+i%7,1,'#6dbdeb');
    }
  }
  return {draw,vault,secretIcon};
})();
