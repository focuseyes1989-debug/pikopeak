// Paired Android devices use a reliable ordered Bluetooth stream. The host
// picks both inputs for each 60 Hz tick. Both devices run that exact sequence.
const Coop=(()=>{
  'use strict';
  const radio=window.PikoBluetooth;
  const session={screen:'choose',role:'',peer:'',devices:[],page:0,reason:'',ready:false,
    index:0,choices:[],round:0,connected:false,loaded:false,skin:'classic',pip:false,recovery:null};
  let api,remote=0,sequence=0,lastInput=-1,quiet=0,lastRx=0,lastControl=0;
  let pending=[],lastPulse=0;
  // Never run more than one second ahead of the last acknowledged guest tick.
  // The history is a bounded tail of inputs, not another copy of the world.
  const history=new Uint16Array(120);
  let acknowledged=0,match='',roundSetup=null;
  let cleared=false,afterClear='',finishing=false;
  const guest=()=>session.role==='guest';
  const active=()=>session.screen==='game';
  const inLobby=()=>api.state()==='duo';
  const now=()=>performance.now();
  const stages=()=>Array.from({length:Progress.total},(_,i)=>Progress.isOpen(api.data,i)?'1':'0').join('');
  function transmit(...body){
    if(!session.connected)return;
    try{radio.send(JSON.stringify(body));}catch(_){lost('disconnected');}
  }
  function clearControls(){
    lastInput=-1;remote=quiet=0;lastControl=now();
  }
  function reset(leaving=false){
    const notify=leaving&&session.connected;
    Object.assign(session,{screen:'choose',role:'',peer:'',reason:'',ready:false,round:0,
      choices:[],index:0,devices:[],page:0,connected:false,loaded:false,recovery:null});
    match='';pending=[];roundSetup=null;afterClear='';finishing=cleared=false;clearControls();
    if(radio){if(notify)radio.leave();else radio.close();}
  }
  function stop(reason){
    reset(true);
    if(reason){session.reason=reason;session.screen='error';}
    api.lobby();
  }
  function exit(notify=true){
    reset(notify);api.home();
  }
  function list(){
    reset();session.screen='query';session.role='guest';radio.list();
  }
  function bind(callbacks){
    api=callbacks;
    if(!radio)return;
    window.pikoBluetooth=(type,payload)=>{
      if(!session.role){
        if(inLobby()&&type==='error'&&payload==='settings')stop(payload);
        return;
      }
      if(type==='error'||type==='closed')return lost(payload||'disconnected');
      if(type==='waiting'&&session.recovery){session.recovery.phase='waiting';return;}
      if(type==='connected'&&session.recovery){
        session.connected=true;lastPulse=lastRx=now();
        session.recovery.phase='sync';
        if(guest())transmit('rejoin',match,session.round,sequence,session.recovery.mode);
        return;
      }
      if(type==='waiting'&&session.screen==='starting')session.screen='waiting';
      if(type==='devices'&&session.screen==='query'){
        session.devices=Array.isArray(payload)?payload:[];
        session.screen='devices';
      }
      if(type==='connected'&&['starting','waiting','connecting'].includes(session.screen)){
        session.connected=true;session.peer=String(payload||'Player');
        session.screen='hello';lastPulse=lastRx=now();
        if(guest())transmit('hello',stages());
      }
      if(type==='message'&&session.connected){
        let msg;
        try{msg=JSON.parse(payload);}catch(_){stop('version');return;}
        if(!Array.isArray(msg)||typeof msg[0]!=='string'){stop('version');return;}
        lastRx=now();
        receive(msg);
      }
    };
  }
  function choose(index){
    session.index=index;session.ready=false;session.screen='ready';
    transmit('choose',index,match);
  }
  function move(delta){
    const slots=session.choices,pos=slots.indexOf(session.index);
    if(slots.length>1)choose(slots[(pos+delta+slots.length)%slots.length]);
  }
  function pack(input){
    return +input.left+2*input.right+4*input.jump+8*input.press+16*input.shoot+
      32*input.enter+64*input.shotPress;
  }
  function unpack(v){
    return {axis:((v>>1)&1)-(v&1),jump:!!(v&4),press:!!(v&8),shoot:!!(v&80),enter:!!(v&32)};
  }
  function validInput(n){return Number.isInteger(n)&&n>=0&&n<128;}
  function signature(g){
    // Check for a divergent simulation before continuing to send controls.
    const point=p=>[Math.round(p.x*10),Math.round(p.y*10)];
    return [...point(g.p),...point(g.partner.p),g.form,g.partner.form,g.stars,g.coins,
      g.deaths,g.boss?.hp||0,g.inVault?1:0,g.won?1:0,g.saved?1:0,Math.round(g.time*60),
      g.shots.length,...Object.values(g.powers),...Object.values(g.partner.powers)].join('/');
  }
  function launch(index){
    if(!Progress.isOpen(api.data,index))return;
    const d=api.data,slot=index<Progress.count?index:index-Progress.count;
    const carry=(index<Progress.count?d:d.trails).carry;
    const setup={skin:d.skin,pip:d.pip,heart:d.owned.includes('heart'),starter:d.starter,
      carry:carry&&carry.slot===slot?carry:null};
    session.round++;
    begin(index,setup);
    transmit('go',session.round,index,setup);
  }
  function begin(index,setup){
    session.index=index;session.skin=setup.skin;session.pip=setup.pip;
    session.screen='game';session.loaded=guest();session.ready=false;
    pending=[];sequence=acknowledged=0;roundSetup=setup;clearControls();
    cleared=false;afterClear='';
    api.begin(index,setup);
    if(guest()&&!session.recovery)transmit('loaded',session.round);
  }
  function validSetup(v){
    if(!v||!Progress.catalogs[0].some(s=>s.id===v.skin)||typeof v.pip!=='boolean'||
      typeof v.heart!=='boolean'||!(v.starter===null||Progress.powerIds.includes(v.starter)))return false;
    const c=v.carry;
    return c===null||!!(c&&['normal','mini','fire'].includes(c.form)&&c.powers&&
      ['shield','wings','thunder','magnet'].every(k=>c.powers[k]===undefined||Number.isFinite(c.powers[k])));
  }
  // Leave both Game objects alive on radio loss. Android pins the socket to
  // the original peer, while the match ID distinguishes concurrent attempts.
  function lost(reason){
    if(finishing)return finale();
    if(!match||reason==='version'||reason==='unsupported')return stop(reason);
    session.connected=false;afterClear='';
    if(!session.recovery){
      if(active()&&guest())drain();
      if(!match)return;
      const mode=!active()?'lobby':api.game().won?'won':api.state()==='pause'?'pause':'play';
      session.recovery={mode,attempt:0,phase:'',reason:'',deadline:0};
    }
    const link=session.recovery;
    clearControls();api.stateTo('reconnect');
    link.phase='retry';link.reason=reason;
    const delay=link.attempt?Math.min(5000,500*2**Math.min(link.attempt,4)):guest()?300:0;
    link.deadline=now()+delay;
    if(!delay)recoveryPulse();
  }
  function recoveryPulse(){
    const link=session.recovery,t=now();
    if(link.phase==='retry'&&t>=link.deadline){
      link.attempt++;link.phase='connecting';
      link.deadline=t+25000;
      try{radio.reconnect();}catch(_){lost('connect');}
    }else if(link.phase==='connecting'&&t>=link.deadline||link.phase==='sync'&&t-lastRx>6500){
      lost('timeout');
    }else if(link.phase==='countdown'){
      link.seconds=Math.max(1,Math.ceil((link.deadline-t)/1000));
      if(t>=link.deadline){
        session.recovery=null;
        clearControls();lastPulse=lastRx=t;
        api.stateTo('play');
        if(document.hidden)pause();
      }
    }
  }
  function recovered(){
    const link=session.recovery;
    cleared=link.mode==='won';
    acknowledged=sequence;session.loaded=true;
    clearControls();lastPulse=lastRx=now();
    if(link.mode==='play'){
      link.phase='countdown';link.seconds=2;link.deadline=now()+1600;
    }else{
      session.recovery=null;
      api.stateTo(link.mode);
    }
  }
  function recoverMessage(type,id,round,seq,value,proof){
    const link=session.recovery;
    if(type==='choose'&&guest()&&link.mode==='lobby'&&round===match&&Progress.isOpen(api.data,id)){
      session.recovery=null;api.lobby();session.ready=false;session.index=id;return;
    }
    if(id!==match)return stop('sync');
    if(type==='rejoin'&&!guest()){
      if(link.mode==='lobby'&&round===0){
        session.recovery=null;api.lobby();choose(session.index);return;
      }
      if(!Number.isInteger(seq)||seq<0)return stop('sync');
      if(round!==session.round){
        // The start packet itself may have been lost before the first tick.
        if(round!==session.round-1||sequence!==0)return stop('sync');
        transmit('reopen',match,session.round,session.index,roundSetup);
        seq=0;
      }
      if(seq>sequence||sequence-seq>history.length)return stop('sync');
      const missing=[];
      for(let n=seq+1;n<=sequence;n++)missing.push(history[n%history.length]);
      if(value==='pause'&&link.mode==='play'&&round===session.round)link.mode='pause';
      transmit('repair',match,session.round,seq,missing,signature(api.game()));
      return;
    }
    if(type==='reopen'&&guest()){
      const same=seq===session.index&&(link.mode==='pause'||link.mode==='won'||session.ready);
      if(round!==session.round+1||!(same||link.mode==='won'&&seq===session.index+1)||
         !Progress.isOpen(api.data,seq)||!validSetup(value))return stop('sync');
      session.round=round;link.mode='play';
      begin(seq,value);api.stateTo('reconnect');return;
    }
    if(round!==session.round||seq!==sequence||!active())return stop('sync');
    if(type==='repair'&&guest()){
      if(!Array.isArray(value)||value.length>history.length||
         !value.every(v=>Number.isInteger(v)&&v>=0&&v<16384))return stop('sync');
      for(const bits of value){
        if(api.game().won)return stop('sync');
        api.advance(unpack(bits>>7),unpack(bits&127));
        sequence++;
      }
      if(proof!==signature(api.game()))return stop('sync');
      transmit('caught',match,round,sequence,proof);return;
    }
    if(type==='caught'&&!guest()&&value===signature(api.game())){
      transmit('continue',match,round,sequence,link.mode);
      if(session.connected)recovered();
      return;
    }
    if(type==='continue'&&guest()&&['won','play','pause'].includes(value)&&
       (value==='won')===api.game().won){
      link.mode=value;recovered();return;
    }
    stop('sync');
  }
  function receive([type,r,a,b,c,check]){
    if(type==='bye'){if(finishing)finale();else exit(false);return;}
    if(type==='ping'){transmit('pong');return;}
    if(type==='pong')return;
    if(session.recovery&&session.recovery.phase!=='countdown'){
      recoverMessage(type,r,a,b,c,check);
      return;
    }
    if(type==='hello'&&!guest()&&session.screen==='hello'){
      if(typeof r!=='string'||r.length!==Progress.total||/[^01]/.test(r))return stop('version');
      session.choices=[...r].map((s,i)=>s==='1'&&Progress.isOpen(api.data,i)?i:-1).filter(i=>i>=0);
      if(!session.choices.length)return stop('version');
      match=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      choose(session.choices[session.choices.length-1]);return;
    }
    if(type==='choose'&&guest()&&inLobby()&&['hello','ready'].includes(session.screen)){
      if(!Progress.isOpen(api.data,r)||typeof a!=='string'||a.length>48)return stop('version');
      match=a;
      session.screen='ready';session.ready=false;session.index=r;return;
    }
    if(type==='ready'&&!guest()&&session.screen==='ready'&&session.index===r){
      session.ready=true;return;
    }
    if(type==='go'&&guest()){
      if(active())drain();
      if(!session.connected)return;
      const initial=session.screen==='ready'&&session.ready&&session.index===a;
      const replay=active()&&(a===session.index&&(api.state()==='pause'||api.game().won)||
        api.game().won&&a===session.index+1);
      if(!(initial||replay)||r!==session.round+1||!validSetup(b)||!Progress.isOpen(api.data,a)){
        stop('version');return;
      }
      session.round=r;
      begin(a,b);return;
    }
    if(!active()||r!==session.round)return;
    if(type==='loaded'&&!guest()){session.loaded=true;lastControl=now();return;}
    if(type==='cleared'&&!guest()&&api.game().won&&a===sequence){
      cleared=true;
      if(afterClear){const id=afterClear;afterClear='';handle(id);}
      return;
    }
    if(type==='input'&&!guest()&&api.state()==='play'&&validInput(a)&&
       Number.isInteger(b)&&b>=acknowledged&&b<=sequence){
      acknowledged=b;
      // Hold edge events until the simulation consumes them, even for very quick taps.
      remote=a|(remote&104);lastControl=now();return;
    }
    if(type==='tick'&&guest()){
      if(a!==sequence+1||!validInput(b)||!validInput(c)||pending.length>=180)return stop('sync');
      sequence=a;pending.push([b,c,check]);return;
    }
    if(type==='pause'){
      if(guest())drain();
      if(!active())return;
      session.recovery=null;
      if(api.game().won){api.stateTo('won');return;}
      if(!guest()&&api.state()==='play')transmit('pause',r);
      api.stateTo('pause');clearControls();return;
    }
    if(type==='resume'&&guest()&&api.state()==='pause'){
      if(document.hidden){transmit('pause',r);return;}
      clearControls();api.stateTo('play');return;
    }
    if(type==='final'&&guest()){
      drain();
      if(active()&&api.game().won&&session.index===Progress.total-1)finale(true);
    }
  }
  function pause(){
    if(!active()||api.state()!=='play'||api.game().won)return;
    transmit('pause',session.round);
    clearControls();api.stateTo('pause');
  }
  function finale(notify=false){reset(notify);api.finale();}
  function handle(id){
    if(id==='friends'&&radio&&api.state()==='title'){stop();return true;}
    if(session.recovery){
      if(id==='leave')exit();
      return true;
    }
    if(inLobby()){
      switch(id){
        case 'close':case 'home':exit();break;
        case 'cancel':case 'cancelWait':case 'cancelRetry':stop();break;
        case 'pair':reset();radio.settings();break;
        case 'host':
          reset();session.role='host';session.screen='starting';radio.host();break;
        case 'join':list();break;
        case 'prev':session.page=Math.max(0,session.page-1);break;
        case 'more':session.page++;break;
        case 'earlier':move(-1);break;
        case 'later':move(1);break;
        case 'ready':
          if(guest()&&session.screen==='ready'){session.ready=true;transmit('ready',session.index);}
          break;
        case 'teamPlay':
          if(!guest()&&session.screen==='ready'&&session.ready)launch(session.index);
          break;
        default:
          if(session.screen==='devices'&&/^peer\d+$/.test(id)){
            const peer=session.devices[Number(id.slice(4))];
            if(peer){session.screen='connecting';session.peer=peer.name;radio.join(peer.id);}
          }
      }
      return true;
    }
    if(!active())return false;
    if(finishing)return true;
    if(id==='pause'){pause();return true;}
    if(id==='leave'){exit();return true;}
    if(api.state()==='play'){
      if(id==='retry')pause();
      return true;
    }
    if(!guest()){
      // Retain the winning input history until the other device has saved the
      // same result. A drop at the goal must not strand it on the old level.
      if(api.game().won&&!cleared&&(id==='retry'||id==='next')){
        afterClear=id;return true;
      }
      if(id==='resume'&&api.state()==='pause'){
        transmit('resume',session.round);clearControls();api.stateTo('play');
      }else if(id==='retry')launch(session.index);
      else if(id==='next'&&api.game().won){
        if(session.index===Progress.total-1){finishing=true;transmit('final',session.round);}
        else launch(session.index+1);
      }
    }
    return true;
  }
  function back(){
    if(session.recovery)return true;
    if(inLobby()){if(session.screen==='choose')exit();else stop();return true;}
    if(!active())return false;
    if(api.state()==='play')pause();
    else if(api.state()==='pause'&&!guest())handle('resume');
    return true;
  }
  function drain(count=pending.length){
    while(count-->0&&pending.length&&active()){
      const [a,b,check]=pending.shift();
      api.advance(unpack(a),unpack(b));
      if(check!==undefined&&signature(api.game())!==check){stop('sync');return;}
      if(api.game().won)transmit('cleared',session.round,sequence);
    }
  }
  function update(input){
    if(!session.loaded)return;
    const bits=pack(input);
    if(guest()){
      if(bits!==lastInput||++quiet>=6){
        transmit('input',session.round,bits,sequence);lastInput=bits;quiet=0;
      }
      drain(pending.length>3?Math.min(6,pending.length-1):1);
    }else{
      const silence=now()-lastControl;
      if(silence>2400){lost('timeout');return;}
      if(silence>500||sequence-acknowledged>=60){remote=0;return;}
      const b=remote;
      remote&=23; // Keep held directions, jump and shoot, clear the one-tick presses.
      api.advance(unpack(bits),unpack(b));
      history[++sequence%history.length]=(bits<<7)|b;
      const msg=['tick',session.round,sequence,bits,b];
      if(api.game().won)lastControl=now();
      if(sequence%120===0||api.game().won)msg.push(signature(api.game()));
      transmit(...msg);
    }
    input.press=input.enter=input.shotPress=false;
  }
  function pulse(){
    if(session.recovery){recoveryPulse();return;}
    if(!session.connected)return;
    const t=now();
    if(active()&&!guest()&&(!session.loaded||api.game().won&&!cleared)&&t-lastControl>6000){
      lost('timeout');return;
    }
    if(t-lastRx>(active()?3400:15000)){lost('timeout');return;}
    if(t-lastPulse>1000){lastPulse=t;transmit('ping');}
  }
  return {bind,session,active,guest,handle,back,pause,update,pulse};
})();
