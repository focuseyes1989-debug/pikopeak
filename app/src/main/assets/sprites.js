// Piko Peak • one pixel per cell. Each frame is painted once on first use.
(() => {
  'use strict';
  const ink = {
    '#': '#321c31', B: '#572331', b: '#833335',
    r: '#b33525', R: '#df4720', o: '#ff7426', y: '#ffab43',
    W: '#fff8dc', P: '#ffce95', p: '#ed9865', i: '#ff8a70',
    e: '#23152b', w: '#ffffff',
    l: '#fffc8e', g: '#ffdb1e', h: '#ff9c13', t: '#d96313',
    X: '#191632', N: '#322354', n: '#474086',
    u: '#5338a4', v: '#7745d7', V: '#a56dff', L: '#edbcff',
    a: '#93cafc', A: '#d9f9ff',
    D: '#78194a', d: '#c62358', m: '#f44476', M: '#ff81a0', s: '#ffcae1',
    q: '#154650', k: '#1b867f', K: '#3bc689', z: '#bbf48e',
    C: '#364776', c: '#5c79bf', j: '#58c9fa',
  };
  const cache = new Map();
  // The same foot anchor serves the two grids. Fine stamps start in logical
  // coordinates, but each character in their rows covers half a logical pixel.
  function brush(frame,scale){
    const pixels=frame.getContext('2d');
    return (left,top,lines,palette=ink)=>{
      const x=(26+left)*scale,y=(42+top)*scale;
      lines.forEach((line,row)=>{
        for(let i=0;i<line.length;i++){
          if(line[i]==='.')continue;
          pixels.fillStyle=palette[line[i]];
          pixels.fillRect(x+i,y+row,1,1);
        }
      });
    };
  }
  function draw(ctx, x, y, face, id, make) {
    const hd=typeof Detail!=='undefined'&&Detail.enabled;
    if(hd)id='hd:'+id;
    let frame = cache.get(id);
    if (!frame) {
      frame = document.createElement('canvas');
      frame.width = 52;
      frame.height = 44;
      const finish=make(brush(frame,1));
      if(hd){
        frame=Detail.enhance(frame);
        if(finish)finish(brush(frame,2));
      }
      cache.set(id, frame);
    }
    ctx.save();
    ctx.translate(hd?Detail.snap(x):Math.round(x),hd?Detail.snap(y):Math.round(y));
    if (face < 0) ctx.scale(-1, 1);
    if(hd)ctx.drawImage(frame,-26,-42,52,44);
    else ctx.drawImage(frame,-26,-42);
    ctx.restore();
  }

  const head = [
    '..####..........####',
    '.#WWWW##......##WWWW#',
    '#WPBBPPW######WPBBPP#',
    '#WBBbroyyyyyyyoRrBbp#',
    '#PBrRoyyyoooooooorBp#',
    '#PrRoyooooooooooooRr#',
    '.#RoooRRoooooooRRoRo#',
    '.#RooPWWPoooooPWWPoRo#',
    '.#RoPRrrRoooooRrrRpoR#',
    '#PWoRrBeerRoooReerRoo#',
    '#WWPrBewweboooBeweRoPW#',
    '#WWWrBeeeeRPPPBeeeRoWW#',
    '#PWiiRBeeBWWWWWBeBRiiW#',
    '.#PWWWpbbWWWeeeWWWWWWP#',
    '..#PPWWWWWWWWeWWWWWP##',
    '....##PPPWWWWWWPP###',
    '......##########',
  ];
  const blink = [
    'rRRRrooooooRRRr',
    'BeeeeRooooReeeB',
    'rbrrrRPPPPRrrrR',
    '.rbbpWWWWWWpbb',
  ];
  const squint = [
    'reerrroooooorree',
    'rrreerRoooRreerr',
    'rreerRPPPPPrreer',
    '.eerrWWWWWWWrree',
  ];
  const body = [
    '...#######',
    '..#RRoooor#',
    '.#bRooWWPo#',
    '.#bRoWWWWP#',
    '#brRoPWWWP#',
    '#brRRoPWPo#',
    '.#bbrrRRr#',
    '..#######',
  ];
  const boot = [
    '.####',
    '#rbbR#',
    '#BBBbp#',
    '.#####',
  ];
  const stride = [
    '.....###',
    '..###bpR#',
    '.#brRrbB#',
    '#RrbbbB#',
    '#bBBBB#',
    '.#####',
  ];
  const kick = [
    '.###',
    '#Rpb###',
    '#brbbbB#',
    '#bbBBBB#',
    '#BBB###',
    '.###',
  ];
  const scarf = [
    '...#########',
    '.##ggggggggg##',
    '#glhhgllllgggh#',
    '#ghhtthgggghht#',
    '.##bb#tttttt##',
    '......######',
  ];
  const ribbon = [
    '..###',
    '.#llg###',
    '#glggglg##',
    '.#hgghgglg#',
    '#ht##thhggg#',
    '##...###hhh#',
    '........###',
  ];
  const streamer = [
    '.#####',
    '#gllgg##....###',
    '.#ggglgg####glg#',
    '..#hhggllggglgg#',
    '.#ht#hgggggghh#',
    '##...#hhhhhht#',
    '......#######',
  ];
  const tail = [
    '..####',
    '.#WWWW#',
    '#WWWWPP#',
    '#WWPPPp#',
    '#PPbrrr#',
    '#bbbrRoR#',
    '#RRooyooR##',
    '#rooorbrroy##',
    '.#RrbbbRoyoRr#',
    '.#rbbbRooyRrb#',
    '..#brRoooRrr#',
    '...#rRoRRr##',
    '....######',
  ];
  const tailLow = [
    '..#####',
    '.#WWWWP#',
    '#WWWWWPr###',
    '#WWWPPrrRoo###',
    '#PPPPrrRooyorb#',
    '#PPprrRooyoRrr#',
    '.#prrRooooRbrR#',
    '..#rRoooRRbrRo#',
    '...#RRRRrbrRr#',
    '....#########',
  ];
  const tailRun = [
    '...######',
    '.##WWWprR##',
    '#WWWWWbrRoo###',
    '#WWWWPbrRoyoRr###',
    '#PWPPbrRooyoRbrRo#',
    '#PPPbrRooooRbbRoR#',
    '.#pbrRoooRRbbRoR#',
    '..##rRRRrrbrRr##',
    '....##########',
  ];

  // Costumes share an animation rig, so changing clothes never changes the
  // character's feet or the physics contact area.
  const tint = colors => Object.assign({}, ink, colors);
  const outfits = {
    classic: {},
    ninja: {sash: tint({l:ink.s, g:ink.m, h:ink.d, t:ink.D})},
    pirate: {sash: tint({l:ink.z, g:ink.K, h:ink.k, t:ink.q})},
    prince: {sash: tint({l:ink.W, g:ink.l, h:ink.g, t:ink.h})},
    rose: {sash: tint({l:ink.W, g:ink.M, h:ink.m, t:ink.d})},
    maK: {fur: tint({r:'#ad2d40', R:'#d74a39', o:'#fc8555', y:'#ffbe81',
                     B:'#63223e', b:'#9d3e4b', e:'#291939', i:'#fe6182'})},
  };
  const suits = {
    ninja: [
      '..XXXXXXXXX',
      '.XNCnnCCnNX',
      '.XNNCCnNNNX',
      'XNNCnNNnNCX',
      'XggggghgggX',
      'XNhhtthhtNX',
      '.XNNNNNNNX',
      '..XXXXXXX',
    ],
    pirate: [
      '..#########',
      '.#NBWgWPdD#',
      '.#NdWWWPdD#',
      '#BNdbPWPdD#',
      '#BNgWWWggD#',
      '#BNdrrrddD#',
      '.#BBBggBB#',
      '..#######',
    ],
    prince: [
      '..#########',
      '.#BgaAAAgb#',
      '.#DgjAAjgb#',
      '#Ddgajagbb#',
      '#Ddhccachb#',
      '#Ddgghgghb#',
      '.#DCnnnCB#',
      '..#######',
    ],
    rose: [
      '..#########',
      '.#qkkzzKKq#',
      '.#qkKzzKkq#',
      '#qkzKKKzkk#',
      '#qkKzKzKkq#',
      '#qkkMMmkkq#',
      '.#kkqmqqk#',
      '..#######',
    ],
  };
  const longyi = [
    '...############',
    '..#dmMsMshMMmd#',
    '..#dMMhMghMMmd#',
    '..#mmMshghMmmd#',
    '.#DmmdMmhmMmdD#',
    '.#Ddlghgghglgd#',
    '.#NuVvVVVVvVuN#',
    '#NuVsvvLLvvLsVu#',
    '#NuVvLLvvLLvvVu#',
    '#NuvVvVMMVvvVvu#',
    '.#Ndhhggggghhd#',
    '..############',
  ];
  const miniLongyi=[
    '..#######',
    '.#dmMsMmd#',
    '.#dMMlMmd#',
    '.#lghgghg#',
    '#uvVLLvVvu#',
    '#uVvMMVvVu#',
    '.#hgggggh#',
    '..#######'
  ];
  const bonnet = [
    '..###..........###',
    '.#CCn#........#nCC#',
    '#CnnnN#......#NnnnC#',
    '#CnnnNXXXXXXXXXXnnC#',
    '....XXnCCccCCnnnXX',
    '..XXCCccccccCCCnnnXX',
    '.XnCCnnnnnnnCCCCCnnnX',
    'XnNNnnnnnnAAAAnnnnNNX',
    'XNNNNNNNNAaCCaANNNNNNX',
    'XNNNNNNNNaaAAaaNNNNNNX',
    'XNNXXXXXXXaaaXXXXXXXXX',
    '.XX',
  ];
  const mask = [
    'XX.................XXX',
    'XnXX............XXXnNX',
    '.XnCXXXXXXXXXXXXnnnNX',
    '..XnCCnnnnnnnnnnnNNX',
    '...XNNnnnCCCCnnnNNX',
    '....XXXXXXXXXXXXXX',
  ];
  const tricorn = [
    '.........########',
    '.......##CCccCCCN##',
    '......#CCnnNNNNnnCC#',
    '.....#nnNNNNWWWWNNnn#',
    '##..#nNNNNNWWWWWWNNN#..##',
    '#h##nNNNNNNWeWWeWNNN###h#',
    '#lg###NNNNNNWWWWNNN###gl#',
    '.#Wlgg###NNNWNWWNN#hggl#',
    '..#Cclllggggghggggllcc#',
    '...#nCccclllllllcCCnn#',
    '....##NNNNNNNNNNNNN##',
    '......#############',
  ];
  const crown = [
    '.........#',
    '........#g#',
    '...#....#l#....#',
    '..#g#..#Wlg#..#g#',
    '#..#l##lhhgW##ll#.#',
    '#g##Wlgghhhgllgg##g#',
    '.#lgghghdmdhghgggl#',
    '.#hggghdsMmdhggggh#',
    '.#lhllghdmdhgllggh#',
    '..#hhggghghggghhh#',
    '...##############',
  ];
  const cape = [
    '.........######',
    '.......##smmmdD#',
    '.....##smmmdmdD#',
    '...##smmdmdmmdD#',
    '.##smmdmdmmddD#',
    '#mmmdmdmmdddDD#',
    '#lddmmdddDDDgl#',
    '.#ghhDDDggghh#',
    '..####gg####',
    '......##',
  ];
  const bow = [
    '..###........###',
    '.#sMM##....##MMs#',
    '#sMmmmD####DmmmMs#',
    '#Mmsmm#sMMs#mmmsM#',
    '#Mmmdd#MmmM#ddmmM#',
    '.#mdmm#mmmm#mmdm#',
    '.#mmdD#dmmd#DdmM#',
    '..#dD#.####.#Dd#',
    '...##........##',
  ];
  const hibiscus = [
    '...###',
    '..#sMM#',
    '##Mmsm###',
    '#smmggsM#',
    '#MmglgmM#',
    '.#smgmm#',
    '.#MmmmM#',
    '..##d##',
    '....#',
  ];
  const leaves = [
    '##................##',
    '#zK##......##...##K#',
    '.#kKk####.#zK###Kk#',
    '..#qkKKzKk#kkqKkk#',
    '...####qkkqq#####',
    '.......#####',
  ];

  function costume(blit, skin, dx, dy) {
    // Coordinates here are relative to the top left of the head.
    const stamp=(x,y,rows)=>blit(-10+dx+x,-29+dy+y,rows);
    switch(skin){
      case 'ninja':
        stamp(0,-4,bonnet);
        stamp(0,11,mask);
        break;
      case 'pirate':
        stamp(-1,-6,tricorn);
        stamp(0,6,['##','..##.........##','....##.....##','.....#######',
                   '.....#CNNNX#','.....#NNNNX#','......#XXX#']);
        break;
      case 'prince':stamp(1,-6,crown);break;
      case 'rose':
        stamp(1,-1,leaves);
        stamp(3,-6,bow);
        stamp(-1,-1,hibiscus);
        stamp(15,1,['.###','#sMs#','#mgm#','#mMd#','.###']);
        break;
      case 'maK':
        stamp(0,8,['....ee','.....e............ee','..................e']);
        stamp(0,12,['..iii..............ii','...ii..............i']);
        stamp(-1,-3,['.....###','....#LVL##...###',
          '...#LVvVv####sMs#','...#VvuuVvLvVvvm#','....#uvuuVVvVVu#',
          '.....#uVvuNuuv#','.....#vVuV#vuv#','....#VuV##.##u#','.....##......#']);
        stamp(-1,-2,hibiscus);
        stamp(-3,4,['..##','#gg#','#l#','#g#','#h#','.##']);
        break;
    }
  }

  // A separate 20-pixel rig preserves eye highlights and the costume silhouettes at 1x.
  const kitFace=[
    '.###.......###',
    '#WPW#######WPP#',
    '#PBrooyyyooRrB#',
    '.#RyyooooooRo#',
    '.#RoPWPoRoWPoo#',
    '#PoBeeeRooBeeR#',
    '#WRBeweroReweo#',
    '#WWreeePWPeeRW#',
    '#PiWrbWeeeWbiW#',
    '.#PWWWWWeWWWP#',
    '..##PPWWWWP##',
    '....#######'
  ];
  const kitTail=[
    '.###','#WWW#','#WPPr#','#PbrRo#','#bRoyoR#','.#RrbRoy#','..#boooR#','...#Rrr#','....###'
  ];
  const kitTrail=[
    '..#####','.##WPrR##','#WWPbRoyR#','#WPbRyoRbr#','.#bRooRbrR#','..########'
  ];
  const kitOutfits={
    classic:['#RoWWo#','#rRWWP#','.#rRR#'],
    rose:['#kzKKk#','#kMmKk#','.#qkq#'],
    ninja:['#NCCnN#','#NghgN#','.#NNN#'],
    pirate:['#dWgWd#','#BghgB#','.#BBB#'],
    prince:['#gaAag#','#hccch#','.#DND#']
  };
  const littleEye=['.eee.','ewwee','ewwee','eeeAe','.bee.'];
  const bigEye=['..eee..','.eeeee.','eewweee','ewwweee','eAeeeee','eeeeese','.beeeb.','..bbb..'];
  const brightEye=['..eee..','.eeeee.','eewweee','ewwweee','eAeeeee','eeeeese','.DeeeD.','..dDd..'];
  function kitHead(ctx,left,top,skin,blinkNow,hurt){
    draw(ctx,left,top,1,'kit-face'+skin+blinkNow+hurt,blit=>{
      const stamp=(left,top,lines)=>blit(-7+left,-20+top,lines);
      const maK=skin==='maK';
      if(maK)blit(-7,-20,kitFace,outfits.maK.fur);
      else stamp(0,0,kitFace);
      if(blinkNow)stamp(3,5,['RrrRoooRrr','BeeboRBeeb','rrrPWWPrrr']);
      if(hurt)stamp(3,5,['eeRooooRee','reeRooReer','eePPWWPPee']);
      if(maK){
        stamp(2,-3,['..##...##','.#LV###sM#','#LVvVLVvm#','.##uvuVu#','...##.#']);
        stamp(-1,-2,['..##','.#sM##','#MmgmM#','#mgLgm#','.#smM#','..###']);
        stamp(-1,4,['.#','#g#','#l#','.#']);
      }else if(skin==='ninja'){
        stamp(0,-2,['.###.......###','#Cnn#.....#nnC#','#NCC#######CCN#',
          '.#nCCcccccCnn#','.#NNNNaaaNNNN#','..#NNNAcANNN#','..###########']);
        stamp(0,8,['.##.........##','.#n########nN#','..#NnCCCnnNN#','....#######']);
      }else if(skin==='pirate'){
        stamp(-1,-4,['......######','....##NNNNN#','#..#NNWWWWNN#..#','#g#NNNWeWeNNN#g#',
          '.#gghNNWWNNhgg#','..#CCggggggCC#','...##########']);
        stamp(1,4,['##','..##','...#NN#','...#NN#','....##']);
      }else if(skin==='prince'){
        stamp(1,-4,['......#','..#..#l#..#','#.#g#glg#g#.#','#lglghhhglgl#',
          '.#gggdmdggg#','.#hhghhhghh#','..#########']);
      }else if(skin==='rose'){
        stamp(1,-4,['..##.....##','.#sM##.##Ms#','#MmmMsMmmmM#','#mddmmmdddm#',
          '.##d###d###','...#...#']);
        stamp(0,0,['.##..##','#sz##K#','#Mgsm#','.#ms#','..##']);
      }
      return dot=>{
        const x=-7,y=-20;
        if(!blinkNow&&!hurt){
          if(skin!=='pirate')dot(x+4,y+5.5,littleEye);
          dot(x+10.5,y+5.5,littleEye);
        }
        if(skin!=='ninja'){
          dot(x+1.5,y+8,['.iii','PiP']);
          dot(x+12,y+8,['iii','iP']);
        }
        if(skin==='prince')dot(x+6,y+.5,['wM','.m']);
        if(maK)dot(x+.5,y,['W.M.','.glg','.h.']);
        if(skin==='ninja')dot(x+6.5,y+2,['wA.','.jj']);
        if(skin==='rose')dot(x+1,y+1,['W.M','.g']);
        if(skin==='pirate')dot(x+7,y-1.5,['ee.We','.WWe']);
      };
    });
  }
  const emberFur=tint({B:'#782132',b:'#ab2631',r:'#df2b1f',R:'#ff5513',
    o:'#ffb319',y:'#fff58c',W:'#fffce3',P:'#ffe49c',p:'#ffbf46',i:'#ff5644'});
  const emberTip=tint({W:'#fff989',P:'#ffba11',p:'#ff7713',b:'#bf1742',r:'#ef2134',
    R:'#ff4316',o:'#ff971d',y:'#fff698'});
  const blaze=[
    '......h','.....hh..h','..h..hg..h','..hh.glh.hg','h.hhgllghgt',
    'hghgllWllht','.hgllWWlght','..hglWlghh','...hglght','....thht'
  ];
  const cast=[
    '.......####',
    '..#####Roob#',
    '.#RooyyRbbB#',
    '#bRRrrBBBB#',
    '.#########'
  ];
  const flash=[
    '...l','...g..h','.h.lgh','..glgg','gllWWllg','..glg','..hgh','...h'
  ];
  function portrait(ctx,left,top,skin,fire,blinkNow,hurt,smile){
    const outfit=outfits[skin]||outfits.classic,maK=skin==='maK';
    draw(ctx,left,top,1,'face'+skin+fire+blinkNow+hurt+smile,stamp=>{
      const blit=(x,y,rows,palette)=>stamp(x,y,rows,palette||(fire?emberFur:outfit.fur));
      blit(-10, -29, head);
      if (blinkNow) blit(-5, -20, blink);
      if (smile) {
        blit(-5,-20,['rRRRroooooRRRrr','rreeRroooRReeRr','reRreRPPPPeRreR','iRRrrWWWWWbRRri']);
        blit(0,-16,['WeeeeeW','WemMmeW','WWeeeWW']);
      }
      if (hurt) {
        blit(-5, -20, squint);
        blit(1, -15, ['WWeW', 'eiie']);
      }
      costume(blit,skin,0,0);
      return dot=>{
        const x=-10,y=-29;
        const face=(u,v,lines)=>dot(x+u,y+v,lines);
        // Catchlights follow the skull, including the two-pixel forward lean.
        if(!blinkNow&&!hurt&&!smile){
          if(skin!=='pirate')face(6,9,maK?brightEye:bigEye);
          face(15,9,maK?brightEye:bigEye);
          if(maK){
            face(4,8.5,['e.....ee','.eeeeee..','..eee']);
            face(17.5,8.5,['.....e','..eee','ee']);
          }
        }
        if(skin!=='ninja'){
          face(2.5,12,['.iiii.','PiMiiP','.PiP']);
          face(18.5,12,['.iiii','iMiiP','.PP']);
          if(!hurt&&!smile)face(12,13,['.eeeee','eCeee.','.eee..','..e...']);
        }
        if(skin==='classic'||maK){
          face(2,1,['wwW.','W..P']);
          face(17,1,['WWw','..P']);
          if(!maK)face(7,4,['..Pyy..','yy...y']);
        }
        if(skin==='rose'||maK){
          const top=maK?-2:-1;
          face(.5,top+2,['.wM.M.','M..wwM','..wlgh','..lgh.','.M.hm.']);
          face(8,maK?0:-4,['.wM..','M..sm','....m']);
        }
        if(skin==='prince')face(8,-1.5,['.l....l','l.WM..g','.Mmmdd.','..ddd.']);
        if(skin==='pirate')face(11,-2.5,['.WWWWWW.','WeeWWeeW','WeeWWeeW','.WWbbWW.','..W.W.W']);
        if(skin==='ninja')face(9,4,['..AAA.','.w..aa','w..ccA','.a..j.']);
      };
    });
  }
  // Keep a small atlas of parts, never one canvas per combination of pose,
  // costume and time. The two limbs are independently articulated at draw time.
  const pieces=new WeakMap();
  function part(ctx,rows,x,y,palette=ink){
    let colors=pieces.get(rows);
    if(!colors){colors=new Map();pieces.set(rows,colors);}
    let image=colors.get(palette);
    if(!image){
      image=document.createElement('canvas');
      image.width=Math.max(...rows.map(s=>s.length))+2;
      image.height=rows.length+2;
      brush(image,1)(-25,-41,rows,palette);
      colors.set(palette,image);
    }
    Detail.draw(ctx,image,Detail.snap(x)-1,Detail.snap(y)-1);
  }
  const miniBoot=['.###','#brR#','.###'];
  const miniToe=['...##','.##rp#','#bbBB#','.####'];
  const miniHeel=['.##','#Rb##','#bBB#','.###'];
  const joint=['.###','#rob#','#brb#','.###'];
  const smallJoint=['.#.','#Rb#','.##'];
  const fist=['.###','#yRo#','#Rbrb#','#bBB#','.###'];
  const paw=['.##','#Ro#','#bb#','.##'];
  const farFur=tint({r:ink.b,R:'#b74831',o:ink.R,y:'#ec8056',b:ink.B,B:'#45223a',p:'#e16b46'});
  const miniCape=['....##mmD#','..##mmdDD#','#mmdDDDD#','#ghDD###','.###'];
  const miniSash=['.########','#glgglllgg#','#hhgghhhht#','.########'];
  const miniRibbon=['.###','#glg###','.#hhglg#','..##thh#','....###'];
  const miniStream=['.###...###','#glg###glg#','.#hglllghh#','#hhghghh##','.##.###'];
  const flare=['..A','A.w..j','.AwA','wwwwwA','..w..a','.jA'];
  const spark=['.A.','AwA','.A.'];
  const {sin,cos,PI}=Math,turn=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t;
  const limit=n=>Math.min(1,Math.max(0,n));
  function ease(n){const t=limit(n);return t*t*(3-2*t);}

  // The sole travels back exactly as far as the body travels forward during
  // contact. Then the heel lifts first, swings through, and reaches toe-up.
  function leg(ctx,mini,near,phase,run,air,rise,fall,dy,land,fur){
    const size=mini?.72:1,side=near?-1:1;
    const span=mini?31:38,contact=.33;
    const u=limit((phase-contact)/(1-contact)),lift=sin(PI*u);
    const reach=span*contact/2;
    const step=u===0?reach-span*phase:reach*(2*ease(u)-1)-size*1.4*sin(turn*u);
    let x=mix(side*size*(3.5+land*1.5),step,run);
    let y=-run*lift*size*(6.3-3.5*u);
    x=mix(x,side*size*(near?6.5+rise*1.8-fall:6.5+rise*2.2+fall),air);
    y=mix(y,-size*(near?.6+rise*1.1+fall:2.2+rise*.65-fall*2.2),air);
    const raised=air>.5?near&&fall<.75:run>.45&&u>.04&&u<.49;
    const forward=air>.5?!near&&fall<.86:run>.45&&u>.62&&u<.98;
    const shoe=mini?(raised?miniHeel:forward?miniToe:miniBoot):(raised?kick:forward?stride:boot);
    const color=near?fur:farFur;
    const hx=side*size*2,hy=dy-size*5;
    const kneeX=mix(hx,x,.52)+size*(.6+lift*run+.45*air);
    const kneeY=mix(hy,y-size*2,.45)-size*(2+air);
    part(ctx,mini?smallJoint:joint,kneeX-size*2.5,kneeY,color);
    if(air>.45||run>.45)
      part(ctx,mini?smallJoint:joint,mix(kneeX,x,.56)-size*2.5,mix(kneeY,y-size*4,.5),color);
    part(ctx,shoe,x-(mini?(forward?3:2.5):(forward?4.5:3.5)),y-shoe.length,color);
  }

  // Hands and feet on the same side swing in opposition. The far arm can
  // cast while the near arm continues balancing a stride or a jump.
  function hand(ctx,mini,near,phase,run,air,rise,fall,dy,lean,hold,hurt,castPower,fur){
    const s=mini?.68:1,side=near?-1:1;
    const shoulderX=side*4+lean*.6,shoulderY=dy/s-9;
    const sweep=-cos(turn*(phase-.14));
    let x=mix(side*6,side*4.1+sweep*6.2,run);
    let y=shoulderY+2-run*(1.2+2.5*Math.abs(sweep));
    x=mix(x,side*(11.3+fall+(!near?2*rise:0)),air);
    y=mix(y,shoulderY-(near?fall*1.9:rise*5.4)+.8*rise,air);
    if(hold&&!near){x=9;y=shoulderY;}
    if(hurt){x=side*10;y=shoulderY-3;}
    if(!near){
      x=mix(x,14,castPower);
      y=mix(y,-13,castPower);
    }
    const color=near?fur:farFur;
    const elbow=mini?smallJoint:joint;
    const ex=mix(shoulderX,x,.51)-.5,ey=mix(shoulderY,y,.54)+1;
    part(ctx,elbow,s*(shoulderX-2.5),s*(shoulderY-2),color);
    part(ctx,elbow,s*(ex-2.5),s*(ey-2),color);
    if(Math.abs(x-shoulderX)>7)
      part(ctx,elbow,s*(mix(ex,x,.5)-2.5),s*(mix(ey,y,.5)-2),color);
    part(ctx,mini?paw:fist,s*(x-2.5),s*(y-2.5),color);
  }

  function torso(ctx,dx,dy,skin,mini,fire,maK){
    const outfit=outfits[skin]||outfits.classic;
    draw(ctx,dx,dy,1,'torso'+skin+mini+fire,blit=>{
      if(maK&&mini)blit(-5,-9,miniLongyi);
      else if(maK)blit(-8,-13,longyi);
      else if(mini){
        blit(-3,-6,kitOutfits[skin]||kitOutfits.classic);
        blit(-5,-10,miniSash,outfit.sash);
      }else{
        blit(-6,-10,suits[skin]||body,fire?emberFur:outfit.fur);
        blit(-8,-14,scarf,outfit.sash);
      }
      return dot=>{
        if(maK&&mini)dot(-4,-5,['.L..w..L..w..L','L.Lw.wL.Lw.wL.L']);
        else if(maK){
          dot(-6,-7,['.L....w....L....w....L','L.L..L.L..L.L..L.L..L.L','.L....L....L....L....L']);
          dot(-1,-11,['.W.','WlW','.g.']);
        }else if(mini)dot(-4,-8,['ll.WWW','.h'],outfit.sash);
        else dot(-5,-11.5,['glll..lWWWll','.hgg'],outfit.sash);
      };
    });
  }

  // Menu and reunion actors have no simulation, so use their scene clocks.
  function sceneRig(pose,t,firing){
    const rig=Motion.neutral();
    if(pose==='run'){rig.lean=rig.run=1;rig.cycle=t*2.1;}
    if(pose==='jump'||pose==='fall'){
      rig.air=1;rig.vy=pose==='jump'?-220:220;rig.trail=rig.vy/300;
    }
    if(firing)rig.cast=0;
    return rig;
  }
  function hero(ctx,x,y,facing,pose,time,skin='classic',form='normal',firing=false,
                rig=sceneRig(pose,time,firing)){
    const outfit=outfits[skin]||outfits.classic;
    const mini=form==='mini',fire=form==='fire',s=mini?.68:1,maK=skin==='maK';
    const fur=fire?emberFur:outfit.fur||ink;
    const smile=pose==='smile',hold=pose==='hold'||smile,hurt=pose==='hurt';
    const blinkNow=(pose==='idle'||pose==='hold')&&time%3.4>2.4&&time%3.4<2.54;
    const {cycle,lean,trail,impact}=rig;
    const air=hurt?1:rig.air,run=rig.run*(1-air);
    const rise=ease(-rig.vy/290),fall=ease(rig.vy/320);
    const phase=cycle%1,other=(phase+.5)%1;
    const castTime=fire&&!hurt?rig.cast:1;
    const extend=1-ease((castTime-.25)/.75);
    const kickback=sin(PI*limit(castTime/.68))*(1-castTime);
    const land=sin(impact*PI*.79)*impact*1.55;
    const balance=lean-(kickback*.85);
    const bob=cos(2*turn*(phase-.14));
    const breath=(1-cos(time*4.6))*.44*(1-air)*(1-run);
    const dy=s*(breath+run*(bob-.65)+air*(.65-rise*1.7+fall*.25)+land*2.4);
    const dx=s*(2*balance+land*.65-(hurt?2:0));
    const headY=dy+s*(.4*land-.5*rise*air-.75*kickback);
    const flowing=run>.34||air>.2||hurt;
    const flutter=sin(time*5.3)+run*sin(turn*2*phase-1.9);
    ctx.save();
    ctx.translate(Detail.snap(x),Detail.snap(y));
    if(facing<0)ctx.scale(-1,1);

    // Secondary motion is out of phase with foot contact. The tip falls
    // behind on the ascent and lifts on descent, pivoting about the hips.
    const low=flowing&&trail<.45;
    const tailY=Math.min(-s*(low?10:13),dy*.6-s*(low?11.5:16)+s*(flutter*.88-trail*2.3));
    const tailX=s*(low?-22:-21)+.6*balance;
    const plume=mini?(low?kitTrail:kitTail):(low?(run>.5?tailRun:tailLow):tail);
    part(ctx,plume,tailX,tailY,fire?emberTip:fur);
    if(fire)part(ctx,blaze,tailX-1,tailY-7+sin(time*25)*.9,fur);
    if(skin==='prince')part(ctx,mini?miniCape:cape,-17*s,dy-13*s+s*(flutter*.65-trail*1.2));
    if(!maK){
      const stream=mini?(flowing?miniStream:miniRibbon):(flowing?streamer:ribbon);
      part(ctx,stream,s*(flowing?-20:-16)+(mini&&!flowing?-1.5:0),
        dy-s*(flowing?17:16)+s*(sin(time*7-1.2)-trail*2-run*bob*.65),outfit.sash);
    }

    if(extend<.7)hand(ctx,mini,false,other,run,air,rise,fall,dy,balance,hold,hurt,extend,fur);
    leg(ctx,mini,false,other,run,air,rise,fall,dy,land,fur);
    torso(ctx,dx*.36,dy,skin,mini,fire,maK);
    leg(ctx,mini,true,phase,run,air,rise,fall,dy,land,fur);
    hand(ctx,mini,true,phase,run,air,rise,fall,dy,balance,hold,hurt,0,fur);
    if(mini)kitHead(ctx,dx,headY,skin,blinkNow,hurt);
    else portrait(ctx,dx,headY,skin,fire,blinkNow,hurt,smile);
    if(extend>.12){
      // The first flash is centred on the straight shot at foot height - 13.
      const x=4+dx*.25-2*kickback-4*(1-extend),y=-15+(1-extend)*(4+dy);
      part(ctx,cast,x,y,fur);
      if(castTime<.34){
        const burst=castTime<.1?flash:castTime<.23?flare:spark;
        part(ctx,burst,17-burst.length/2,-13-burst.length/2);
      }
    }
    ctx.restore();
  }
  function maK(ctx,x,y,facing,pose,time){hero(ctx,x,y,facing,pose,time,'maK');}
  const shell = [
    '...XX..XXXXX',
    '...XLXXVLLLVXXX',
    '...XXVVVvvvvvvvXX',
    'XX.XVLwwVvuuXXXXXXX',
    'XLXVwwVVvvXnnNNNNNXX',
    '.XXVVVvvvXnNNNNNNNNX',
    '.XvvvuuuXNXXXNNNNXXX',
    '.XvuuvVvXNWWWXXXXWWX',
    'XuuuvLVuXNWWXeNNWeWX',
    'XuuuuvunXNWWXWXXWXWX',
    'XXnnnnnNXXWWWWXXWWXX',
    '.XNNNNNNNXXXXXXXXXX',
    '..XXXXXXXXXXXXXXXX',
  ];
  const antenna = [
    '.XX',
    'XVVX',
    'XvX',
    'XX',
    'X',
  ];
  const wingHigh = [
    '..XXX',
    '.XAwwX',
    'XAwwwX',
    'XwwwwAX',
    'XAAwwAX',
    '.XaAwAAX',
    '.XaAwAaX',
    '..XaAAaX',
    '...XaAAaX',
    '...XaAAaX',
    '....XaaaX',
    '.....XaaX',
    '......XX',
  ];
  const wing = [
    '..XXXX',
    '.XAAwwXX',
    'XAAwwwwwXX',
    'XwwwwwwwAAX',
    '.XAAwwAwwAAX',
    '..XaaAAwAwwaX',
    '...XXaaAAwAaX',
    '.....XXaaaaaX',
    '.......XXXXX',
  ];
  const wingLow = [
    '...XXXXXXXXX',
    '.XXAwwAwwAAAX',
    'XwwwwwwAwwaaaX',
    '.XAAwAAAAaaXX',
    '..XaaaaaXXX',
    '...XXXXX',
  ];
  const wingDown = [
    '.........XXXX',
    '......XXXAwAaX',
    '...XXXAwwAAaX',
    '.XXAwwwAAaaX',
    'XwwwwwAaaXX',
    'XAwwAaaXX',
    '.XaaaXX',
    '..XXX',
  ];
  // Positions relative to the shoulder. The far wing follows one cel later.
  const wingBeats = [
    [-7,-12,wingHigh],[-8,-11,wingHigh],[-10,-9,wing],[-11,-7,wing],
    [-12,-4,wingLow],[-12,-2,wingLow],[-11,-2,wingDown],[-10,-2,wingDown],
    [-11,-3,wingLow],[-11,-5,wingLow],[-10,-8,wing],[-9,-10,wingHigh],
  ];
  const farWing=tint({w:ink.A,A:ink.a,a:ink.c});
  const foot = [
    '.XXX',
    'XhogX',
    'XthohX',
    '.XXXX',
  ];
  const liftedFoot = ['...XX','.XXhoX','XhgoX','XhoX','.XX'];
  const farFoot=tint({g:ink.h,h:ink.t,o:ink.R,t:ink.r});
  // Contact lasts half a cycle. The planted foot travels backwards at the
  // patrol speed, then the toes curl up and swing ahead of the other foot.
  function bugStep(blit,x,phase,palette){
    const lift=[0,1,1,2,2,2,1,1];
    const dx=phase<=8?4-phase:[-4,-4,-3,-2,0,2,3,4][phase-8];
    const up=phase<8?0:lift[phase-8];
    blit(x+dx,-4-up,up>1?liftedFoot:foot,palette);
  }
  const flat = [
    '....XXXXXXXXXXXXX',
    '..XXVLwwVVvvvvvuXXXX',
    '.XvVvvvuuuuXXNNNNNNXX',
    'XvuuunuuuuXNWXWNNWXWX',
    'XNNNNNNNNNXNNWNNNNWNX',
    '.XXXXXXXXXXXXXXXXXXX',
  ];
  function bug(ctx, x, y, facing, kind, time, b) {
    if(kind==='squish'){
      const age=b?time-b.when:0;
      if(age>=.3)return;
      const spread=age<.04?0:age<.10?2:1;
      ctx.save();
      ctx.globalAlpha*=Math.min(1,(.3-age)*9);
      if(b&&b.fly)y+=150*age*age;
      draw(ctx,x,y,facing,'squish'+spread,blit=>{
        blit(-9-spread,-4,foot);
        blit(4+spread,-4,foot);
        blit(-10,-9+spread,flat);
      });
      ctx.restore();
      return;
    }
    const fly=kind==='fly';
    // World position keeps the feet planted when the camera moves. The menu
    // preview has no patrol, so it uses a free-running cycle instead.
    const distance=b?Math.round(b.x)*facing:Math.floor(time*36);
    const n=fly?Math.floor(time*48+(b?b.left*.19:0))%12:(distance&15);
    draw(ctx,x,y,facing,'b'+kind+n,blit=>{
      const dy=fly?(n<4?1:n>5&&n<10?-1:0):((n+2)%8<4?1:0);
      const twitch=fly?(n+3)%12<6:(n+1)%8<4;
      if(fly){
        const [u,v,rows]=wingBeats[(n+11)%12];
        blit(u+2,v-13+dy,rows,farWing);
        blit(-8,-6,['XXX......XXX','XNX......XNX','XXX......XXX']);
        blit(-9,-5+(n<5?1:0),foot,farFoot);
        blit(0,-5+(n<7?1:0),foot);
      }else{
        bugStep(blit,2,n,farFoot);
      }
      blit(5,-18+dy+(twitch?1:0),antenna);
      blit(-1,-18+dy-(twitch?0:1),antenna);
      blit(-10,-16+dy,shell);
      if(fly){
        const [u,v,rows]=wingBeats[n];
        blit(u-5,v-11+dy,rows);
      }else bugStep(blit,-8,(n+8)%16);
      return dot=>{
        if(!fly)dot(-6,-12+dy,['.wA.','AwwA','.ALV','..V']);
        dot(2.5,-8+dy,['.e......e','ewe....ewe','eee....eee','.e......e']);
        if(fly){
          const [u,v,rows]=wingBeats[n];
          dot(u-2,v-11+dy+(rows===wingDown?4:1.5),['.wAA.','w...A','A....']);
        }
      };
    });
  }
  window.Sprites = {hero, maK, bug};
})();
