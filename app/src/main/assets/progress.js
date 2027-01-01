// Permanent unlocks, earned coins and the v1 save import. No network or real-money purchases.
const Progress=(()=>{
  'use strict';
  const count=10,key='piko.peak.v2';
  const worlds=['LANTERN VALE','SUNSET RIDGE','JADE VALLEY','SUN COAST',
    'FROST CROWN','STAR ISLES','FIRE PEAKS','ROSE PALACE'];
  const perWorld=4,trailCount=worlds.length*perWorld,total=count+trailCount;
  function stageCode(index){return String(index+1);}
  const items=[
    [
      ['classic','KoZay',0,'ORIGINAL GOLD SCARF'],
      ['rose','ROSE',20,'A BLOOM FROM MaK'],
      ['ninja','NINJA',45,'MIDNIGHT MASK'],
      ['pirate','PIRATE',65,'CAPTAIN OF THE SKY'],
      ['prince','PRINCE',95,'CROWN AND CAPE']
    ],[
      ['shield','SHIELD',30,'BLOCK ONE BOSS HIT'],
      ['magnet','MAGNET',40,'ATTRACT COINS'],
      ['wings','WINGS',55,'TAP AGAIN IN MID-AIR'],
      ['fire','FIRE BERRY',65,'EXTRA BERRY BRICK'],
      ['thunder','THUNDER',80,'10S FAST FIRE + BOSS GUARD']
    ],[
      ['heart','EXTRA MANGO',85,'EXTRA MANGO BRICK'],
      ['pip','PIP',45,'A LITTLE BIRD FRIEND']
    ]
  ];
  const catalogs=items.map((group,tab)=>group.map(([id,name,price,hint])=>({tab,id,name,price,hint})));
  const powerIds=catalogs[1].map(item=>item.id);
  // Old saves can have real progress on the second route before clearing
  // level 10. A zero in trails.unlocked alone is also the fresh-save default.
  function isOpen(data,index){
    if(!Number.isInteger(index)||index<0||index>=total)return false;
    if(index<count)return index<=data.unlocked;
    const route=data.trails;
    return index-count<=route.unlocked&&
      (data.finished||route.unlocked>0||route.finished||route.stars.some(stars=>stars>0));
  }
  function continueIndex(data){
    return isOpen(data,count)?count+data.trails.unlocked:data.unlocked;
  }
  // A reward stays bound to the next stage, even when replaying earlier levels.
  function rememberCarry(route,slot,source,firstSlot=1){
    if(!source||!Number.isInteger(slot)||slot<firstSlot||slot>route.unlocked)return;
    const {form,powers}=source;
    if(!['mini','normal','fire'].includes(form))return;
    const remaining={};
    for(const id of ['wings','shield','thunder','magnet']){
      if(powers&&Number.isFinite(powers[id])&&powers[id]>0)remaining[id]=powers[id];
    }
    if(form!=='mini'||Object.keys(remaining).length)route.carry={slot,form,powers:remaining};
  }
  function takeCarry(data,index){
    const route=index<count?data:data.trails;
    const slot=index<count?index:index-count;
    const carry=route.carry;
    if(!carry||carry.slot!==slot)return null;
    delete route.carry;
    return carry;
  }
  function normalize(last,legacy){
    const limit=(v,m)=>Math.min(m,Math.max(0,v|0));
    const stars=Array.from({length:count},(_,i)=>limit(last.stars&&last.stars[i],3));
    // Preserve both sets of unlocked stages, equipment and the shared wallet.
    const saved=last.trails||{};
    // 2.1 stored eight results. Clearing 2-4 also counted as finishing the old game.
    const oldMap=Array.isArray(saved.stars)&&saved.stars.length===8;
    const clearedOld=oldMap&&(saved.finished||saved.stars[7]>0);
    const trails={
      unlocked:clearedOld?8:limit(saved.unlocked,oldMap?7:trailCount-1),
      stars:Array.from({length:trailCount},(_,i)=>limit(saved.stars&&saved.stars[i],3)),
      finished:!oldMap&&!!saved.finished
    };
    const owned=['classic'];
    if(Array.isArray(last.owned)){
      for(const group of catalogs)for(const item of group){
        if(item.price&&last.owned.includes(item.id))owned.push(item.id);
      }
    }
    let unlocked=limit(last.unlocked,count-1);
    // An earned star on the old final stage is proof of finishing it.
    if(legacy&&stars[2]>0)unlocked=Math.max(3,unlocked);
    const selected=(tab,id)=>owned.includes(id)&&catalogs[tab].some(v=>v.id===id);
    const data={
      sound:last.sound!==false,vibration:last.vibration!==false,hd:last.hd!==false,threeD:last.threeD===true,
      englishHelp:!!last.englishHelp,unlocked,stars,trails,
      wallet:legacy?stars.reduce((n,k)=>n+5*k,0):limit(last.wallet,999999),
      owned,skin:selected(0,last.skin)?last.skin:'classic',
      starter:selected(1,last.starter)?last.starter:null,
      pip:owned.includes('pip')&&!!last.pip,finished:!!last.finished||stars[9]>0,
      intro:!!last.intro
    };
    if(typeof last.lastTrail==='boolean')data.lastTrail=last.lastTrail;
    if(last.carry)rememberCarry(data,last.carry.slot,last.carry);
    if(saved.carry)rememberCarry(trails,saved.carry.slot,saved.carry,data.finished?0:1);
    return data;
  }
  function parse(storage,name){
    try{
      const obj=JSON.parse(storage.getItem(name));
      return obj&&Array.isArray(obj.stars)?obj:null;
    }catch(_){return null;}
  }
  function load(storage){
    const current=parse(storage,key);
    return normalize(current||parse(storage,'piko.peak.v1')||{},!current);
  }
  function save(storage,data){
    try{storage.setItem(key,JSON.stringify(data));return true;}catch(_){return false;}
  }
  function finish(data,index,stars,coins,game){
    const route=index<count?data:data.trails;
    const slot=index<count?index:index-count;
    const bonus=5*Math.max(0,stars-route.stars[slot]);
    route.stars[slot]=Math.max(route.stars[slot],stars);
    data.wallet=Math.min(999999,data.wallet+coins+bonus);
    const last=route.stars.length-1;
    route.unlocked=Math.max(route.unlocked,Math.min(last,slot+1));
    if(slot===last){
      route.finished=true;
      delete route.carry;
    }
    if(index+1<total){
      // Levels 10 and 11 straddle the original save ranges. Retain any
      // pending reward farther ahead when a player replays an earlier stage.
      const target=index+1<count?data:data.trails;
      const next=slot===last?0:slot+1;
      if(!target.carry||target.carry.slot<=next){
        delete target.carry;
        rememberCarry(target,next,game,0);
      }
    }
    return bonus;
  }
  function equipped(data,item){
    if(item.tab===0)return data.skin===item.id;
    if(item.tab===1)return data.starter===item.id;
    return item.id==='pip'?data.pip:data.owned.includes('heart');
  }
  function purchase(data,item){
    const {id,tab,price}=item;
    const fresh=!data.owned.includes(id);
    if(fresh){
      if(data.wallet<price)return false;
      data.wallet-=price;data.owned.push(id);
    }
    if(tab===0)data.skin=id;
    if(tab===1)data.starter=data.starter===id?null:id;
    if(id==='pip')data.pip=!data.pip;
    return true;
  }
  return {count,worlds,perWorld,trailCount,total,stageCode,isOpen,continueIndex,catalogs,powerIds,load,save,finish,takeCarry,equipped,purchase};
})();
if(typeof module!=='undefined')module.exports=Progress;
