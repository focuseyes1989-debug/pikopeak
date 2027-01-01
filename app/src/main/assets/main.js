(() => {
  'use strict';
  const {floor,round,min,max,sin,cos,abs,random}=Math;
  const screen=document.getElementById('game');
  const help=document.getElementById('help');
  const ctx=screen.getContext('2d',{alpha:false});
  const letter=document.getElementById('letter');
  let storage;
  try{storage=window.localStorage;}catch(_){}
  const data=Progress.load(storage);
  const save=()=>Progress.save(storage,data);
  save(); // Complete an old save import even if the player only opens the map.
  const shop={tab:0,slot:0};
  let shopFrom='title',storyFrom='title',settingsFrom='title',notice='',noticeTime=0,finaleTime=0,sceneTime=0;
  const signature='I love you MaK  —  KoZay';
  const letters={
    my:[
      ['KoZay ရေ၊','တောင်ဆယ်လုံးရဲ့ ဟိုဘက်မှာ','မီးပုံးအနီလေး ထွန်းပြီး စောင့်နေမယ်။','လမ်းမှာ ကြယ်လေးတွေ တွေ့ရင်','တို့နှစ်ယောက်အတွက် ဆုတောင်းပေးခဲ့နော်။','MaK'],
      ['MaK ရေ၊','တောင်ဆယ်လုံး ကျော်လာတဲ့လမ်းမှာ','ကြယ်တွေ့တိုင်း ဆုတစ်ခုပဲ တောင်းခဲ့တယ်။','နောက်တစ်ခါ ဒီခရီးကို သွားရင်','MaK ရဲ့လက်လေးကို တွဲပြီး သွားချင်တယ်။',signature],
      ['MaK ရေ၊','မီးပုံးလေးတွေ တစ်လုံးပြီးတစ်လုံး','လိုက်ရင်းနဲ့ ဒီအထိ ရောက်လာပြီ။','အိမ်အပြန်လမ်းကိုတော့','တို့နှစ်ယောက် လက်တွဲပြီး လျှောက်ရအောင်။',signature]
    ],
    en:[
      ['Dear KoZay,','Ten peaks away, I’ll be waiting','with a little red lantern.','When you see a star along the way,','make a wish for the two of us.','MaK'],
      ['Dear MaK,','I crossed all ten peaks and made','the same wish on every star.','The next time I walk this trail,','I want to hold your hand.',signature],
      ['Dear MaK,','I followed your lanterns','one by one until I found you.','Will you take my hand','and walk home with me?',signature]
    ]
  };

  let g=null,state='title',world,terrain,width=427,camera=0,time=0,elapsed=0;
  const tick=1/60;
  let flash=0,winTime=0,particles=[],previous=0,motion;
  const hands=new Map(),keys=new Set(),held=new Set();
  let input={},trailEnding=false;
  let helpFrom='title';
  clearInput();

  // Start decoding on the first gesture. Only one music loop is live at a time.
  const sounds=(()=>{
    let context,music,track='',decoded={};
    const levels={trail:.46,combat:.31,reunion:.74};
    function play(id,volume=1,rate=1){
      if(!data.sound||!context||!decoded[id]||document.hidden)return;
      const src=context.createBufferSource(),gain=context.createGain();
      src.buffer=decoded[id];src.playbackRate.value=rate;
      src.loop=!!levels[id];gain.gain.value=volume;
      src.connect(gain);gain.connect(context.destination);
      src.start();return src;
    }
    function sync(){
      if(!context)return;
      let wanted='';
      if(data.sound&&!document.hidden){
        if(state==='play')wanted=g.boss&&g.boss.active?'combat':'trail';
        if(state==='story'||state==='reply'||state==='ending')wanted='reunion';
      }
      if(music&&track!==wanted){music.stop();music=null;}
      if(wanted&&!music&&decoded[wanted]){
        music=play(wanted,levels[wanted]);track=wanted;
      }
    }
    function unlock(){
      if(!data.sound)return;
      try{
        if(!context){
          context=new (window.AudioContext||window.webkitAudioContext)();
          for(const id of Object.keys(window.PikoAudio)){
            const raw=atob(window.PikoAudio[id]),bytes=new Uint8Array(raw.length);
            for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
            context.decodeAudioData(bytes.buffer,buf=>{decoded[id]=buf;sync();},()=>{});
          }
        }
        if(context.state==='suspended')context.resume().catch(()=>{});
        sync();
      }catch(_){/* Keep the game playable if audio is unavailable. */}
    }
    function sleep(){if(context&&context.state==='running')context.suspend().catch(()=>{});}
    return {unlock,play,sync,sleep};
  })();

  function refreshScenery(){
    const menu=!g,level=menu?{index:9}:g.level;
    const theme=level.theme===undefined?level.index:level.theme;
    world=level.vault||level.index===11?
      (ctx,cam,t)=>Lanterns.vault(ctx,cam,width,t):Art.scene(theme,width,menu);
    terrain=Art.terrain(level,width,menu);
  }
  function resize(){
    width=min(640,max(320,round(240*innerWidth/innerHeight)));
    const scale=min(innerWidth/width,innerHeight/240);
    Detail.configure(data.hd,scale*(window.devicePixelRatio||1));
    const density=Detail.scale;
    screen.width=width*density;screen.height=240*density;
    ctx.setTransform(density,0,0,density,0,0);
    screen.style.imageRendering=data.hd?'auto':'pixelated';
    screen.style.width=round(width*scale)+'px';
    screen.style.height=round(240*scale)+'px';
    help.style.fontSize=(scale*10)+'px';
    help.style.top=(innerHeight/2-87*scale)+'px';
    help.style.width=(234*scale)+'px';
    letter.style.fontSize=(scale*9.1)+'px';
    letter.style.top=(innerHeight/2-64*scale)+'px';
    letter.style.width=(263*scale)+'px';
    ctx.imageSmoothingEnabled=false;
    refreshScenery();
    if(g)motion.camera=camera=targetCamera();
  }
  function clearInput(){
    if(state==='levels')TrailMap.snap();
    hands.clear();keys.clear();held.clear();
    input={left:false,right:false,jump:false,press:false,enter:false,shoot:false,shotPress:false};
  }
  function syncText(){
    help.hidden=!['help','powers','guide'].includes(state)||data.englishHelp;
    help.children[0].hidden=state!=='help';
    help.children[1].hidden=state!=='powers';
    help.children[2].hidden=state!=='guide';
    letter.hidden=state!=='story'&&state!=='reply';
    if(!letter.hidden){
      letter.lang=data.englishHelp?'en':'my';
      letter.textContent='';
      for(const line of letters[letter.lang][state==='reply'?(trailEnding?2:1):0]){
        const p=document.createElement('p');p.textContent=line;letter.appendChild(p);
      }
    }
  }
  function setState(s){
    clearInput();state=s;sceneTime=0;
    syncText();elapsed=s==='play'&&motion.player===g.p?motion.alpha*tick:0;
    previous=0;sounds.sync();
  }
  function home(mode='title'){
    if(g){
      g=null;motion=null;camera=0;particles=[];winTime=0;
      refreshScenery();
    }
    setState(mode);
  }
  function openMap(){
    if(g)TrailMap.open(g.level.index);
    else if(state==='title')TrailMap.open(Progress.continueIndex(data));
    home('levels');
  }
  function start(id,team=null){
    const carry=team?team.carry:Progress.takeCarry(data,id);
    const options=team?{duo:true,heart:team.heart,starter:team.starter}:
      {heart:data.owned.includes('heart'),starter:data.starter};
    g=new PikoSim.Game(id,gameEvent,options,carry);
    motion=new Motion.Track();
    camera=noticeTime=flash=winTime=0;particles=[];
    refreshScenery();setState('play');
    if(team){
      if(!Coop.guest()&&Progress.takeCarry(data,id))save();
      toast(Coop.guest()?'P2  MaK':'P1  KoZay',1.35);
    }else if(carry){
      save();
      if(g.form!=='mini')toast(g.form==='fire'?'FIRE KOZAY':'NORMAL KOZAY',1);
    }
    if(!team&&g.form==='mini')toast('SOME BRICKS HIDE FRUIT',2);
  }
  function pause(){
    if(Coop.active()&&state==='play'&&!g.won){Coop.pause();return;}
    if(state==='play')setState(g.won?'won':'pause');
    else clearInput();
  }
  function background(){
    pause();sounds.sleep();
  }
  function back(){
    if(Coop.back())return true;
    if(state==='title')return false;
    if(state==='play')pause();
    else if(state==='levels'&&TrailMap.compact())TrailMap.toggle();
    else if(state==='shop')setState(shopFrom);
    else if(state==='settings')setState(settingsFrom);
    else if(state==='story')setState(storyFrom);
    else if(state==='reply')setState('ending');
    else if(state==='powers')setState('help');
    else if(state==='help')setState(helpFrom);
    else if(state==='guide'||state==='ending'||g)openMap();
    else home();
    return true;
  }
  window.pikoPause=background;
  window.pikoBack=back;
  window.addEventListener('resize',resize);
  window.addEventListener('blur',background);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)background();else sounds.sync();});
  document.addEventListener('contextmenu',e=>e.preventDefault());

  function selectTab(tab){
    shop.tab=tab;
    shop.slot=max(0,Progress.catalogs[tab].findIndex(item=>Progress.equipped(data,item)));
  }
  function tapFeedback(){
    if(!data.vibration||document.hidden)return;
    try{
      if(window.PikoHaptics)window.PikoHaptics.tap();
      else if(navigator.vibrate)navigator.vibrate(10);
    }catch(_){/* A device without haptics still accepts the press. */}
  }
  function action(id){
    if(id==='threeD'){
      data.threeD=!data.threeD&&Stage.ready();
      save();
      return;
    }
    if(id==='graphics'){
      data.hd=!data.hd;save();
      resize();
      return;
    }
    if(id==='vibration'){
      data.vibration=!data.vibration;
      save();
      tapFeedback(); // Only preview on enable.
      return;
    }
    if(id==='enter'){
      if(g&&state==='play'&&g.canEnter())input.enter=true;
      return;
    }
    if(id==='sound'){
      data.sound=!data.sound;save();sounds.unlock();sounds.sync();
      if(data.sound)sounds.play('coin',.85);
      return;
    }
    sounds.play('coin',.65,1.32);
    if(Coop.handle(id))return;
    switch(id){
      case 'play':
        if(!data.intro){storyFrom=state;setState('story');}
        else start(Progress.continueIndex(data));
        break;
      case 'mail':storyFrom='title';setState('story');break;
      case 'settings':settingsFrom=state;setState('settings');break;
      case 'done':setState(settingsFrom);break;
      case 'begin':data.intro=true;save();start(Progress.continueIndex(data));break;
      case 'language':data.englishHelp=!data.englishHelp;save();syncText();break;
      case 'help':
        if(state!=='powers')helpFrom=state;
        setState('help');break;
      case 'powers':case 'guide':setState(id);break;
      case 'levels':openMap();break;
      case 'overview':TrailMap.toggle();break;
      case 'mapPrev':TrailMap.select(TrailMap.focus()-1);break;
      case 'mapNext':TrailMap.select(TrailMap.focus()+1);break;
      case 'mapPlay':{
        const index=TrailMap.focus();
        if(Progress.isOpen(data,index))start(index);
        else TrailMap.open(Progress.continueIndex(data));
        break;
      }
      case 'shop':shopFrom=state;selectTab(0);setState('shop');break;
      case 'buy':{
        const item=Progress.catalogs[shop.tab][shop.slot];
        const fresh=!data.owned.includes(item.id);
        if(Progress.purchase(data,item)){save();if(fresh)sounds.play('shine',.95);}
        break;
      }
      case 'home':home();break;
      case 'close':if(state==='powers')setState(helpFrom);else back();break;
      case 'pause':pause();break;
      case 'resume':setState('play');break;
      case 'retry':start(g.level.index);break;
      case 'next':
        if(g.level.index===Progress.total-1){
          trailEnding=true;
          finaleTime=0;setState('ending');
        }
        else start(g.level.index+1);
        break;
      case 'ending':case 'replay':case 'trailEnding':
        if(id!=='replay'){
          trailEnding=id==='trailEnding';
          if(state==='story')TrailMap.open(Progress.count-1);
        }
        if(trailEnding?data.trails.finished:data.finished){finaleTime=0;setState('ending');}
        break;
      case 'reply':if(finaleTime>=4)setState('reply');break;
      case 'return':setState('ending');break;
      default:
        if(state==='levels'&&/^level\d+$/.test(id)){
          const index=Number(id.slice(5));
          if(Progress.isOpen(data,index))start(index);
        }
        if(state==='levels'&&/^locked\d+$/.test(id))TrailMap.open(Number(id.slice(6)));
        if(state==='shop'&&/^tab[012]$/.test(id))selectTab(Number(id[3]));
        if(state==='shop'&&/^item[0-4]$/.test(id))shop.slot=Number(id[4]);
    }
  }

  function updateHands(){
    held.clear();
    for(const entry of hands.values())held.add(entry.id);
    const jump=keys.has('ArrowUp')||keys.has('KeyW')||keys.has('Space')||held.has('jump');
    if(jump&&!input.jump)input.press=true;
    input.jump=jump;
    input.left=keys.has('ArrowLeft')||keys.has('KeyA')||held.has('left');
    input.right=keys.has('ArrowRight')||keys.has('KeyD')||held.has('right');
    const shoot=held.has('shoot')||keys.has('KeyX')||keys.has('KeyF');
    if(shoot&&!input.shoot&&state==='play'){
      if(g.inVault)toast('SAFE ZONE',.85);
      else if(localActor().form==='fire')input.shotPress=true;
      else toast(localActor().form==='mini'?'FIND A HIDDEN MANGO':'FIND A HIDDEN FIRE BERRY',1.1);
    }
    input.shoot=shoot;
  }
  window.addEventListener('keydown',e=>{
    if(!['KeyW','KeyA','KeyD','KeyS','KeyT','KeyP','KeyM','KeyR','Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyX','KeyF','Escape','Home','End','KeyZ'].includes(e.code)&&!/^Digit[0-9]$/.test(e.code))return;
    e.preventDefault();
    if(e.repeat)return;
    sounds.unlock();
    if(state==='play'&&['ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD','KeyW','Space','KeyX','KeyF'].includes(e.code))tapFeedback();
    if(e.code==='KeyM'){action('sound');return;}
    if(e.code==='KeyT'&&['title','levels'].includes(state)){
      TrailMap.open(Progress.continueIndex(data));
      setState('levels');return;
    }
    if(state==='play'&&(e.code==='ArrowDown'||e.code==='KeyS'||e.code==='Enter'&&g.canEnter())){
      action('enter');return;
    }
    if(e.code==='Escape'||e.code==='KeyP'){
      if(state==='pause')action('resume');else back();
      return;
    }
    if(state==='levels'){
      if(e.code.startsWith('Digit')){action('level'+(Number(e.code[5])+9)%10);return;}
      if(e.code==='ArrowLeft'||e.code==='ArrowRight'){action(e.code==='ArrowLeft'?'mapPrev':'mapNext');return;}
      if(e.code==='Home'||e.code==='End'){TrailMap.select(e.code==='Home'?0:Progress.total-1,true);return;}
      if(e.code==='KeyZ'){action('overview');return;}
    }
    if(g&&['won','play','pause'].includes(state)&&e.code==='KeyR'){action('retry');return;}
    if(e.code==='Enter'||e.code==='Space'&&state!=='play'){
      action(({title:'play',pause:'resume',levels:'mapPlay',help:'powers',powers:'close',won:'next',
        guide:'close',story:'begin',ending:'reply',reply:'return',shop:'close',settings:'close'})[state]||'pause');
      return;
    }
    if(state==='play'){keys.add(e.code);updateHands();}
  });
  window.addEventListener('keyup',e=>{keys.delete(e.code);updateHands();});

  function point(e){
    const bounds=screen.getBoundingClientRect();
    return {x:(e.clientX-bounds.left)*width/bounds.width,y:(e.clientY-bounds.top)*240/bounds.height};
  }
  function buttonAt(pt){
    const buttons=UI.targets();
    const within=margin=>t=>abs(pt.x-t.x)<=t.w/2+margin&&abs(pt.y-t.y)<=t.h/2+margin;
    return buttons.find(within(0))||buttons.find(within(4));
  }
  function controlAt(pt){
    if(state!=='play'||pt.y<153)return '';
    if(pt.x<min(width*.4,150))return pt.x<62?'left':'right';
    if(pt.x>width-73)return 'jump';
    return '';
  }
  function press(e){
    const p=point(e),button=buttonAt(p);
    const id=button?button.id:controlAt(p);
    if(id&&id!=='vibration')tapFeedback();
    sounds.unlock();
    const road=state==='levels'&&!TrailMap.compact()&&p.y>35&&p.y<202;
    if(state==='levels'&&hands.size)return;
    hands.set(e.pointerId,{id,button:!!button,road,x:p.x});
    updateHands();
  }
  function move(e){
    const which=hands.get(e.pointerId),pt=point(e);
    if(e.pointerType==='mouse')screen.style.cursor=buttonAt(pt)||controlAt(pt)?'pointer':'default';
    if(!which)return;
    if(which.road){
      if(which.drag===undefined&&abs(pt.x-which.x)>5){
        which.drag=TrailMap.offset(width);
        which.id='';which.button=false;updateHands();
      }
      if(which.drag!==undefined)TrailMap.pan(which.drag+which.x-pt.x,width);
      return;
    }
    if(which.button)return;
    const control=controlAt(pt);
    if(which.id!==control){which.id=control;updateHands();}
  }
  function release(e){
    const which=hands.get(e.pointerId);
    if(!which)return;
    hands.delete(e.pointerId);updateHands();
    if(which.drag!==undefined){TrailMap.snap();return;}
    if(which.button&&which.id!=='shoot'&&e.type==='pointerup'){
      const end=buttonAt(point(e));
      if(end&&end.id===which.id)action(end.id);
    }
  }
  screen.addEventListener('wheel',e=>{
    if(state!=='levels'||e.ctrlKey)return;
    e.preventDefault();
    const delta=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY;
    if(delta)TrailMap.select(TrailMap.focus()+Math.sign(delta));
  },{passive:false});
  if(window.PointerEvent){
    screen.addEventListener('pointerdown',e=>{
      e.preventDefault();
      screen.setPointerCapture(e.pointerId);
      press(e);
    });
    screen.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(type,release);
  }else{
    // Early Android 7 WebViews only expose Touch Events.
    const dispatch=(fn,type)=>e=>{
      e.preventDefault();
      for(let i=0;i<e.changedTouches.length;i++){
        const pt=e.changedTouches[i];
        fn({pointerId:pt.identifier,clientX:pt.clientX,clientY:pt.clientY,type});
      }
    };
    screen.addEventListener('touchstart',dispatch(press,'pointerdown'),false);
    screen.addEventListener('touchmove',dispatch(move,'pointermove'),false);
    screen.addEventListener('touchend',dispatch(release,'pointerup'),false);
    screen.addEventListener('touchcancel',dispatch(release,'pointercancel'),false);
  }

  function burst(x,y,count,palette,speed,life=.48){
    for(let n=0;n<count;n++){
      const a=random()*Math.PI*2,v=(random()*.85+.15)*speed;
      particles.push({x,y,vx:v*cos(a),vy:v*sin(a)-v*.54,
        life:life*(random()*.6+.4),col:palette[n%palette.length],sz:random()<.28?2:1});
    }
  }
  function localActor(){return g.partner&&Coop.guest()?g.partner:g;}
  function gameEvent(name,x,y,actor=0){
    const who=actor===1&&g.partner?g.partner:g;
    const gold=['#fffede','#ffed45','#ff9c0c'],dust=['#ffffff','#ffc880','#e3f370'];
    if(Progress.powerIds.includes(name)){
      sounds.play('shine',.9,1.1);burst(x,y,19,[Powers.tint[name],'#fffdcf'],78,.6);
      toast(({fire:'SHOOT READY!',wings:'DOUBLE JUMP',shield:'SHIELD',thunder:'THUNDER',magnet:'MAGNET'})[name]);
      return;
    }
    switch(name){
      case 'vaultIn':case 'vaultOut':
        refreshScenery();camera=targetCamera();particles=[];flash=0;
        sounds.play('shine',1.15,g.inVault?1.25:.9);
        burst(x,y-14,26,['#fffddd','#ffa9db','#70f3ff'],81,.72);
        toast(g.inVault?'HEART VAULT':'BACK ON THE TRAIL',1);
        break;
      case 'bump':
        sounds.play('bump',.72,1.25);
        burst(x,y-8,7,gold,46,.3);
        break;
      case 'secret':
        toast('SECRET!',.8);
        burst(x,y-9,9,gold,57,.41);
        break;
      case 'break':
        sounds.play('bump',1.3,.75);
        burst(x,y,12,['#ffcf87','#eb7d47','#9f4146'],78);
        for(const d of [-1,1])for(const up of [0,1]){
          particles.push({x:x+d*5,y:y-up*8,vx:d*(42+up*16),vy:-68-up*42,
            life:.57,chunk:true});
        }
        break;
      case 'double':sounds.play('jump',.65,1.9);burst(x,y,11,['#fff','#89deff'],62);break;
      case 'block':sounds.play('bump',.88,1.25);burst(x,y,14,['#fff','#39cdff'],68);break;
      case 'shoot':sounds.play('jump',.24,2.5);burst(x+who.p.face*10,y,4,gold,37,.14);break;
      case 'boss':sounds.sync();toast('STOMP OR SHOOT!',.75);break;
      case 'fury':
        sounds.play('bump',1.16,.58);burst(x,y,21,['#ff5e38','#ffe698'],66);
        toast('PHASE 2!',.94);break;
      case 'guard':
        sounds.play('bump',.45,1.72);burst(x,y,7,['#beeaff','#7dd8ff','#fff'],50,.22);break;
      case 'bossHit':sounds.play('bump',1.35,.71);burst(x,y,21,gold,69);break;
      case 'bossWin':
        sounds.play('shine',1.38);burst(x,y,55,gold,120,1.25);toast('GATE OPEN!');sounds.sync();break;
      case 'jump':sounds.play('jump',.68,1.55);burst(x,y,6,dust,30,.28);break;
      case 'land':burst(x,y,5,dust,32,.23);break;
      case 'spring':sounds.play('jump',.75,.88);burst(x,y-10,12,gold,62);break;
      case 'coin':sounds.play('coin',1.6,1+(g.coins%4)*.09);burst(x,y,9,gold,47);break;
      case 'grow':case 'heart':
        if(who.form==='normal')toast(g.partner?'TEAM POWER UP':'NORMAL KOZAY',.8);
        sounds.play('shine',.9,1.35);burst(x,y,16,gold,61,.36);break;
      case 'star':sounds.play('shine',1.32);burst(x,y,21,gold,70,.65);break;
      case 'checkpoint':sounds.play('shine',1,.84);burst(x,y,24,['#ffffff','#13ffb8'],65);toast('CHECKPOINT!');break;
      case 'stomp':sounds.play('bump',1.1,1.5);burst(x,y,15,['#cfacff','#fff','#7d56ff'],51);break;
      case 'hurt':
        sounds.play('bump',1.6,.82);flash=.24;burst(x,y,12,['#fb3951','#ffd484'],60);
        noticeTime=0;
        if(!who.wait&&who===localActor())toast('BACK TO MINI',1);
        break;
      case 'restart':
        clearInput();camera=targetCamera();particles=[];flash=0;
        toast('LEVEL RESTART',1);sounds.sync();break;
      case 'respawn':camera=targetCamera();particles=[];burst(x,y,18,dust,54);sounds.sync();break;
      case 'win':
        g.bonus=Progress.finish(data,g.level.index,g.stars,g.coins,g.partner?g.teamCarry():g);save();
        sounds.play('shine',1.6,.84);winTime=.9;
        burst(x,y,96,['#ffb620','#ff4371','#fff','#84ff75','#5fe0fa'],133,1.3);break;
    }
  }
  function toast(label,duration=1.3){notice=label;noticeTime=duration;}
  function targetCamera(){
    const lead=g.partner?(g.p.x+g.partner.p.x)/2:g.p.x;
    if(g.partner){
      // Keep both players on screen even as one enters a boss arena.
      const left=min(g.p.x,g.partner.p.x),right=max(g.p.x,g.partner.p.x);
      const focus=g.boss?.active?g.level.goal-width*.88:lead-width*.42;
      return max(0,right-width+34,min(left-34,g.level.goal-width*.61,focus));
    }
    if(g.boss&&g.boss.active){
      // Keep the whole fight in view on wide phones. Track the hero on small displays.
      return width>=415?g.level.goal-width*.88:min(g.level.goal-width*.9,lead-width*.27);
    }
    return max(0,min(g.level.goal-width*.61,lead-width*.35));
  }
  function advance(a,b){
    motion.before(g,camera);
    g.step(tick,a,b);
    camera+=(targetCamera()-camera)*.155;
    if(motion.advance(g,tick))
      burst(g.p.x-g.p.face*7,g.p.y,2,['#e6ed64','#fff4c7'],20,.22);
  }
  function step(dt){
    time+=dt;sceneTime+=dt;
    if(state==='levels')TrailMap.step(dt);
    if(state==='ending')finaleTime+=dt;
    if(state!=='play')return;
    if(g.partner){
      if(!g.won)Coop.update(input);
      if(!g||state!=='play')return;
    }else{
      advance({axis:Number(input.right)-Number(input.left),jump:input.jump,press:input.press,
        shoot:input.shoot||input.shotPress,enter:input.enter});
      input.press=input.enter=input.shotPress=false;
    }
    for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.chunk?710:140);}
    if(particles.length)particles=particles.filter(p=>p.life>0);
    if(noticeTime>0)noticeTime-=dt;
    if(flash>0)flash-=dt;
    if(winTime>0){winTime-=dt;if(winTime<=0)setState('won');}
  }
  function drawTitle(){
    const edge=round(width*.305);
    const size=width<370?1.65:2;
    if(data.threeD&&Stage.ready())Stage.title(ctx,width,time,data,size);
    else{
      ctx.drawImage(terrain,0,0);
      ctx.save();ctx.translate(edge-40,173);ctx.scale(size,size);
      Sprites.hero(ctx,0,0,1,'idle',time,data.skin);ctx.restore();
      ctx.save();ctx.translate(round(width*.72)+36,189);ctx.scale(size,size);
      Sprites.maK(ctx,0,0,-1,'idle',time+.4);ctx.restore();
      if(data.pip)Powers.bird(ctx,edge-71,110,1,time,1.5);
    }
    UI.title(width,time,data);
  }
  // Project the shadow onto the closest surface under the feet. Gaps stay open.
  function shadow(cam,p,form=g.form){
    let floorY=Infinity;
    for(const f of g.level.platforms){
      if(f.y<p.y||f.y>=floorY)continue;
      const x=f.moving?motion.at(f).x:f.x;
      if(p.x>=x&&p.x<x+f.w)floorY=f.y;
    }
    for(const b of g.level.blocks||[]){
      if(b.broken||b.solid===false||b.y<p.y||b.y>=floorY)continue;
      if(p.x>=b.x&&p.x<b.x+20)floorY=b.y;
    }
    const height=(floorY-p.y)/110;
    if(height>=1)return;
    const r=(form==='mini'?8.5:12)*(1-height*.54);
    ctx.globalAlpha=1-height;
    ctx.fillStyle='#14203e66';
    if(Detail.enabled){
      ctx.beginPath();
      ctx.ellipse(Detail.snap(p.x-cam),floorY-.4,r,1.9-height,0,0,2*Math.PI);
      ctx.fill();
    }else ctx.fillRect(round(p.x-cam-r),floorY-1,round(r*2),2);
    ctx.globalAlpha=1;
  }
  function drawFlat(cam,{p,t,rig,partner},costume,guest){
    const L=g.level;
    ctx.drawImage(terrain,-cam,0);
    for(const f of L.platforms)if(f.moving)Art.moving(ctx,motion.at(f),cam,L.theme===undefined?L.index:L.theme);
    if(L.blocks)Lanterns.draw(ctx,g,cam,width);
    shadow(cam,p);
    if(partner)shadow(cam,partner.p,partner.form);
    if(!g.inVault)Art.checkpoint(ctx,L.checkpoint-cam,g.saved,t);
    for(const s of L.springs)Art.spring(ctx,s.x-cam,s.y,s.t);
    for(const i of L.items){
      const x=i.x-cam,y=i.flight?round(i.y):i.y+round(sin(3*t+i.x/21)*2);
      if(i.taken||x<-14||x>width+14)continue;
      const cycle=t+i.x/260;
      if(i.kind==='grow'||Progress.powerIds.includes(i.kind)){Powers.pickup(ctx,i.kind,x,y,cycle);continue;}
      const star=i.kind==='star';
      const motif=g.inVault||L.index===40&&i.x<410||L.index===41&&i.x>1820&&i.x<1960;
      const spin=motif ? .16+.15*sin(3*t+i.y/24) : cycle;
      Art.symbol(ctx,i.kind,x,y,spin,star?1.25:i.kind==='coin'?1:1.5);
      if(star||i.kind==='coin'&&cycle%2<.35){
        const d=star?round(1+sin(t*6)*1.5):1;
        Art.sparkle(ctx,x-(star?10:4),y-(star?7:4),d);
        if(star)Art.sparkle(ctx,x+11,y+4,2-d);
      }
    }
    for(const enemy of L.enemies){
      if(enemy.x<cam-24||enemy.x>cam+width+24||enemy.dead&&t-enemy.when>.3)continue;
      const b=motion.at(enemy);
      if(b.world)CritterArt.enemy(ctx,b,cam,t);
      else if(b.kind==='hopper'||b.kind==='bat')Combat.enemy(ctx,b,cam,t);
      else Sprites.bug(ctx,b.x-cam,b.y,b.dir,b.dead?'squish':b.fly?'fly':'walk',t,b);
    }
    if(g.boss&&g.boss.hp>0&&g.boss.x-cam<width+65){
      Combat.boss(ctx,motion.at(g.boss),cam,t);
      UI.box(L.goal-cam-12,92,24,24,UI.ink);
      UI.drawIcon('lock',L.goal-cam,103,'#ffde51');
    }
    for(const shot of g.shots)Combat.shot(ctx,motion.at(shot),cam,t);
    if(costume.pip)Powers.bird(ctx,p.x-cam-24*p.face,p.y-29+sin(t*4)*3,p.face,t);
    function hero(actor,pos,pose,skin){
      Powers.aura(ctx,actor,cam,pos);
      if(pos.shield&&floor(t*15)%2&&!pos.stun)ctx.globalAlpha=.46;
      Sprites.hero(ctx,pos.x-cam,pos.y,pos.face,pos.pose,t,skin,actor.form,actor.firing>0,pose);
      ctx.globalAlpha=1;
    }
    if(partner&&!guest)hero(partner,partner.p,partner.rig,'maK');
    hero(g,p,rig,costume.skin);
    if(partner&&guest)hero(partner,partner.p,partner.rig,'maK');
  }
  function drawLevel(cam,view){
    const guest=Coop.guest(),costume=g.partner?Coop.session:data;
    Art.weather(ctx,width,cam,view.t,g.level.world);
    if(data.threeD&&Stage.ready())Stage.play(ctx,width,cam,view,g,costume,motion,guest);
    else drawFlat(cam,view,costume,guest);
    if(g.level.world&&!g.boss?.active)for(const e of g.level.enemies){
      if(!e.dead&&e.warn>0)Combat.creepWarning(ctx,e,cam,view.t);
    }
    if(g.boss&&g.boss.active)Combat.warning(ctx,motion.at(g.boss),cam,view.t,view.p);
    for(const a of particles){
      if(a.chunk){
        const x=round(a.x)-cam,y=round(a.y);
        UI.rect(x-3,y-3,7,7,'#572c43');UI.rect(x-2,y-2,5,5,'#db6446');
        UI.rect(x-2,y-2,4,1,'#ffcc7b');
        continue;
      }
      const k=a.life<.09?0:a.sz;
      Art.sparkle(ctx,round(a.x)-cam,round(a.y),k,a.col);
    }
    if(flash>0){
      ctx.fillStyle='rgba(255,60,82,'+flash+')';ctx.fillRect(0,0,width,240);
    }
    if(state==='play'){
      if(view.partner)Friends.tags(view,cam,width,guest,input,g);
      UI.hud(g,width,data.sound,localActor());
      UI.touch(width,input,g.canEnter(),localActor().form==='fire'&&!g.inVault);
      if(noticeTime>0&&!g.won){
        const x=floor(width/2),half=notice.length*3+8;
        UI.box(x-half,36,half*2,16,UI.ink);UI.text(notice,x,44,1,'#fbff8c');
      }
    }
  }
  function draw(){
    const view=g&&motion.sample(g,state==='play'?elapsed/tick:motion.alpha,camera);
    const cam=Detail.snap(view?view.cam:camera);
    UI.begin(ctx,held);
    if(state==='levels'){TrailMap.draw(ctx,width,time,data);return;}
    if(state==='duo'){
      world(ctx,0,time);ctx.drawImage(terrain,0,0);
      Friends.draw(ctx,width,time,Coop.session,data);return;
    }
    if(state==='ending'){Menus.ending(ctx,width,finaleTime,data);return;}
    if(state==='reply'){
      Reunion.draw(ctx,width,finaleTime,data.skin,data.threeD);
      Menus.letter(ctx,width,true,data);return;
    }
    world(ctx,cam,view?view.t:time);
    if(!g){
      if(state==='title')drawTitle();
      else ctx.drawImage(terrain,0,0);
    }else drawLevel(cam,view);
    if(state==='reconnect')Friends.reconnect(ctx,width,time,Coop.session,g);
    else if(state==='shop')Menus.shop(ctx,width,time,data,shop);
    else if(state==='story')Menus.letter(ctx,width,false,data);
    else if(state!=='play'&&state!=='title')UI.panel(width,state,g?g.level.index:0,g,data,sceneTime,Coop.guest());
  }
  // Fixed-step simulation keeps jump distance independent of the screen's refresh rate.
  function frame(now){
    Coop.pulse();
    if(!previous)previous=now;
    elapsed+=min(.1,(now-previous)/1000);
    previous=now;
    while(elapsed>=tick){elapsed-=tick;step(tick);}
    draw();
    requestAnimationFrame(frame);
  }
  Coop.bind({data,state:()=>state,game:()=>g,stateTo:setState,begin:start,advance,
    home:()=>home(),lobby:()=>home('duo'),
    finale:()=>{trailEnding=true;finaleTime=0;setState('ending');}});
  resize();draw();requestAnimationFrame(frame);
})();

