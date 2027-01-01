// One road, two scales. The map uses the same zero-based indices as Game.
const TrailMap=(()=>{
  'use strict';
  const {floor,round,min,max,sin,cos,abs,PI}=Math;
  const {button,rect,box,text,target,ink,white}=UI;
  const spacing=76,last=Progress.total-1;
  const stages=Array.from({length:Progress.total},(_,i)=>{
    const {name,world,bossKind}=PikoSim.levelData(i);
    const boss=bossKind?{world,kind:bossKind,x:0,y:184,hp:1,dir:-1}:null;
    return {name,boss,world};
  });
  let current=0,position=0,all=false,dragging=false;
  function select(index,jump=false){
    current=max(0,min(last,index));
    dragging=false;
    if(jump||all)position=current;
  }
  function open(index){all=false;select(index,true);}
  function toggle(){all=!all;select(current,true);}
  function step(dt){
    if(dragging||position===current)return;
    position+=(current-position)*(1-Math.exp(-18*dt));
    if(abs(current-position)<.005)position=current;
  }
  const endOffset=w=>last*spacing-w+76; // Leave room for the palace beyond 42.
  const bound=(x,w)=>max(-58,min(endOffset(w),x));
  function offset(w){return round(bound(position*spacing-w/2,w));}
  function pan(x,w){
    dragging=true;
    const left=bound(x,w);
    position=(left+w/2)/spacing;
    current=left===-58?0:left===endOffset(w)?last:round(position);
  }
  function snap(){dragging=false;}
  function stars(data,i){
    return i<Progress.count?data.stars[i]:data.trails.stars[i-Progress.count];
  }
  function header(ctx,w,data){
    button('home',21,18,27,26,'blue',null,'home');
    button('shop',w-21,18,27,26,'rose',null,'shop');
    const total=data.stars.concat(data.trails.stars).reduce((sum,k)=>sum+k,0);
    box(39,8,63,20,ink);box(41,10,59,16,'#263f65');
    Art.symbol(ctx,'star',49,18,0,.83);
    text(total+'/'+Progress.total*3,78,18);
    UI.wallet(w-39,18,data.wallet);
    text('WORLD MAP',floor(w/2),17,2,'#ffe079');
  }
  function footer(w,data){
    const cx=floor(w/2),y=220,narrow=w<390;
    const half=narrow?69:83,side=half+19;
    const accessible=Progress.isOpen(data,current);
    const stage=(current+1)+'  '+stages[current].name;
    const label=accessible?stage:'BACK TO '+(Progress.continueIndex(data)+1);
    const mail=current===Progress.count-1&&data.finished||current===last&&data.trails.finished;
    const room=cx-side-19;
    const wide=room>=75;
    button('overview',round(room/2)+2,y,min(84,room-5),28,'aqua',all?'ZOOM':'ALL 42',wide?'levels':null,1);
    button('mapPlay',cx,y,half*2,29,'orange',label,accessible?'play':'levels',1);
    for(const d of [-1,1]){
      const x=cx+d*side;
      button(d<0?'mapPrev':'mapNext',x,y,28,28,'blue');
      UI.arrow(x,y+1,d<0?'left':'right',ink);
      UI.arrow(x,y-1,d<0?'left':'right',(d<0?current===0:current===last)?'#8cacbc':white);
    }
    const extra=mail?min(36,room/2):0;
    const hx=w-round((room+extra)/2);
    button(current<Progress.count?'help':'guide',hx,y,26,28,'aqua',null,'help');
    if(mail)button(current===last?'trailEnding':'ending',hx+extra,y,26,28,'rose',null,'mail');
  }

  // A single continuous path runs through every stop, including 10 to 11.
  function roadHeight(i){
    return round(124+27*sin((i-1)*1.52)+9*cos(i*.89));
  }
  function line(ctx,shape,lit,small=false){
    ctx.lineCap='round';ctx.lineJoin='round';
    const palette=lit?['#522c3d','#cf7633','#ffda72','#fff6b2']:['#172840','#647487','#bac4c1','#e8eee0'];
    for(let k=0;k<4;k++){
      ctx.lineWidth=small?[7,5,3,1][k]:[12,9,6,2][k];
      ctx.strokeStyle=palette[k];
      if(k===3)ctx.setLineDash(small?[2,4]:[5,6]);
      ctx.stroke(shape);
    }
    ctx.setLineDash([]);
  }
  function link(ctx,a,b,lit,small=false){
    const path=new Path2D();
    path.moveTo(a.x,a.y);
    if(small&&a.x===b.x){
      const turn=a.x+(a.i%14===13?-29:29);
      path.bezierCurveTo(turn,a.y,turn,b.y,b.x,b.y);
    }else{
      const mid=(a.x+b.x)/2;
      path.bezierCurveTo(mid,a.y,mid,b.y,b.x,b.y);
    }
    line(ctx,path,lit,small);
  }
  function disk(ctx,x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill();
  }
  function portrait(ctx,x,y,i,t,data,front){
    const {boss,world}=stages[i];
    const creep=world&&((i-Progress.count)%Progress.perWorld===0);
    const player=i===front;
    const base=y-18;
    if(boss){
      ctx.save();ctx.translate(x+(player?-15:0),base);
      ctx.scale(.72,.72);ctx.translate(0,-184);
      Combat.boss(ctx,boss,0,t);ctx.restore();
    }else if(creep){
      ctx.save();ctx.translate(x+(player?-18:0),base);ctx.scale(1.23,1.23);
      CritterArt.enemy(ctx,{world,x:round(2*sin(t*2)),y:0,base:0,dir:1},0,t);
      ctx.restore();
    }
    if(player){
      Sprites.hero(ctx,x+(boss||creep?17:0),base,1,'idle',t,data.skin);
    }else if(i===last){
      Art.symbol(ctx,'heart',x+20,base-18+round(sin(t*4)),0,1.1);
    }else if(i===current&&!creep&&!boss){
      Art.symbol(ctx,'heart',x,base-9+round(sin(4*t)*2),0,1.3);
    }
  }
  function node(ctx,p,t,data,front,w){
    const {x,y,i}=p;
    const active=i===current,open=Progress.isOpen(data,i),boss=stages[i].boss;
    const colors=active?['#c14b19','#ffae26','#fff095']:!open?['#3c4b66','#607089','#9fb1c9']:
      boss?['#9b2241','#ec4565','#ffabb3']:['#046066','#139789','#78efe0'];
    if(active){
      disk(ctx,x,y,24+sin(t*4),'#ffe57169');
      disk(ctx,x,y,22,'#fff58e');
    }
    portrait(ctx,x,y,i,t,data,front);
    disk(ctx,x,y+2,19,ink);
    disk(ctx,x,y,19,ink);
    disk(ctx,x,y,17,colors[0]);
    disk(ctx,x,y-2,15,colors[2]);
    disk(ctx,x,y,14,colors[1]);
    text(i+1,x,y-2,2,active?ink:white,active?'#ffe180':ink);
    if(open){
      box(x-18,y+11,37,13,ink);
      for(let k=0;k<3;k++)Art.symbol(ctx,'star',x-11+11*k,y+17,0,.63,k>=stars(data,i));
    }else{
      disk(ctx,x+14,y+11,8,ink);
      ctx.save();ctx.translate(x+14,y+11);ctx.scale(.67,.67);
      UI.drawIcon('lock',0,0,'#dfebfa');ctx.restore();
    }
    const name=stages[i].name,half=name.length*3+3;
    const top=y+(open?26:22);
    box(x-half,top,half*2+1,13,active?'#7c2840':ink);
    text(name,x,top+6,1,active?'#ffed9c':open?white:'#d0dcef');
    if(x>=12&&x<=w-12)target((open?'level':'locked')+i,x,y+5,60,62);
  }
  function road(ctx,w,t,data){
    const scroll=offset(w),front=Progress.continueIndex(data);
    Menus.landscape(ctx,w,t,scroll,spacing);
    const first=max(0,floor(scroll/spacing)),end=min(last,Math.ceil((scroll+w)/spacing));
    const points=[];
    ctx.save();
    for(let i=first;i<=end;i++){
      const pt={i,x:i*spacing-scroll,y:roadHeight(i)};
      if(points.length)link(ctx,points[points.length-1],pt,Progress.isOpen(data,i));
      points.push(pt);
    }
    ctx.restore();
    for(const point of points)node(ctx,point,t,data,front,w);
    const {world,boss}=stages[current];
    const enemy=boss?Combat.bossName(boss):
      world&&(current-Progress.count)%Progress.perWorld===0?Critters.names[world]:'';
    const hint=enemy||(!Progress.isOpen(data,current)?'CLEAR LEVEL '+current+' TO UNLOCK':'');
    if(hint){
      const half=hint.length*3+7;
      box(floor(w/2)-half,29,half*2,13,ink);
      text(hint,floor(w/2),35,1,enemy?'#ffdf85':'#c9e7ff');
    }
  }

  // Zoom out to the entire trail. Seven stops per row keep the buttons legible
  // at the 320-unit minimum width, with the next stop around the bend.
  function overview(ctx,w,t,data){
    Menus.landscape(ctx,w,t,offset(w),spacing);
    rect(0,35,w,169,'#12284098');
    const span=min(83,(w-64)/6),cx=floor(w/2),points=[];
    ctx.save();
    for(let i=0;i<=last;i++){
      const row=floor(i/7),col=row%2?6-i%7:i%7;
      const pt={i,x:round(cx+(col-3)*span),y:50+row*27+round(2*sin(col*1.4))};
      if(i)link(ctx,points[i-1],pt,Progress.isOpen(data,i),true);
      points.push(pt);
    }
    ctx.restore();
    for(const {x,y,i} of points){
      const open=Progress.isOpen(data,i),focus=i===current;
      const tone=focus?'orange':!open?'blue':stages[i].boss?'rose':'aqua';
      if(focus)box(x-19,y-13,38,27,'#fff598');
      UI.plate(x,y-1,33,21,tone,false);
      text(i+1,x,y-2,2,focus?ink:open?white:'#a5bfd2',focus?'#ffe383':ink);
      if(open){
        for(let k=0;k<3;k++)rect(x-7+5*k,y+7,4,2,k<stars(data,i)?'#ffed68':'#334361');
      }else{
        ctx.save();ctx.translate(x+13,y+5);ctx.scale(.53,.53);
        UI.drawIcon('lock',0,0,'#c6dcee');ctx.restore();
      }
      target((open?'level':'locked')+i,x,y,min(46,span-1),25);
    }
  }
  function draw(ctx,w,t,data){
    if(all)overview(ctx,w,t,data);else road(ctx,w,t,data);
    header(ctx,w,data);
    footer(w,data);
  }
  return {draw,open,select,toggle,step,offset,pan,snap,focus:()=>current,compact:()=>all};
})();
