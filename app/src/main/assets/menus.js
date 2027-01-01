// The route, wardrobe, equipment, letters and epilogue.
const Menus=(()=>{
  'use strict';
  const {round,floor,cos,sin,min}=Math;
  const {button,text,box,rect,ink,white,drawIcon,target}=UI;
  // Paint short, repeatable stretches in map coordinates. Each palette stop
  // sits on a stage, so both the geometry and the color transitions survive a resize.
  const climates=[
    // stage   sky      peaks    foothills meadow   shade    leaves   sea
    [ 0,'1988e6','648eda','218fa0','7bc649','06665d','94df42','18bde6'],
    [ 4,'2ca0ea','70ace3','149780','7ac952','106658','70d53c','18c1dc'],
    [ 7,'466dd9','779ce9','268cae','63cda5','13699a','6aedd3','19b4e6'],
    [11,'3d277e','8a5da5','4b5296','5982ad','293577','bd7ac9','534eb2'],
    [13,'6a307f','a96799','735294','957ea7','5c417c','ff9e85','7c62b8'],
    [15,'ef685f','cc7183','b56064','e2a74f','753d53','ffba43','419acd'],
    [19,'12acdf','60b8ba','168e80','62c768','00695c','95df42','00bfd1'],
    [23,'1f92e6','7fb7d9','2faba2','dace65','0b7f67','a6e840','1ccde2'],
    [27,'5092db','8cb1e9','64a1c8','9fdae4','355f9e','eaffff','33adce'],
    [31,'372068','744f9e','354a87','6665ab','352776','9881e7','44509f'],
    [35,'bf3e63','9e4562','833654','d77451','642545','ffa735','d4474f'],
    [38,'df648a','c7749a','ae618e','d89ab0','96396a','ffabc3','b86cb8'],
    [41,'f28aae','c986bd','7e86b5','79cda0','ac4272','ffb1c6','4abddd']
  ];
  const stripWidth=320,panorama=new Map();
  let atlasSpacing;
  function makeStrip(left,spacing){
    return Art.canvas(stripWidth,240,c=>{
      const right=left+stripWidth;
      c.translate(-left,0);
      const [sky,mount,hills,grass,shade,leaf,sea]=[1,2,3,4,5,6,7].map(col=>{
        const g=c.createLinearGradient(0,0,41*spacing,0);
        for(const row of climates)g.addColorStop(row[0]/41,'#'+row[col]);
        return g;
      });
      function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
      function fade(top,bottom,...colors){
        const g=c.createLinearGradient(0,top,0,bottom);
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
        r(left,top,stripWidth,bottom-top,g);
      }
      function oval(x,y,a,b,col){
        for(let j=-b;j<=b;j++){
          const width=round(a*Math.sqrt(1-j*j/((b+.3)*(b+.3))));
          r(x-width,y+j,2*width+1,1,col);
        }
      }
      // Seed each feature separately so adjacent strips agree at the seam.
      function pick(i,n){
        const seed=sin(i*47.245+7.6)*13131.97;
        return floor((seed-floor(seed))*n);
      }
      function repeat(step,bleed,paint){
        for(let i=floor((left-bleed)/step);i*step<right+bleed;i++)paint(i,round(i*step));
      }

      r(left,0,stripWidth,240,sky);
      fade(0,84,'#15155679','#fff1b21f','#ffdda3b3');
      repeat(13,2,(i,x)=>{
        if((x/spacing>9&&x/spacing<14)||(x/spacing>29&&x/spacing<34))
          r(x,pick(i,64),1+i%2,1,'#fff0be');
      });
      for(const i of [1.45,6.35,11.5,15.3,19.45,23.4,27.6,31.45,35.4,39.55]){
        const x=round(i*spacing);
        if(x<left-35||x>right+35)continue;
        for(const k of [29,22,16])oval(x,47,k,k,'#ffeca520');
        oval(x,47,12,12,i===11.5||i===31.45?'#fff5df':'#fff7a3');
        r(x-18,53,23,1,'#fff6cc');r(x+7,50,12,1,'#fff6cc');
      }
      repeat(81,52,(i,x)=>{
        const y=34+pick(i,27);
        for(const j of [-1,0,1]){
          const u=x+j*12,h=(j===0?6:2)+pick(i+3*j,4);
          oval(u,y,12,h,'#fbcbcc');oval(u-2,y-2,10,h,'#fff5dc');
        }
        r(x-30,y+3,61,2,'#ffeaca');r(x-35,y+7,29,1,'#ffeed5');r(x+15,y+8,23,1,'#ffeaca');
      });
      repeat(56,80,(i,x)=>{
        const h=28+pick(i,26),top=91-h;
        for(let j=0;j<h;j++){
          const spread=round(j*1.2)+pick(i+j,3);
          const ridge=round(j*.27+3*sin(j*.33)+1.5*cos(j*.8));
          const snowy=j<h*.25+sin(j*.61)*2;
          r(x-spread,top+j,spread*2+1,1,mount);
          if(snowy)r(x-spread,top+j,spread*2+1,1,'#dceaffba');
          r(x-spread,top+j,spread+ridge,1,snowy?'#fff9e4':'#ffc9c560');
        }
      });
      repeat(39,56,(i,x)=>{
        const h=19+pick(i,23);
        oval(x,101,45,h,hills);
        for(let j=0;j<5;j++)r(x+j*3-15,105-h+pick(i+j,9),1,6,'#c0ffe142');
      });
      fade(61,94,'#fffcac00','#b6ffcb4a');

      // Distant treeline and the quiet central meadow under the trail.
      function brow(x){return round(89+5*sin(x*.035)+3*cos(x*.081));}
      function bank(x){return round(178+4*sin(x*.024)+3*cos(x*.064));}
      repeat(6,9,(i,x)=>{
        const y=brow(x);
        oval(x,y-1,8,3+pick(i,5),shade);
        oval(x,y-2,7,2+pick(i,5),hills);
      });
      for(let x=left;x<right;x+=2){
        const y=brow(x);
        r(x,y,2,104,grass);r(x,y,2,2,'#e7fc9e6d');
      }
      fade(88,180,'#a6ffc02a','#fff19412','#0d503918');
      repeat(22,23,(i,x)=>{
        const y=98+pick(i,63);
        oval(x,y,9+pick(i+5,12),2,'#f5ffa619');
        r(x,y-2,3,1,'#e1ffd478');r(x+5,y-3,4,1,'#e1ffd478');
      });

      // Tiered stone shore and falls into the harbor.
      r(left,186,stripWidth,54,sea);
      fade(186,240,'#52fbe54d','#0360a32c','#24275b9f');
      repeat(4,17,(i,x)=>{
        const y=191+pick(i,47);
        r(x,y,4+pick(i+7,12),1,i%3?'#d3fff94d':'#11448a42');
      });
      for(let x=left;x<right;x+=4){
        const y=bank(x);
        const toe=191+pick(x,4);
        r(x,y,4,toe+2-y,'#b2fff3');
        r(x,y,4,toe-y,'#523552');
        r(x,y,3+pick(x,2),toe-y-2,pick(x,2)?'#b46a57':'#89515c');
        r(x,y,4,3+pick(x+4,6),'#cd7854');
        if(x%12===0)r(x+1,y+1,2,5,'#ee9457');
        r(x,y-3,4,4,shade);r(x,y-4,4,2,leaf);
      }
      repeat(spacing*4,spacing*3,(i,x)=>{
        x+=round(spacing*2.5);
        oval(x,161,11,4,'#1a654868');
        oval(x,161,9,3,sea);r(x-5,160,6,1,'#acffff');
        for(let y=163;y<180;y++){
          const d=round(2*sin((y-163)*.4)),k=round(5+(y-163)*.4);
          r(x-k+d-1,y,k*2+3,1,'#a6eff4');
          r(x-k+d,y,k*2+1,1,sea);
        }
        r(x-11,177,23,19,sea);r(x-11,177,23,2,'#b1fefe');
        for(const d of [-10,-7,0,3,9])r(x+d,179,1,15,'#ffffff8a');
        oval(x,196,17,2,'#ccfff6');
        for(const d of [-10,-4,3,9])oval(x+d,194,4,2+pick(i+d,2),'#ecfffc');
      });
      function tree(x,y,h){
        const a=x/spacing,pine=a>25&&a<33,palm=a>21.5&&a<25;
        oval(x,y,round(h*.57),2,'#1b335457');
        r(x-1,y-h+1,3,h,'#583d51');r(x-1,y-h+2,1,h-3,'#c88048');
        if(palm){
          for(const s of [-1,1])for(let j=0;j<10;j++){
            r(x+s*j,y-h+round(j*j*.06),2,3,shade);
            r(x+s*j,y-h+round(j*j*.06)-1,2,2,leaf);
            r(x+s*j,y-h+round((j-7)*(j-7)*.1)-5,2,2,shade);
          }
          r(x-3,y-h+1,5,2,'#fdab3d');
        }else if(pine){
          for(let n=0;n<3;n++)for(let j=0;j<7;j++){
            const k=round((.8-n*.1)*j),b=y-h+5-n*4+j;
            r(x-k,b,2*k+1,1,shade);r(x-k,b,k+1,1,leaf);
            if(j<2)r(x-k,b,k*2+1,1,'#f8fdff');
          }
        }else{
          const b=y-h+4,k=round(h*.33);
          for(const d of [-1,1,0]){
            const u=x+d*(k-1),v=b+(d?0:-k);
            oval(u,v,k+1,k+1,shade);
            oval(u,v-1,k,k,leaf);oval(u,v,k,k,'#14396c3b');
            oval(u-1,v-2,k-1,k-1,leaf);r(u-2,v-k-1,3,1,'#ffffaa');
          }
        }
      }
      function castle(x,y,a){
        const pagoda=a===13||a===21||a===37,rose=a===41;
        const wall=rose?'#fff1dc':a===37?'#efa567':'#ffe2a3';
        const roof=rose?'#fb5184':a===37?'#771f46':pagoda?'#22bfae':a===29?'#389ce2':'#f04c38';
        const dark='#53344e',lit='#ffcf58';
        function tower(u,h,w){
          const top=y-h;
          r(u-w,top,2*w+1,h,dark);r(u-w+1,top+2,2*w-1,h-3,wall);
          r(u+2,top+1,w-2,h-2,'#b47685');
          for(let j=4;j<h-4;j+=8){
            r(u-1,top+j,3,5,dark);r(u,top+j+1,1,3,lit);
          }
          const layers=pagoda?2:1;
          for(let k=0;k<layers;k++)for(let j=0;j<10;j++){
            const b=round((w+3)*(pagoda?j*j/81:j/9)),v=top-9+j+k*7;
            r(u-b-1,v,2*b+3,2,dark);r(u-b,v,2*b+1,1,roof);
            r(u-b,v,2,1,lit);
          }
          r(u,top-15,1,7,dark);r(u+1,top-15,7,4,roof);r(u+1,top-15,7,1,lit);
        }
        oval(x,y,29,4,'#182e534d');
        if(rose)for(const d of [-1,1]){
          tower(x+d*24,14,4);tower(x+d*10,25,5);
        }
        tower(x,rose?33:28,7);
        r(x-14,y-13,29,13,dark);r(x-13,y-12,27,11,wall);
        for(let n=-2;n<=2;n++)r(x+n*5-1,y-15,3,4,wall);
        tower(x-15,17,4);tower(x+15,17,4);
        oval(x,y-5,4,5,dark);r(x-4,y-5,9,5,dark);r(x-2,y-6,5,6,'#965048');
        if(rose){
          oval(x-2,y-20,2,2,roof);oval(x+2,y-20,2,2,roof);
          for(let j=0;j<4;j++)r(x-3+j,y-19+j,7-2*j,1,roof);
        }
      }
      repeat(spacing,spacing+32,(i,x)=>{
        x+=round(spacing*.5);
        const y=brow(x)+2;
        tree(x-25,y,10+pick(i,4));tree(x+23,y-2,13);tree(x+30,y+1,10);
        if(i===4||i===9||(i>=13&&i%4===1))castle(x,y,i);
        else if(i%3===0){
          for(const d of [-9,6]){
            const u=x+d,v=y-3+round(d/3);
            r(u-6,v-10,13,10,'#70415a');r(u-5,v-9,11,8,'#fff1bb');
            r(u-3,v-5,3,5,'#8a4752');r(u+2,v-6,2,3,'#ff9648');
            r(u+3,v-17,2,6,'#874453');
            for(let j=0;j<7;j++)r(u-j-1,v-16+j,j*2+3,1,j===6?'#992e52':'#fa5e3d');
          }
        }else tree(x,y,16);
        const spring=(i-2)%4===0;
        const direction=pick(i,2)?1:-1;
        if(!spring){
          for(let j=0;j<=pick(i,3);j++){
            const u=x+(11*j-13)*direction;
            tree(u,bank(u)-6,11+pick(i+j*4,8));
          }
        }
        for(let d=-24;d<=24;d+=6){
          const u=x+d,v=bank(u)-7;
          if(spring&&d>-16&&d<16)continue;
          if(pick(i+d,5)<2){
            r(u,v,1,3,shade);r(u-1,v-1,3,2,d>0?'#fff9ba':'#ff7686');
          }else if(pick(i-d,4)===0){
            oval(u,v,4,2,shade);oval(u-1,v-1,3,2,leaf);
          }
        }
      });
    });
  }
  function landscape(ctx,w,t,offset,spacing){
    if(spacing!==atlasSpacing){panorama.clear();atlasSpacing=spacing;}
    const left=round(offset);
    for(let x=floor(left/stripWidth)*stripWidth;x<left+w;x+=stripWidth){
      if(!panorama.has(x)){
        if(panorama.size>=6)panorama.delete(panorama.keys().next().value);
        panorama.set(x,makeStrip(x,spacing));
      }
      ctx.drawImage(panorama.get(x),x-left,0);
    }
    for(let i=floor(left/45);45*i<left+w+30;i++){
      const k=round(1+1.6*sin(t*2+i*3.7));
      if(k>0)Art.sparkle(ctx,round(45*i-left+6*sin(t+i)),201+round(7*sin(i*11)),k,'#dbfff7');
    }
    for(let i=floor(left/spacing/4)-1;i*spacing*4<left+w;i++){
      const x=round((4*i+2.5)*spacing)-left;
      if(x<-15||x>w+15)continue;
      for(let d=-8;d<9;d+=4){
        ctx.fillStyle='#ceffff';ctx.fillRect(x+d,180+floor((t*24+d+12)%11),1,4);
      }
    }
  }
  function shop(ctx,w,t,data,selection){
    const x=floor(w/2),{tab,slot}=selection;
    const models=!tab&&data.threeD&&Stage.ready()?Stage.begin(w):null;
    const group=Progress.catalogs[tab],chosen=group[slot];
    rect(0,0,w,240,'#111234a6');
    box(x-151,8,302,224,ink);box(x-149,10,298,219,'#69a6bf');
    box(x-147,12,294,215,'#29496a');
    text('COIN SHOP',x-72,31,2,'#ffe163');UI.wallet(x+95,31,data.wallet);
    button('close',x+126,30,27,25,'blue',null,'close');
    ['OUTFITS','POWERS','EXTRAS'].forEach((name,i)=>{
      button('tab'+i,x+(i-1)*93,60,87,24,tab===i?'orange':'blue',name,null,1);
    });
    for(let i=0;i<group.length;i++){
      const item=group[i],cx=x+(i-(group.length-1)*.5)*56,active=slot===i;
      const owned=data.owned.includes(item.id),equipped=Progress.equipped(data,item);
      box(cx-26,81,52,68,ink);
      box(cx-25,82,50,66,active?'#ffdb59':'#51829b');
      box(cx-23,84,46,62,active?'#385479':'#173859');
      if(models)FoxModel.hero(models,cx+3,125,1,'idle',t+i*.2,item.id);
      else if(!tab)Sprites.hero(ctx,cx+3,125,1,'idle',t+i*.2,item.id);
      else if(item.id==='pip')Powers.bird(ctx,cx,105,1,t,2);
      else Powers.token(ctx,item.id==='heart'?'grow':item.id,cx,106+round(sin(t*3+i)*2),2);
      box(cx-22,129,44,16,equipped?'#106255':'#142844');
      if(owned)text(equipped?'ON':'OWNED',cx,137,1,equipped?'#91ffb3':'#acd3ef');
      else {
        Art.symbol(ctx,'coin',cx-11,137,0,.68);
        text(item.price,cx+5,137,1,'#ffdf54');
      }
      target('item'+i,cx,115,47,61);
    }
    if(models)models.paint(ctx,w);
    box(x-137,155,274,63,'#162e4f');
    const {price,id}=chosen,owned=data.owned.includes(id);
    const enabled=Progress.equipped(data,chosen);
    const label=!owned?'BUY '+price:enabled?(tab===0?'WORN':id==='heart'?'OWNED':'UNEQUIP'):tab===0?'WEAR':'EQUIP';
    text(chosen.name,x-55,170,2,'#fff0ae');
    text(chosen.hint,x-55,189,1,white);
    text(tab===1?'EQUIP ONE POWER':tab===0?'OUTFIT ONLY':'PERMANENT UNLOCK',x-55,205,1,'#87dce9');
    const costly=!owned&&data.wallet<price,disabled=enabled&&(tab===0||id==='heart');
    const by=costly?180:185;
    if(disabled||costly){
      UI.plate(x+78,by,91,30,'muted',false);
      text(label,x+78,by-1,1,'#afcada');
      if(costly)text('NEED '+(price-data.wallet)+' MORE',x+78,206,1,'#ffacc5');
    }else button('buy',x+78,by,91,30,owned?'aqua':'orange',label,null,1);
  }
  function letter(ctx,w,reply,data){
    const x=floor(w/2);
    rect(0,0,w,240,'#160e35a0');
    box(x-146,16,292,205,ink);box(x-144,18,288,200,'#aa504f');
    box(x-142,20,284,196,'#f1ae7c');box(x-140,22,280,191,'#fff2ca');
    for(let k=-129;k<130;k+=9){
      rect(x+k,29,5,2,'#ef9183');rect(x+k,204,5,2,'#ef9183');
    }
    button('language',x-116,46,30,23,'rose',data.englishHelp?'MY':'EN',null,1);
    button('close',x+116,46,25,23,'rose',null,'close');
    drawIcon('mail',x,44,'#a9534d');
    if(reply){
      Art.symbol(ctx,'heart',x-86,180,0,1.7);
      Art.symbol(ctx,'heart',x+86,180,0,1.7);
      button('return',x,181,123,28,'rose','BACK',null);
    }else{
      button('begin',x,181,114,28,'orange','START','play');
      if(data.finished)button('ending',x+91,181,33,28,'rose',null,'mail');
    }
  }
  function ending(ctx,w,t,data){
    const x=floor(w/2);
    Reunion.draw(ctx,w,t,data.skin,data.threeD);
    button('home',22,20,27,25,'blue',null,'home');
    button('sound',w-22,20,27,25,'blue',null,data.sound?'sound':'silent');
    if(t>2.6){
      ctx.globalAlpha=min(1,(t-2.6)*1.6);
      text('I love you MaK',x,23,2,'#ffe3ea');
      Art.symbol(ctx,'heart',x-98,23,0,1.35);Art.symbol(ctx,'heart',x+98,23,0,1.35);
      ctx.globalAlpha=1;
    }
    if(t>4){
      button('levels',x-92,217,30,29,'aqua',null,'levels');
      button('reply',x,217,132,29,'rose','OPEN LETTER','mail',1);
      button('replay',x+92,217,30,29,'blue',null,'retry');
    }
  }
  return {landscape,shop,letter,ending};
})();
