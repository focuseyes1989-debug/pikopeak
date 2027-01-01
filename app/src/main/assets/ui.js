// Bitmap typography and touch controls, all in the same coordinates as the game.
const UI=(()=>{
  'use strict';
  const {round,floor,sin,abs}=Math;
  const letters={
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
    D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
    G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
    J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
    Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31],
    a:[0,0,14,1,15,17,15],e:[0,0,14,17,31,16,14],l:[8,8,8,8,8,8,6],
    o:[0,0,14,17,17,17,14],u:[0,0,17,17,17,17,15],v:[0,0,17,17,17,10,4],
    y:[0,0,17,17,17,15,1,14],
    0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
    3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14],'/':[1,1,2,4,8,16,16],'-':[0,0,0,31,0,0,0],
    '!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],'+':[0,4,4,31,4,4,0],'.':[0,0,0,0,0,0,4]
  };
  const glyphs={
    P:['11111110','11111111','11000111','11000111','11111111','11111110','11000000','11000000','11000000'],
    I:['11111','11111','01110','01110','01110','01110','01110','11111','11111'],
    K:['11000111','11001110','11011100','11111000','11111000','11111100','11011110','11001111','11000111'],
    O:['01111110','11111111','11100111','11100111','11100111','11100111','11100111','11111111','01111110'],
    E:['1111111','1111111','1100000','1111110','1111110','1100000','1100000','1111111','1111111'],
    A:['00111100','01111110','11100111','11100111','11100111','11111111','11111111','11100111','11100111']
  };
  let c,buttons,down;
  const ink='#132442',white='#fffbda';
  function rect(x,y,w,h,col){
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function box(x,y,w,h,col,r=3){
    rect(x+r,y,w-r*2,h,col);rect(x,y+r,w,h-r*2,col);
    rect(x+1,y+1,w-2,h-2,col);
    if(r>3){rect(x+1,y+2,w-2,h-4,col);}
  }
  const labels=new Map();
  function text(str,x,y,size=1,col=white,shade=ink,bold=0){
    str=String(str);
    const d=Detail.scale,key=[d,str,col,size,shade,bold].join('|');
    let img=labels.get(key);
    if(Detail.enabled){
      if(!img){
        img=InterfaceArt.label(str,col,size,shade,bold);
        if(labels.size>=768)labels.clear();
        labels.set(key,img);
      }
      c.drawImage(img,round(x-img.width/(2*d)),round(y-3.5*size),img.width/d,img.height/d);
      return;
    }
    if(!img){
      const weight=(size>=2?1:0)+bold;
      const old=c;
      const rows=Math.max(7,...Array.from(str,ch=>(letters[ch]||[]).length));
      img=Art.canvas((str.length*6-1)*size+weight,rows*size+(shade?size:0),ctx=>{
        c=ctx;
        for(let d=shade?1:0;d>=0;d--){
          Array.from(str).forEach((char,i)=>{
            if(!letters[char])return;
            letters[char].forEach((row,j)=>{
              for(let k=0;k<5;k++)if((row>>(4-k))&1)rect((i*6+k)*size,(j+d)*size,size+weight,size,d?shade:col);
            });
          });
        }
      });
      labels.set(key,img);c=old;
    }
    c.drawImage(img,round(x-(img.width-1)/2),round(y-3.5*size));
  }
  // Paint outlines, extrusion, then bevel the two faces against the pixel masks.
  function word(str,cx,y,size,palette){
    const width=(Array.from(str).reduce((sum,z)=>sum+glyphs[z][0].length+1,-1))*size;
    const left=round(cx-width/2),h=size*9;
    let mask=Array.from({length:h},()=>Array(width).fill(false)),offset=0;
    for(const ch of str){
      const a=glyphs[ch];
      for(let v=0;v<h;v++)for(let u=0;u<a[0].length*size;u++){
        if(a[floor(v/size)][floor(u/size)]==='1')mask[v][offset+u]=true;
      }
      offset+=(a[0].length+1)*size;
    }
    const check=(x,y)=>y>=0&&y<h&&mask[y][x];
    for(const [edge,dy,col] of [[4,8,ink],[4,3,ink],[4,0,ink],[1,6,palette[4]],[1,3,palette[3]]]){
      for(let j=0;j<h;j++)for(let i=0;i<width;i++){
        if(!check(i,j))continue;
        if(!check(i,j-1)||!check(i,j+1)||!check(i-1,j)||!check(i+1,j)){
          const x=left+i-edge,b=y+j+dy-edge,d=edge*2+1;
          rect(x+1,b,d-2,d,col);rect(x,b+1,d,d-2,col);
        }
      }
    }
    for(let j=0;j<h;j++)for(let i=0;i<width;i++)if(check(i,j)){
      let col=j<h*.51?palette[1]:palette[2];
      if(!check(i,j+2)||!check(i+2,j))col=palette[3];
      if(!check(i,j-2)||!check(i-2,j))col=palette[0];
      rect(left+i,y+j,1,1,col);
    }
  }
  const logo=Art.canvas(230,120,ctx=>{
    c=ctx;
    for(let dir of [1,-1]){
      c.save();c.translate(115,0);c.scale(dir,1);
      for(let i=0;i<3;i++){
        const x=70+6*i,y=35+12*i,w=35-5*i;
        for(let k=0;k<3;k++){
          const col=[ink,'#9ecddb',white][k];
          for(let j=0;j<16-k*3;j++)rect(x,y+j+k*2,w-floor(j*.69)-k*3,1,col);
        }
      }
      c.restore();
    }
    rect(46,13,138,57,ink);
    rect(42,65,147,33,ink);
    word('PIKO',115,9,5,['#ffffff','#fffdea','#ffe9ae','#f8b865','#bb5741']);
    word('PEAK',115,60,5,['#fffda0','#ffe52b','#ffc21a','#f68816','#bd392b']);
  });
  const palettes={
    orange:['#a33e24','#f17a12','#ffac16','#ffdc38','#fff694'],
    aqua:['#134062','#116694','#169fc0','#26c9d6','#90ffeb'],
    green:['#125552','#129567','#39c561','#78e442','#dcff8c'],
    rose:['#8b1847','#c3275b','#ec4376','#ff6992','#ffb9be'],
    blue:['#12203b','#193050','#244463','#335978','#517c98'],
    muted:['#162643','#233752','#345372','#345372','#54728a']
  };
  function plate(cx,cy,w,h,palette,pressed){
    const p=palettes[palette],x=round(cx-w/2),y=round(cy-h/2)+(pressed?2:0);
    if(Detail.enabled)return InterfaceArt.plate(c,x,y,w,h,p,pressed);
    box(x+1,y+3,w,h,ink);box(x,y,w,h,ink);
    box(x+2,y+2,w-4,h-4,p[0]);box(x+3,y+2,w-6,h-6,p[1]);
    box(x+3,y+2,w-6,h-9,p[2]);box(x+4,y+3,w-8,round(h*.36),p[3]);
    rect(x+6,y+2,w-12,2,p[4]);rect(x+4,y+4,2,2,p[4]);
  }
  function arrow(x,y,kind,col,n=6){
    if(Detail.enabled)return InterfaceArt.arrow(c,x,y,kind,col,n);
    c.save(); c.translate(round(x),round(y));
    if(kind==='left')c.scale(-1,1);
    if(kind==='jump') c.rotate(-Math.PI/2);
    for(let i=-n;i<=n;i++)rect(-2,i,n+1-abs(i),1,col);
    if(kind!=='play')rect(-n,-round(n*.35),n,round(n*.35)*2+1,col);
    c.restore();
  }
  function drawIcon(name,x,y,col){
    if(Detail.enabled&&InterfaceArt.icon(c,name,x,y,col))return;
    if(name==='play'||name==='next'||name==='resume')arrow(x-1,y,'play',col,6);
    else if(name==='pause'){rect(x-6,y-6,4,12,col);rect(x+2,y-6,4,12,col);}
    else if(name==='levels'){
      for(let u=-1;u<=0;u++)for(let v=-1;v<=0;v++)rect(x+u*7+1,y+v*7+1,5,5,col);
    }else if(name==='mail'){
      rect(x-8,y-5,17,12,col);
      for(let d=-7;d<=7;d++)rect(x+d,y+1-floor(abs(d)*.68),1,2,'#ad2d52');
      Art.symbol(c,'heart',x+1,y+3,0,.66);
    }else if(name==='shop'){
      rect(x-7,y-3,14,10,col);rect(x-4,y-1,8,5,ink);
      rect(x-8,y-6,16,5,col);
      for(let d=-6;d<=3;d+=4)rect(x+d,y-6,2,5,'#d74156');
    }else if(name==='home'){
      for(let i=0;i<7;i++)rect(x-i-1,y-7+i,3+2*i,1,col);
      rect(x-6,y-1,13,8,col);rect(x-1,y+2,3,5,ink);
    }else if(name==='lock'){
      box(x-5,y-7,10,11,col);rect(x-3,y-5,6,7,ink);rect(x-7,y-1,14,9,col);rect(x-1,y+1,2,4,ink);
    }else if(name==='retry'){
      rect(x-5,y-6,9,3,col);rect(x-7,y-4,3,8,col);rect(x+4,y-4,3,5,col);
      rect(x-5,y+3,10,3,col);rect(x+4,y+1,3,3,col);arrow(x-4,y-5,'left',col,4);
    }else if(name==='sound'||name==='silent'){
      rect(x-7,y-3,4,6,col);
      for(let i=0;i<5;i++)rect(x-5+i,y-3-i,1,6+2*i,col);
      if(name==='silent'){
        for(let i=-3;i<=3;i++){rect(x+4+i,y+i,2,2,col);rect(x+4-i,y+i,2,2,col);}
      }else{
        rect(x+2,y-3,2,6,col);rect(x+6,y-4,2,8,col);rect(x+5,y-6,2,3,col);rect(x+5,y+3,2,3,col);
      }
    }else if(name==='settings'){
      box(x-6,y-6,13,13,col);
      rect(x-2,y-8,5,17,col);rect(x-8,y-2,17,5,col);
      for(const u of [-1,1])for(const v of [-1,1])rect(x+5*u-1,y+5*v-1,3,3,col);
      box(x-3,y-3,7,7,ink,2);
    }else if(name==='threeD'){
      for(let i=-8;i<=8;i++){
        const h=round(abs(i)*.5);
        rect(x+i,y-9+h,1,2,col);rect(x+i,y-h,1,2,col);rect(x+i,y+8-h,1,2,col);
      }
      for(const d of [-8,0,8])rect(x+d,y-(d?5:0),2,10,col);
    }else if(name==='graphics'){
      box(x-9,y-7,18,14,col);rect(x-7,y-5,14,10,ink);
      for(let i=0;i<=5;i++)rect(x-3-i,y-1+i,1+2*i,1,col);
      rect(x+2,y-4,3,3,col);
      rect(x+3,y+2,4,3,col);
    }else if(name==='vibration'){
      box(x-5,y-8,11,17,col);rect(x-3,y-6,7,11,ink);rect(x,y+6,1,1,ink);
      for(const d of [-1,1]){
        rect(x+d*8,y-4,1,9,col);
        rect(x+d*10,y-2,1,5,col);
      }
    }else if(name==='close'){
      for(let i=-5;i<6;i++){rect(x+i-1,y+i-1,3,3,col);rect(x-i-1,y+i-1,3,3,col);}
    }else if(name==='help')text('?',x,y,2,col,null);
  }
  function button(id,x,y,w,h,palette,caption,icon,size=2){
    const press=down.has(id);
    buttons.push({id,x,y,w,h:h+4});
    plate(x,y,w,h,palette,press);
    const cy=y+(press?1:-1),color=palette==='orange'?ink:white;
    if(icon){
      const ax=caption?x-round(caption.length*size*3)-5:x;
      drawIcon(icon,ax,cy+1,ink);
      drawIcon(icon,ax,cy-1,color);
    }
    if(caption)text(caption,x+(icon?10:0),cy,size,color,color===ink?'#ffd952':ink);
  }
  function begin(ctx,active){
    c=ctx;buttons=[];down=active;
  }
  function wallet(x,y,coins){
    const n=String(coins),span=Math.max(43,n.length*6+26);
    box(x-span,y-10,span,20,ink);
    box(x-span+2,y-8,span-4,16,'#263f65');
    Art.symbol(c,'coin',x-span+10,y,0,.8);
    text(n,x-floor((span-16)/2),y,1,'#ffe373');
  }
  function lantern(x,y){
    rect(x-3,y-7,7,15,ink);box(x-6,y-6,13,12,ink);
    box(x-5,y-5,11,10,'#e13846');box(x-3,y-5,7,10,'#ff8624');
    rect(x-1,y-4,3,8,'#fff57a');rect(x-3,y-6,7,1,'#ffce56');
    rect(x,y+7,1,2,'#ffcc43');rect(x-1,y+9,3,2,'#ff5a48');
  }
  function title(w,time,data){
    const x=floor(w*.5);
    const bob=round(sin(time*2)*2);
    Detail.draw(c,logo,x-115,bob);
    for(let i=0;i<6;i++){
      const X=[-98,92,-104,103,-63,74][i];
      const Y=[29,23,93,84,10,113][i];
      const k=round(1.5+sin(time*3+i*2)*2);
      if(k>0)Art.sparkle(c,x+X,Y+bob,k,i%2?'#fff693':'#ffffff');
    }
    box(x-48,115,96,19,ink);
    box(x-46,117,92,15,'#a8305b');
    rect(x-43,117,86,1,'#ff88a2');
    text('KoZay',x-19,124,1,'#fff3ab');
    Art.symbol(c,'heart',x+6,125,0,1.2);
    text('MaK',x+25,124,1,'#fff3f6');
    button('play',x,152,120,27,'orange','PLAY','play',2);
    button('levels',x,185,160,27,'aqua','WORLD MAP',null,2);
    const ly=down.has('levels')?185:183;
    lantern(x-67,ly);lantern(x+67,ly);
    if(window.PikoBluetooth){
      button('friends',x-44,218,114,27,'blue','2 PLAYERS',null,1);
      const y=down.has('friends')?219:217;
      Art.symbol(c,'heart',x-84,y,0,1);Art.symbol(c,'heart',x-4,y,0,1);
      button('shop',x+60,218,82,27,'rose','SHOP','shop',2);
    }else button('shop',x,218,104,27,'rose','SHOP','shop',2);
    button('sound',w-24,22,27,26,'blue',null,data.sound?'sound':'silent');
    const wide=w>=452;
    button('settings',w-(wide?59:24),wide?22:57,27,26,'aqua',null,'settings');
    button('help',24,22,27,26,'blue',null,'help');
    button('mail',w>=335?59:24,w>=335?22:57,27,26,'rose',null,'mail');
    if(w>=393)wallet(w-(wide?80:45),22,data.wallet);
  }
  function hud(g,w,sound,actor=g){
    box(9,9,128,22,ink);box(11,11,124,18,'#284669');
    const fire=actor.form==='fire',mini=actor.form==='mini';
    box(11,11,48,18,fire?'#b33343':mini?'#256289':'#196356');
    text(actor.form.toUpperCase(),35,20,1,fire?'#ffef82':white);
    rect(60,13,1,14,'#142b4d');rect(96,13,1,14,'#142b4d');
    Art.symbol(c,'coin',70,20,0,.85);text(g.coins<10?'0'+g.coins:g.coins,85,20);
    Art.symbol(c,'star',105,20,0,.72);text(g.stars+'/3',123,20);
    let offset=10;
    for(const id of Progress.powerIds){
      const remaining=actor.powers[id];
      if(!(remaining>0))continue;
      const shield=id==='shield',span=shield?19:34;
      box(offset,34,span,17,ink);Powers.token(c,id,offset+9,43,.83);
      if(!shield)text(Math.ceil(remaining),offset+25,42,1,Powers.tint[id]);
      offset+=span+2;
    }
    const boss=g.boss;
    const x=Math.max(floor(w/2),199);
    if(boss&&boss.active&&boss.hp>0){
      const x0=w>=361?x:floor(w/2)+31;
      const wide=w>=361?96:76;
      box(x0-wide/2,7,wide,26,ink);
      text(Combat.bossName(boss),x0,15,1,boss.fury?'#ff9967':'#ffe18d');
      rect(x0-wide/2+5,23,wide-10,5,'#602b48');
      const bar=Math.ceil((wide-10)*boss.hp/boss.maxHp);
      rect(x0-wide/2+5,23,bar,5,boss.fury?'#f65619':'#ee3d5d');
      rect(x0-wide/2+5,23,bar,2,boss.fury?'#ffd341':'#ff9088');
      for(let i=1;i<boss.maxHp;i++)
        rect(x0-wide/2+5+round((wide-10)*i/boss.maxHp),23,1,5,ink);
    }else{
      const code=Progress.stageCode(g.level.index);
      const name=g.inVault?g.level.name:code+' - '+g.level.name;
      const span=w-137-75;
      const fits=span>=122;
      const cx=round((137+w-75)/2),half=fits?57:26;
      box(cx-half,10,half*2,19,ink);box(cx-half+2,12,half*2-4,15,'#284669');
      text(fits?name:g.inVault?'VAULT':code,cx,19,1,white);
    }
    button('sound',w-58,21,26,25,'blue',null,sound?'sound':'silent');
    button('pause',w-23,21,26,25,'blue',null,'pause');
  }
  function touch(w,input,portal,ready){
    const rx=w-98,ry=210+(input.shoot?2:0);
    target('shoot',rx,210,46,46);
    c.save();c.globalAlpha=ready?1:.82;
    if(Detail.enabled)InterfaceArt.pad(c,rx,ry,ready?'fire':'lock',input.shoot);
    else{
      box(rx-22,ry-22,45,47,ink,6);box(rx-20,ry-20,41,41,ready?'#ffe481':'#cbdce8',5);
      box(rx-18,ry-18,37,37,ready?(input.shoot?'#98203e':'#d23b37'):'#254062',5);
    }
    if(ready)Combat.shot(c,{kind:'fire',x:rx+2,y:ry-6,vx:1},0,input.shoot?.1:0);
    else drawIcon('lock',rx,ry-7,'#bbcfdf');
    text('SHOOT',rx,ry+8,1,white);
    c.restore();
    if(portal)button('enter',floor(w/2),211,65,27,'rose','ENTER','play',1);
    for(const [name,x,y] of [['left',36,211],['right',88,211],['jump',w-42,207]]){
      const jump=name==='jump',pressed=input[name],s=jump?23:20;
      if(Detail.enabled){
        c.save();c.globalAlpha=pressed?1:.91;
        InterfaceArt.pad(c,x,y+(pressed?2:0),name,pressed);
        c.restore();continue;
      }
      const fill=jump?'#ffae18':'#193755';
      c.save();c.translate(x,y+(pressed?2:0));
      c.globalAlpha=pressed?1:.82;
      for(const [offset,col,dy] of [[1,ink,2],[0,ink,0],[-2,white,0],[-4,fill,0]]){
        const radius=s+offset;
        if(jump){
          for(let j=-radius;j<=radius;j++){
            let a=round(Math.sqrt(radius*radius-j*j));
            rect(-a,j+dy,2*a+1,1,col);
          }
        }else{
          rect(-radius+4,-radius+dy,2*radius-7,2*radius+1,col);
          rect(-radius,-radius+4+dy,2*radius+1,2*radius-7,col);
          rect(-radius+2,-radius+2+dy,2*radius-3,2*radius-3,col);
        }
      }
      if(pressed)c.globalAlpha=.66;
      arrow(0,1,name,jump?'#b34d0c':'#08182b',jump?12:10);
      arrow(0,-1,name,white,jump?12:10);
      c.restore();
    }
  }
  function rise(w,t){
    const span=Math.min(200,w/2-12);
    for(let i=0;i<18;i++){
      const u=(t*.31+i*.37)%1;
      const lane=i%2?1:-1;
      const x=w/2+lane*(136+(span-136)*(i*7%17)/17+sin(t*2+i*6)*6);
      c.globalAlpha=Math.min(1,u*8,(1-u)*4);
      Art.symbol(c,'heart',x,244-u*255,0,.67+(i%3)*.27);
    }
    c.globalAlpha=1;
  }
  function setting(x,y,id,caption,on){
    target(id,x,y,222,35);
    const cy=y+(down.has(id)?1:0);
    box(x-111,cy-17,222,34,ink);
    box(x-109,cy-15,218,30,down.has(id)?'#203d59':'#254564');
    const icon=id==='sound'&&!on?'silent':id;
    drawIcon(icon,x-92,cy,on?'#8ef6ee':'#aec3ce');
    text(caption,x-71+caption.length*6,cy,2,white);
    // A moving thumb and an explicit label keep the state legible without color.
    const sx=x+72;
    plate(sx,cy-1,61,25,on?'green':'muted',false);
    const knob=sx+(on?17:-17);
    box(knob-8,cy-9,17,17,ink);
    box(knob-7,cy-8,15,14,white);
    rect(knob-5,cy+4,11,2,'#acc8d3');
    text(on?'ON':'OFF',sx+(on?-9:9),cy-2,1,white);
  }
  function panel(w,mode,id,g,save,t,guest=false){
    const x=floor(w/2),clear=mode==='won',guide=mode==='guide',help=mode==='help'||mode==='powers'||guide;
    const final=id===Progress.total-1;
    rect(0,0,w,240,'#0b123193');
    if(clear)rise(w,t);
    if(mode==='settings'){
      box(x-131,5,262,231,ink);box(x-129,7,258,224,'#5088a3');
      box(x-127,9,254,220,'#203956');box(x-123,13,246,212,'#294c6b');
      drawIcon('settings',x-103,29,'#9eedff');
      text('SETTINGS',x,29,2,'#ffdf53');
      button('close',x+104,29,26,25,'blue',null,'close');
      setting(x,64,'vibration','VIBRATION',save.vibration);
      setting(x,100,'sound','SOUND',save.sound);
      setting(x,136,'graphics','HD MODE',save.hd);
      setting(x,172,'threeD',Stage.unavailable()?'NO WEBGL2':'3D MODE',save.threeD&&!Stage.unavailable());
      button('done',x,207,105,27,'orange','DONE');
      for(const d of [-1,1])Art.symbol(c,'heart',x+78*d,207,0,1.22);
      return;
    }
    box(x-131,22,262,201,ink);box(x-129,24,258,194,'#5088a3');
    box(x-127,26,254,190,'#203956');box(x-123,30,246,182,'#294c6b');
    if(mode==='pause'&&!g.partner)button('settings',x+105,48,27,26,'aqua',null,'settings');
    const heading=({pause:'PAUSED',help:'HOW TO PLAY',powers:'POWER UPS',guide:'TRAIL GUIDE',
      won:final?'TRAIL CLEAR!':'LEVEL '+(id+1)+' CLEAR!'})[mode];
    if(!help||save.englishHelp)text(heading,x,help?46:50,2,'#ffdf53');
    if(help){
      const power=mode==='powers';
      button('close',x+108,43,26,25,'blue',null,'close');
      button('language',x-105,43,32,25,'aqua',save.englishHelp?'MY':'EN',null,1);
      const lines=guide?['HIT CRACKED BRICKS FROM BELOW','CATCH A MANGO TO GROW','FIND A FIRE BERRY TO SHOOT','ONLY SOME BRICKS HIDE FRUIT','TAP ENTER AT THE GATE','EXIT THE VAULT ON THE RIGHT']:
        power?['BLOCK ONE BOSS HIT','ATTRACT NEARBY COINS','TAP AGAIN IN MIDAIR','FIRE STRAIGHT WITH SHOOT OR X','10S FAST FIRE + BOSS GUARD','STOMP OR SHOOT BOSSES']:
        ['MOVE LEFT OR RIGHT','HIT CRACKED BRICKS FROM BELOW','CATCH A MANGO TO GROW','FIND A FIRE BERRY TO SHOOT','A BITE TURNS YOU MINI','BITTEN AS MINI? LEVEL RESETS'];
      for(let i=0;i<6;i++){
        const y=68+20*i;
        if(guide){
          if(i===0)Lanterns.secretIcon(c,x-90,y,.85);
          if(i===1||i===2)Powers.token(c,i===1?'grow':'fire',x-90,y);
          if(i===3){
            for(const d of [-1,1])for(const v of [-1,1]){
              rect(x-93+d*4,y-2+v*3,7,5,'#cd6947');rect(x-93+d*4,y-2+v*3,7,1,'#ffc074');
            }
          }
          if(i===4)lantern(x-90,y);
          if(i===5)arrow(x-90,y,'right','#64fbbb',7);
        }else if(power){
          if(i<5)Powers.token(c,Progress.powerIds[i],x-90,y);
          else drawIcon('lock',x-90,y,'#ffa358');
        }else{
          if(i===0){arrow(x-97,y,'left',white,6);arrow(x-82,y,'right',white,6);}
          if(i===1)Lanterns.secretIcon(c,x-90,y,.85);
          if(i===2||i===3)Powers.token(c,i===2?'grow':'fire',x-90,y);
          if(i===4)Sprites.bug(c,x-90,y+8,1,'walk',0);
          if(i===5)drawIcon('retry',x-90,y,'#64fbbb');
        }
        if(save.englishHelp)text(lines[i],x+16,y);
      }
      if(guide)button('levels',x,193,116,24,'aqua','WORLD MAP','levels',1);
      else button(power?'help':'powers',x,193,116,24,'aqua',power?'CONTROLS':'POWER UPS',null,1);
      return;
    }
    const starY=clear?90:103, coinY=clear?114:130, buttonY=clear?183:174;
    text(Progress.stageCode(id)+' - '+g.level.name,x,clear?67:74);
    for(let i=0;i<3;i++)Art.symbol(c,'star',x-36+36*i,starY,0,1.56,i>=g.stars);
    const coinX=clear?x-30:x;
    Art.symbol(c,'coin',coinX-24,coinY);text(g.coins+' / '+g.level.totalCoins,coinX+10,coinY);
    if(clear){
      box(x+16,coinY-8,48,16,ink);
      Art.symbol(c,'coin',x+25,coinY,0,.8);text('+'+(g.coins+g.bonus),x+45,coinY,1,'#ffdc52');
      box(x-115,128,230,30,'#193451');
      const pulse=1.46+sin(t*5)*.14;
      Art.symbol(c,'heart',x-102,143,0,pulse);
      // The requested stage dedication keeps its original spacing.
      text('I love you Ma K',x,142,2,'#ffb5d1');
      Art.symbol(c,'heart',x+102,143,0,pulse);
    }
    if(g.partner){
      button('leave',x-82,buttonY,60,33,'rose','LEAVE',null,1);
      if(guest){
        box(x-43,buttonY-12,153,24,ink);
        text('WAITING FOR HOST',x+33,buttonY,1,'#ffe67c');
        return;
      }
      button('retry',x+94,buttonY,33,33,'aqua',null,'retry');
      button(clear?'next':'resume',x+12,buttonY,114,33,'orange',
        clear?(final?'FINALE':'NEXT'):'RESUME','play');
      return;
    }
    button('levels',x-86,buttonY,36,34,'aqua',null,'levels');
    button('retry',x+86,buttonY,36,34,'aqua',null,'retry');
    const next=final?'FINALE':'NEXT';
    button(clear?'next':'resume',x,buttonY,117,34,clear&&final?'rose':'orange',clear?next:'RESUME','play');
  }
  function target(id,x,y,w,h){buttons.push({id,x,y,w,h});}
  return {begin,title,hud,touch,text,panel,targets:()=>buttons,target,button,wallet,rect,box,plate,arrow,drawIcon,lantern,ink,white};
})();

