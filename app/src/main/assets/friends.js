// Co-op lobby and player markers. Paired-device names are painted as plain text.
const Friends=(()=>{
  'use strict';
  const {button,text,box,rect,ink,white}=UI;
  const {min,max,round,floor,sin,abs}=Math;
  const stageNames=[];
  const errors={
    unsupported:'BLUETOOTH UNAVAILABLE',permission:'ALLOW NEARBY DEVICES',
    off:'TURN ON BLUETOOTH',unpaired:'PAIR THE PHONES FIRST',
    connect:'CANNOT REACH HOST',timeout:'CONNECTION TIMED OUT',
    version:'UPDATE THE GAME ON BOTH PHONES',settings:'OPEN BLUETOOTH SETTINGS',
    overflow:'CONNECTION TOO SLOW',sync:'GAME OUT OF SYNC',disconnected:'CONNECTION LOST'
  };
  function plain(ctx,name,x,y,maxWidth=208,color=white){
    ctx.save();ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;
    // Device names can use non-Latin letters that are absent from the bitmap font.
    ctx.fillText(String(name||'Phone').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,45),
      x,y,maxWidth);
    ctx.restore();
  }
  function bt(ctx,x,y,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=white;ctx.lineWidth=1.65;
    ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(4,4);
    ctx.lineTo(0,8);ctx.lineTo(0,-8);ctx.lineTo(4,-4);ctx.lineTo(-4,4);
    ctx.stroke();ctx.restore();
  }
  function twins(ctx,x,t,data){
    for(const d of [-1,1]){
      const xx=x+d*62;
      box(xx-23,103,46,6,ink);box(xx-20,103,40,3,d<0?'#63f5e3':'#ffa2bb');
      ctx.save();ctx.translate(xx,103);ctx.scale(1.42,1.42);
      Sprites.hero(ctx,0,0,-d,'idle',t+d*.27,d<0?data.skin:'maK');ctx.restore();
      text(d<0?'P1  KoZay':'P2  MaK',xx,117,1,d<0?'#89fff4':'#ffb9d4');
    }
    for(let j=-2;j<=2;j++){
      if(j)Art.sparkle(ctx,x+j*13,83+round(sin(t*3+j)*2),1,j%2?'#88fbff':'#ffda74');
    }
    Art.symbol(ctx,'heart',x,83,0,1.6+.15*sin(t*4));
  }
  function draw(ctx,w,t,s,data){
    const x=floor(w/2),choose=s.screen==='choose',guest=s.role==='guest';
    rect(0,0,w,240,'#0b103a72');
    box(x-150,7,300,225,ink,6);box(x-148,9,296,219,'#6fafd1',6);
    box(x-145,12,290,213,'#284a71');box(x-142,15,284,207,'#1b3358');
    box(x-138,18,276,32,'#274773');
    bt(ctx,x-120,33,1.24);
    button(choose?'close':'cancel',x+119,32,28,26,'rose',null,'close');
    text('2 PLAYERS',x,32,2,'#ffe376');
    if(choose){
      twins(ctx,x,t,data);
      button('host',x-62,143,111,30,'orange','HOST',null,2);
      button('join',x+62,143,111,30,'rose','JOIN',null,2);
      text('PAIR BOTH PHONES BEFORE PLAYING',x,173,1,'#bfeaff');
      button('pair',x,199,183,26,'aqua','BLUETOOTH SETTINGS',null,1);
      bt(ctx,x-72,198,.77);bt(ctx,x+72,198,.77);
    }else if(s.screen==='devices'){
      text('SELECT THE HOST PHONE',x,64,1,'#ffdf79');
      const first=s.page*3;
      if(!s.devices.length){
        text('NO PAIRED PHONES FOUND',x,109);
        text('PAIR IN SETTINGS THEN TAP JOIN',x,129,1,'#bde8ff');
      }
      for(let i=0;i<3&&first+i<s.devices.length;i++){
        const y=90+33*i;
        button('peer'+(first+i),x,y,238,27,'blue');
        plain(ctx,s.devices[first+i].name,x-6,y-1,198);
        UI.arrow(x+102,y-1,'play','#ffd35b',5);
      }
      if(s.page){
        button('prev',x-115,199,30,26,'blue');
        UI.arrow(x-115,198,'left',white);
      }
      if(first+3<s.devices.length)button('more',x+115,199,30,26,'blue',null,'play');
      button('pair',x,199,182,26,'aqua','BLUETOOTH SETTINGS',null,1);
    }else if(s.screen==='ready'){
      text('CONNECTED',x,63,1,'#83ffe2');
      plain(ctx,s.peer,x,79);
      const stage='LEVEL '+(s.index+1);
      box(x-86,92,172,46,ink);box(x-84,94,168,42,'#24476d');
      text(stage,x,107,2,'#ffdf75');
      text(stageNames[s.index]||(stageNames[s.index]=PikoSim.levelData(s.index).name),x,126);
      if(!guest&&s.choices.length>1){
        for(const dir of [-1,1]){
          button(dir<0?'earlier':'later',x+dir*110,115,32,31,'blue');
          UI.arrow(x+dir*110,113,dir<0?'left':'right',white,7);
        }
      }
      text(guest?'P2  MaK':'P1  KoZay',x,153,1,guest?'#ffa9d3':'#72f6e7');
      if(guest&&!s.ready)button('ready',x,188,139,33,'rose','READY',null,2);
      else if(!guest&&s.ready)button('teamPlay',x,188,167,33,'orange','PLAY','play',2);
      else{
        Art.symbol(ctx,'heart',x,177,0,1+.2*sin(t*5));
        text(guest?'WAITING FOR HOST':'WAITING FOR PLAYER 2',x,201,1,'#ffdd7b');
      }
    }else if(s.screen==='error'){
      text('BLUETOOTH',x,80,2,'#ffa1b9');
      text(errors[s.reason]||errors.disconnected,x,108);
      text(s.reason==='permission'?'TRY AGAIN AND ALLOW ACCESS':'CHECK BOTH PHONES AND TRY AGAIN',x,129,1,'#a6dcff');
      button('cancelRetry',x,159,132,27,'orange','TRY AGAIN',null,1);
      button('pair',x,198,178,26,'aqua','BLUETOOTH SETTINGS',null,1);
    }else{
      twins(ctx,x,t,data);
      const waiting=s.screen==='waiting';
      text(waiting?'WAITING FOR MaK':s.screen==='query'?'PAIRED DEVICES':'CONNECTING',x,144,1,'#ffdc70');
      if(waiting)text('TAP JOIN ON THE SECOND PHONE',x,164);
      else if(s.peer)plain(ctx,s.peer,x,164);
      else for(let i=-2;i<=2;i++)box(x+i*11-2,163+round(2*sin(t*6-i)),5,5,'#92e8ff',1);
      button('cancelWait',x,198,119,27,'blue','CANCEL',null,1);
    }
  }
  function reconnect(ctx,w,t,session,g){
    const x=floor(w/2),link=session.recovery;
    const done=link.phase==='countdown',sync=link.phase==='sync';
    const heading=done?'CONNECTED!':sync?'SYNCING':'RECONNECTING';
    const info=link.reason==='off'?'TURN BLUETOOTH BACK ON':
      link.reason==='permission'?'ALLOW NEARBY DEVICES':
      link.reason==='unpaired'?'PAIR THE SAME PHONES AGAIN':'KEEP BOTH GAMES OPEN';
    rect(0,0,w,240,'#0a13318a');
    box(x-130,27,260,186,ink);box(x-128,29,256,180,done?'#52efc0':'#70bce4');
    box(x-125,32,250,174,'#213c63');
    text(heading,x,50,2,done?'#8cffd6':'#ffdc85');
    if(g){
      box(x-104,65,208,19,ink);
      text('LEVEL '+(session.index+1),x-66,74);
      Art.symbol(ctx,'star',x-12,74,0,.78);text(g.stars+'/3',x+9,74);
      Art.symbol(ctx,'coin',x+48,74,0,.84);text(g.coins,x+72,74);
    }else text('BLUETOOTH',x,74);
    for(let k=-4;k<=4;k++){
      if(abs(k)<=1)continue;
      const lit=done||floor(t*5)%5>=abs(k);
      box(x+k*13-2,111,5,5,lit?'#ffe66b':'#547ca5',1);
    }
    Sprites.hero(ctx,x-80,131,1,'idle',t,session.skin);
    Sprites.maK(ctx,x+80,131,-1,'idle',t+.3);
    box(x-17,95,34,35,ink);box(x-15,97,30,30,done?'#16846c':'#227ec7');
    if(done)text(link.seconds,x,112,2,white);
    else bt(ctx,x,112,1.24);
    text(done?'GET READY':sync?'RESTORING GAME':info,x,148,1,'#bbecff');
    button('leave',x,182,104,26,'rose','LEAVE',null,1);
  }
  function tags(view,cam,w,guest,input,g){
    const pair=[view.p,view.partner.p];
    const dx=pair[1].x-pair[0].x;
    if(!g.wait&&!g.partner.wait&&abs(dx)>PikoSim.duoGap-14){
      const left=pair[dx>0?0:1],right=pair[dx>0?1:0];
      const y=max(64,min(154,round((left.y+right.y)/2)-41));
      const mid=round((left.x+right.x)/2-cam);
      const outward=guest?dx>0?input.right:input.left:dx>0?input.left:input.right;
      const hold=outward&&abs(dx)>=PikoSim.duoGap-1;
      for(const d of [-1,1]){
        const x=mid+d*57;
        UI.arrow(x,y+1,d<0?'right':'left',ink,5);
        UI.arrow(x,y-1,d<0?'right':'left',d<0?'#68fff3':'#ff9fc1',5);
      }
      if(hold){
        box(mid-42,y-8,85,17,ink);
        text(guest?'WAIT FOR P1':'WAIT FOR P2',mid,y,1,'#ffdf6e');
      }
    }
    const together=abs(pair[0].x-pair[1].x)<28&&abs(pair[0].y-pair[1].y)<28;
    for(let i=0;i<2;i++){
      const p=pair[i],local=!!i===guest;
      const x=max(13,min(w-13,round(p.x-cam)+(together?(i?13:-13):0)));
      const y=max(48,min(189,round(p.y)-40));
      const color=i?'#ff98c2':'#6effea';
      box(x-10,y-6,21,13,ink);
      text(i?'P2':'P1',x,y,1,color);
      if(local)for(let k=0;k<4;k++)rect(x-4+k,y+7+k,9-2*k,1,color);
    }
  }
  return {draw,tags,reconnect};
})();
