// Readable 15-pixel tokens, power effects and the optional bird companion.
const Powers=(()=>{
  'use strict';
  const {round,sin,cos,floor,PI}=Math;
  const colors={
    '#':'#222344',w:'#fffde9',y:'#ffdc4d',p:'#ff9fc9',o:'#ff9139',r:'#f43c4e',
    d:'#9d2458',b:'#4f63d9',l:'#b1ecff',a:'#37ccff',s:'#5a9df1',v:'#a979ff',t:'#6845ac',
    g:'#237853',G:'#57cb3a',z:'#c4ff69',Y:'#fff57c',h:'#ffb315',R:'#ff2927',D:'#c51438'
  };
  const shapes={
    grow:[
      '.....##..####', '....#o###zGGG#', '.....#gGzzGgg#', '....##ggg####',
      '...#YYYyyyo#', '..#YwwYyyyho#', '..#YwYyyyyhh#', '..#YYyyyyyhh#',
      '..#Yyyyyyyho#', '..#yyyyyyhho#', '.#Yyyyyyhho#', '.#yyyyhhho#',
      '#yyyhhhho#', '#Yyhoooo#', '.#######'
    ],
    fire:[
      '......##', '..###.#g#.###', '.#zgG#gG##zGG#', '..#GzzGgGzGg#',
      '.###ggzgGgg###', '#orR###g###Rrd#', '#pwwrRRRRRRRRD#', '#rwrrRRoRRRoRD#',
      '#rRRRoRRRoRRRD#', '.#RRoRRRoRRoD#', '.#DRRRRoRRRDd#', '..#DRoRRRoDd#',
      '...#DRRoRDd#', '....##DRd##', '......###'
    ],
    shield:[
      '......###','....##wyw##','..##wyyyyyw##','##wyyyyoyyywy##','#wybbbaaaaboyo#',
      '#wysaawlssboyo#','#wyalwwllsboyo#','#wyalwwllsboyo#','.#yblwwllsboy#',
      '.#ybslwlssbot#','..#ybslssboy#','...#ybssboy#','....#yyoyo#','.....##y##','.......#'
    ],
    wings:[
      '.###.......###','#www##...##www#','#wlwww#.#wwwlw#','#wwlwll#llwlww#',
      '.#lwwllallwwl#','.##llawwwall##','.#wwlaaalaaww#','..#lasyyysal#',
      '...##ywwwy##','...#llywyll#','....#llwll#','.....#ala#','......#a#','.......#'
    ],
    thunder:[
      '.......######','......#wwyyo#','.....#wyyyy#','....#wyyyo#','...#wyyyo#',
      '..#wyyyy####','.#wyyyyyyyyy#','.###ooyyyyo#','....#oyyyo#','...#oyyyo#','...#oyyo#',
      '..#oyyo#','..#oyo#','.#yo##','.###'
    ],
    magnet:[
      '..####...####','.#www#...#www#','.#lls#...#lls#','.#####...#####','.#wrr#...#wrr#',
      '.#wrr#...#wrr#','.#wrr#...#wrr#','.#prr#...#rrd#','.#prr#...#rrd#','.#rrrd###rrrd#',
      '..#rrrdddrrd#','..#drrrrrrrd#','...#ddrrrdd#','....#######'
    ],
    pip:[
      '.......##','......#y#','....##yy###','...#wwyyyyo#','..#wywyyy#y#','.##yyyyyy#y###',
      '#wy#yywwwyyoo#','#yyoywwwwwy##','.#oyowwwwwy#','..##ooywyy#','....######'
    ]
  };
  const art={};
  for(const id of Object.keys(shapes)){
    const rows=shapes[id];
    art[id]=Art.canvas(15,15,ctx=>{
      rows.forEach((row,y)=>Array.from(row).forEach((ch,x)=>{
        if(colors[ch]){ctx.fillStyle=colors[ch];ctx.fillRect(x,y+floor((15-rows.length)/2),1,1);}
      }));
    });
  }
  const tint={grow:'#ffdf32',fire:'#ff6650',wings:'#c7fcff',magnet:'#ff7893',shield:'#38dfff',thunder:'#ffe333'};
  const polished={},bubbles=new Map();
  function detailToken(id){
    if(polished[id])return polished[id];
    const icon=Detail.enhance(art[id]),c=icon.getContext('2d');
    function dot(x,y,ch,w=1,h=1){
      c.fillStyle=colors[ch];c.fillRect(x,y,w,h);
    }
    function gleam(x,y){
      dot(x-2,y,'w',5);dot(x,y-2,'w',1,5);
    }
    if(id==='grow'){
      for(let n=0;n<4;n++)dot(15+2*n,6-n,'z',2);
      for(let n=0;n<6;n++)dot(9+n*2,24-n*2,'h',2);
      dot(6,16,'w',2);dot(8,18,'Y');gleam(9,11);
      dot(19,11,'Y',2);dot(21,13,'Y');
    }else if(id==='fire'){
      dot(7,6,'z',3);dot(19,7,'z',3);dot(14,5,'z',1,3);
      gleam(6,13);
      for(const [x,y] of [[13,14],[21,14],[9,18],[17,18],[24,18],[12,22],[19,22],[15,25]]){
        dot(x-1,y,'D',3,2);dot(x,y-1,'Y',1,2);
      }
    }else if(id==='shield'){
      for(let i=0;i<6;i++){
        dot(14-i,8+i,'w',2);dot(15+i,9+i,'l',1);
        dot(14-i,21-i,'b',2);dot(15+i,22-i,'s',1);
      }
      gleam(11,12);
    }else if(id==='wings'){
      for(const d of [-1,1])for(let i=0;i<6;i++){
        dot(14+d*(11-i),6+i,'a');
        dot(14+d*(9-i),10+i,'l');
      }
      gleam(14,17);
    }else if(id==='magnet'){
      for(const x of [5,21]){
        dot(x,6,'w',1,2);dot(x,10,'p',1,7);dot(x+1,10,'w',1,3);
      }
      dot(10,23,'p',2);dot(12,24,'p',3);
    }else if(id==='thunder'){
      for(let i=0;i<8;i++)dot(9+i,12-i,'Y',2);
      gleam(17,5);dot(12,14,'w',5);
    }else if(id==='pip'){
      dot(17,10,'#',4,5);dot(18,10,'w',2,2);dot(21,12,'#',1,2);
      dot(19,17,'p',3);dot(23,17,'o',3);
    }
    polished[id]=icon;
    return icon;
  }
  function token(ctx,id,x,y,k=1){
    if(id==='heart'){Art.symbol(ctx,id,x,y,0,k*1.4);return;}
    const img=typeof Detail!=='undefined'&&Detail.enabled?detailToken(id):art[id];
    const w=round(k*15);ctx.drawImage(img,round(x-w/2),round(y-w/2),w,w);
  }
  function pickup(ctx,id,x,y,t){
    const col=tint[id];
    for(let n=0;n<3;n++){
      const a=n*2*PI/3+t*2;
      Art.sparkle(ctx,x+round(11*cos(a)),y+round(9*sin(a)),n===0?1:0,col);
    }
    token(ctx,id,x,y,1.18);
  }
  function bird(ctx,x,y,facing,t,scale=1){
    ctx.save();ctx.translate(round(x),round(y+sin(t*5)*2));ctx.scale(facing*scale,scale);
    token(ctx,'pip',0,0);
    const dy=round(sin(t*21)*2);
    ctx.fillStyle=colors['#'];ctx.fillRect(-7,dy-1,6,4);
    ctx.fillStyle=colors.o;ctx.fillRect(-6,dy,5,2);
    ctx.fillStyle=colors.y;ctx.fillRect(-6,dy,4,1);
    ctx.restore();
  }
  // A half-pixel glass rim with two fixed highlights, cached once per size and color.
  function bubble(ctx,x,y,radius,color,time){
    const key=radius+color,r=radius*2,size=2*r+4;
    if(!bubbles.has(key)){
      bubbles.set(key,Art.canvas(size,size,c=>{
        const center=r+2;
        for(let j=-r;j<=r;j++){
          const edge=round(Math.sqrt(r*r-j*j));
          c.fillStyle=color+'30';c.fillRect(center-edge,center+j,2*edge,1);
        }
        for(let i=0;i<360;i++){
          const angle=i*PI/180;
          const lit=i>=204&&i<258||i>=34&&i<=63;
          c.fillStyle=lit?'#fffef0':color;
          c.fillRect(center+round(cos(angle)*r)-1,center+round(sin(angle)*r)-1,2,2);
          if(i>211&&i<239){
            c.fillStyle='#ffffffac';
            c.fillRect(center+round(cos(angle)*(r-4)),center+round(sin(angle)*(r-4)),2,2);
          }
        }
      }));
    }
    ctx.drawImage(bubbles.get(key),x-radius-1,y-radius-1,size/2,size/2);
    for(let i=0;i<3;i++){
      const f=i*2*PI/3+time*1.6;
      Art.sparkle(ctx,round(x+radius*cos(f)),round(y+radius*sin(f)),i===0?2:1,'#fff8db');
    }
  }
  function aura(ctx,g,cam,p=g.p){
    const a=g.powers,mini=g.form==='mini',radius=mini?13:19;
    const x=Detail.snap(p.x-cam),y=Detail.snap(p.y)-(mini?10:15);
    if((a.shield||a.thunder)&&typeof Detail!=='undefined'&&Detail.enabled){
      bubble(ctx,x,y,radius,a.thunder?tint.thunder:tint.shield,g.time);
    }else if(a.shield||a.thunder){
      const color=a.thunder?tint.thunder:tint.shield;
      ctx.fillStyle=color+'36';
      for(let i=1-radius;i<radius;i++){
        const dx=round(Math.sqrt(radius*radius-i*i));
        ctx.fillRect(x-dx,y+i,2*dx,1);
      }
      for(let i=0;i<106;i++){
        const f=i*2*PI/106;
        if(sin(5*f+3*g.time)>.75)continue;
        ctx.fillStyle=i%5?'#ffffda':color;
        ctx.fillRect(round(x+radius*cos(f)),round(y+radius*sin(f)),2,2);
      }
    }
    if(a.wings&&!g.p.ground)token(ctx,'wings',x-(mini?8:11)*g.p.face,y-1,mini?.66:.84);
    if(a.magnet){
      for(let i=0;i<4;i++){
        const f=g.time*3.5+i*PI/2;
        Art.sparkle(ctx,x+round(cos(f)*(radius-3)),y+round(sin(f)*(radius-3)),1,tint.magnet);
      }
    }
    if(g.form==='fire'){
      // Embers peel away from the tip of the tail, leaving the face unobscured.
      for(let i=0;i<6;i++){
        const k=(g.time*1.8+i/6)%1;
        const u=x-g.p.face*round(16+k*6+sin(i*7+k*4)*3);
        const v=y+6-round(19*k);
        Art.sparkle(ctx,u,v,k<.32?1:0,k<.25?'#fff8a3':k<.6?'#ffad20':'#ff533b');
      }
    }
  }
  return {token,bird,pickup,aura,tint};
})();
