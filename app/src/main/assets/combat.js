// Each pose is rendered once at native pixel resolution, then mirrored at draw time.
const Combat=(()=>{
  'use strict';
  const {floor,round,sin,abs}=Math;
  const frames=new Map();
  const palette={
    '#':'#181430',d:'#292048',D:'#462e61',p:'#603c83',P:'#8054b2',v:'#a67cff',V:'#dabaff',
    s:'#353855',S:'#576383',b:'#8494aa',B:'#abbec5',i:'#e4f5db',
    a:'#22748f',A:'#30c7c7',c:'#7bfaff',w:'#fffef0',
    m:'#571334',r:'#99203c',R:'#db3043',o:'#ff6232',O:'#ff9b3b',Y:'#ffdd58',y:'#fff99a',
    g:'#125245',G:'#138558',l:'#52be4d',L:'#94ef42',k:'#e8ff7a',
    t:'#1fb894',T:'#68ffd8',u:'#376bd3',U:'#83bafe',f:'#d3faff',
    h:'#9b245c',H:'#e63874',j:'#ff79a5',J:'#ffc9dc',z:'#391348'
  };
  function bossName(b){
    return guards[b.world]?.name||(b.kind==='dragon'?'FIRE DRAGON':'STONE GOLEM');
  }
  // Small enemies need many more wing and leg poses than a projectile. Give
  // them a snug cache so their extra frames don't each cost a boss-size canvas.
  const largeFrame=[96,65,48,57],smallFrame=[48,32,24,28];
  function sprite(ctx,x,y,dir,key,paint,blink=false,variant,frame=largeFrame){
    const [width,height,ax,ay]=frame;
    const hd=typeof Detail!=='undefined'&&Detail.enabled;
    if(hd)key='hd:'+key;
    let img=frames.get(key);
    if(!img){
      let finish;
      const color=hue=>variant&&variant[hue]||palette[hue];
      img=Art.canvas(width,height,c=>{
        function box(u,v,w,h,hue){
          c.fillStyle=color(hue);c.fillRect(u+ax,v+ay,w,h);
        }
        function stamp(u,v,rows,flip=false){
          for(let j=0;j<rows.length;j++){
            const row=rows[j];
            for(let i=0;i<row.length;i++){
              if(row[i]!=='.')box(u+(flip?-i:i),v+j,1,1,row[i]);
            }
          }
        }
        finish=paint(stamp,box);
      });
      // Chisel fine lines and catchlights into the larger silhouettes once.
      if(hd){
        img=Detail.enhance(img);
        const c=img.getContext('2d');
        if(finish)finish((u,v,rows)=>{
          rows.forEach((row,j)=>{
            for(let i=0;i<row.length;i++){
              if(row[i]==='.')continue;
              c.fillStyle=color(row[i]);
              c.fillRect((u+ax)*2+i,(v+ay)*2+j,1,1);
            }
          });
        });
      }
      frames.set(key,img);
    }
    ctx.save();
    ctx.translate(hd?Detail.snap(x):round(x),hd?Detail.snap(y):round(y));
    if(dir<0)ctx.scale(-1,1);
    if(blink)ctx.globalAlpha=.5;
    ctx.drawImage(img,-ax,-ay,width,height);
    ctx.restore();
  }
  const toad=[
    '......###....###',
    '.....#kLL#..#kLL#',
    '....#LwwwL##Lwwww#',
    '....#Lw##LkkLw##w#',
    '...#Llww#LLlLww#wL#',
    '..#LllGGllLLLlGGll#',
    '.#LllGllllLlGllllll#',
    '.#llGgg#####ggg####',
    '#llGGgGYyyyyYYYYYo#',
    '#GggGGGYYYYYOYOOO#',
    '.#gGGGGgOOOOOOoo#',
    '..##############'
  ];
  const frogFoot=['.###','#Lol#','#lGg#','.Gg####','.#LlllG#','..######'];
  const hindKick=['..####','.##llG#','#LlGG##','#Ggg#','.##g#','..#g#','.#OLl#','.#####'];
  const toeReach=['##','#G#','.##L#','..#G#','..#g#','...#O##','...#OOO#','....###'];
  const folded=['..####','.##llG#','#LlGG##','#Ggg##','#GgLlO#','.#####'];
  const pushOff=['....###','...#LlG#','..#llG#','.#lGG#','#lGg#','#Gg#','#g###','#OLlG#','.####'];
  // The jump and landing poses follow advanceTerrain's 0.78 s arc. A short
  // crouch at either end loads the legs before launch and absorbs the impact.
  function hopperPose(b,t){
    const phase=(t+b.left*.02)%1.65;
    if(b.y<b.base){
      if(phase<.10)return 'push';
      if(phase<.22)return 'rise';
      if(phase<.37)return 'tuck';
      if(phase<.48)return 'apex';
      if(phase<.60)return 'drop';
      return phase<.70?'reach':'brace';
    }
    if(phase>=.78&&phase<.96)return phase<.82?'low':phase<.89?'deep':'low';
    if(phase>1.49)return phase>1.57?'deep':'low';
    return (round(b.x)*b.dir%12+12)%12;
  }
  function frog(stamp,pose){
    const walk=typeof pose==='number';
    const low=pose==='low'||pose==='deep';
    const up=pose==='push'||pose==='rise';
    const tucked=pose==='tuck'||pose==='apex'||pose==='drop';
    let dy;
    if(walk){
      // Alternate toe contact while scuttling between hops.
      const step=pose<=6?3-pose:[-3,-2,0,2,3][pose-7];
      const lift=[0,1,2,2,2,1][pose%6];
      dy=(pose+1)%6<3?1:0;
      stamp(1+step,-6-(pose>=6?lift:0),frogFoot);
      stamp(-10-step,-6-(pose<6?lift:0),frogFoot);
    }else if(low){
      dy=pose==='deep'?3:2;
      stamp(dy,-6,frogFoot);
      stamp(-8-dy,-6,frogFoot);
    }else{
      dy=up?-2:pose==='apex'||pose==='brace'?0:-1;
      if(tucked){
        stamp(2,pose==='drop'?-6:-8,folded);
        stamp(-10,pose==='tuck'?-7:-8,folded);
      }else{
        stamp(up?2:5,up?-9:-8,toeReach);
        stamp(pose==='push'?-12:-10,pose==='push'?-9:-8,pose==='push'?pushOff:hindKick);
      }
    }
    stamp(-10,-15+dy,toad);
    // Keep the haunch in front, including when tucked tightly under the jaw.
    stamp(-10,-9+dy,['..####','.#LllG#','#LlGGg#','#lGgg#','.###']);
    return dot=>{
      for(const x of [-3,5])dot(x,-12+dy,['.###','##w#','####','.##.']);
      dot(-3,-9+dy,['.lLL....lLL','..k......k']);
      dot(-7,-7.5+dy,['k..','..L','G..']);
    };
  }
  const batHead=[
    '#....#.........#..#',
    '#P#.#v#.......#v#.#',
    '#vV#rR########rRvV#',
    '#PoRrmDvPPvDPrrRoP#',
    '.#mmdpPpppPppddmm#',
    '..#DDdddddddddDd#',
    '..#d######d#####d#',
    '..#d#YOY#####YYO##',
    '..#D#yYw#DPP#Yyw##',
    '...#d###PvPvv###d#',
    '...#pdDdd###ddDP#',
    '....#Pd#wrrrw#p#',
    '.....#d#wmmmw#d#',
    '......##ddddd##',
    '........#####'
  ];
  const batWings=[
    ['.....##','....#v#','...#vP#','..#vPp#','.#vPpd#','.#vPpd#','#vPpRr#','#ppRor#','#pRrm##','#Rrm#.#','#m##..#','##'],
    ['.......###','.....##vPp#','...##vPpd#','..#vPppdd#','.#vPpRroR#','#vPpRormm#','#ppRorm##','#pRrm##.##','#rm##....#','#r#','#m#','##'],
    ['..........###','.......###vPp#','.....##vPPpd#','...##vPpppd#','..#vPppRroR#','.#vPpRormm#','#ppRorm#mm#','#pRrm##.###','#rm##.....#','#r#','##'],
    ['...........####','......#####vVvp#','...###vPPppppd#','.##vPppdDrrm#','#PvppDRRorm#','#pDdRorm#rm#','#dRrrm##.###','#rrm##.....#','#m##','##'],
    ['.....#########','..###vPvVPPppp#','.#vPpppppdDD##','#PvppdDrrm##','#pDdRorrrmm#','#dRrrm##.###','#rm##......#','##'],
    ['.#######','##PvvPPp##','#vPpppdDpp##','#PpdDrRRrmpP#','#drmmoorrrmP#','.##.##mrm#mP#','......##m.#d#','.......##..##'],
    ['###','#vP###','#vPPpp##','#pdDRrpP#','#rmmoormP#','##.#mromP#','....#mrm#p#','.....#rm#d#','......##.##']
  ];
  // Shoulder roots stay beneath the head. The membranes fold on the slower
  // recovery stroke, and the toes lag the body by a few frames.
  function bat(stamp,n){
    const spread=[0,1,2,3,4,5,6,6,5,4,3,2,1,0][n];
    const dy=[0,1,1,1,0,0,-1,-1,-1,-1,-1,0,0,0][n];
    const top=[-22,-20,-18,-15,-12,-10,-9][spread]+dy;
    const wing=batWings[spread];
    stamp(-6,top,wing,true);stamp(6,top,wing);
    stamp(-9,-16+dy,batHead);
    const tuck=n>=8&&n<13;
    stamp(-4,-3+(tuck?-1:0),tuck?['.##.##','#O###O#','##...##']:['##...##','#O#.#O#','.##..##']);
    return dot=>{
      dot(-5,-9+dy,['OYYY.','YwwYO','YYwY.','.OO.']);
      dot(4,-9+dy,['.YYY','OwwYO','.YwY.','.OO.']);
      dot(-3,-5+dy,['wi.......iw','.w.......w.']);
      dot(-1,-6+dy,['PPPPP','.v.v']);
    };
  }
  function enemy(ctx,b,cam,t){
    const flying=b.kind==='bat',age=b.dead?t-b.when:0;
    if(age>=.3)return;
    let y=b.y,pose;
    if(b.dead){
      pose=age<.04?0:age<.10?2:1;
      y+=150*age*age;
      if(!flying)y=Math.min(y,b.base);
      ctx.save();ctx.globalAlpha*=Math.min(1,(.3-age)*9);
    }else if(flying){
      pose=floor(t*42+b.left*.13)%14;
    }else{
      pose=hopperPose(b,t);
      if(b.y<b.base){
        const w=round(8-(b.base-b.y)*.1);
        ctx.fillStyle='#29132957';
        ctx.fillRect(round(b.x-cam)-w,b.base-1,w*2,2);
      }
    }
    sprite(ctx,b.x-cam,y,b.dir,b.kind+(b.dead?'flat':'')+pose,(stamp,box)=>{
      if(b.dead){
        const h=6-pose,w=9+pose;
        box(-w,-h,w*2,h,'#');box(2-w,-h-2,w*2-4,2,'#');
        box(1-w,-h,w*2-2,h-1,flying?'p':'G');
        box(-6,-h-1,9,2,flying?'v':'L');box(6,-h,3,2,'w');
        return;
      }
      return flying?bat(stamp,pose):frog(stamp,pose);
    },false,null,smallFrame);
    if(b.dead)ctx.restore();
  }
  // Carved slate shell and gold circlet mirror the faces on the Stone Watch columns.
  const golemHead=[
    '......###..........###',
    '..####OYO##########OYO####',
    '.#iBBBBOOiiiiiiiiiiOOBBBBS#',
    '.#BBBbbBBBBBBBBBBBBBBBbbbSS#',
    '#iBbbbbbSSSbbbbbbbbbbSSSSSs#',
    '#BBbbbbbSSSbbByybbbbbSSSSSs#',
    '#BBbbbbbbbbbbYOOYbbbbbSSSSs#',
    '#BbSSSSbbbbbbbYYbbbbbbSSSSs#',
    '#BbSSSSSSbbbbbbbbbbbSSSSSSs#',
    '#BbS#####SSbbbbbbbSS######s#',
    '#BbS########SbbbS#########s#',
    '#BbS#aaaaa###Sbb###aaaaaa#s#',
    '#BbS#AAAAAAA##bb##AAAAAAA#s#',
    '#BbS#wwwwccA##bb##wwwwccA#s#',
    '#BbS#ccccAAA##BB##ccccAAA#s#',
    '#BbSS#######sBBBbs#######Ss#',
    '#bSSSSSSSSSsBBBBbsSSSSSSSSs#',
    '.#SSSSSSSSSssbbbssSSSSSSSs#',
    '.#bbSS#################SSs#',
    '..#bSS##b#b#b#b#b#b#b##Ss#',
    '..#SSSs###############ssS#',
    '...##ssssssssssssssssss##',
    '.....##################'
  ];
  const fist=[
    '...########',
    '..#iiBBBbbb#',
    '.#iBBbbbbbSS#',
    '#iBbbbbbSSSs#',
    '#BbSbbbSSSSs#',
    '#bbSbbSSSSss#',
    '#SSSSSSSsss#',
    '#ssssssssss#',
    '.#yyYYYYYO#',
    '.#YOOOOOOr#',
    '.##########',
    '#iBBbBBbBBb#',
    '#BbSSbbSbbSS#',
    '#BbSSbbSbbSS#',
    '#SbSSSbSSSSs#',
    '#sSssSSsSSss#',
    '.###########'
  ];
  const foot=['..########','.#SbbSSsSs#','.#SSSSSsSs#','.##########','#iBBBBBBBbb#','#bbbbbbbbSS#','#SSSSSSSSss#','############'];
  function golem(stamp,box,n,charging,air){
    const dy=charging?2:air?-1:n===1||n===3?1:0;
    for(const x of [-11,4]){
      box(x,-13,8,8,'#');box(x+1,-12,6,6,'s');box(x+2,-11,2,5,'S');
    }
    stamp(-13,-8+(n===3&&!air&&!charging?-1:0),foot);
    stamp(2,-8+(n===1&&!air&&!charging?-1:0),foot);
    box(-15,-25+dy,30,16,'#');box(-13,-24+dy,26,14,'S');box(-11,-22+dy,22,12,'b');
    box(-12,-14+dy,24,3,'S');box(-9,-12+dy,19,3,'s');
    for(let i=-5;i<=5;i++){
      const w=5-abs(i);
      box(-w,-14+dy+i,2*w+1,1,'#');
      if(w>0)box(1-w,-14+dy+i,2*w-1,1,charging?'o':'A');
      if(w>1)box(2-w,-14+dy+i,2*w-3,1,charging?'Y':'c');
    }
    box(0,-16+dy,1,4,'w');
    const raised=air||charging,arm=raised?-36:-25+dy;
    box(-21,-23,42,4,'#');
    stamp(raised?14:12,arm-(n===1?1:0),fist);
    stamp(raised?-25:-23,arm-(n===3?1:0),fist);
    stamp(-13,-40+dy,golemHead);
    if(charging){
      for(const x of [-8,4]){
        box(x,-28+dy,7,3,'o');box(x,-27+dy,7,1,'y');
      }
    }
    return dot=>{
      const top=-40+dy;
      // A split stone brow, bevelled crystal lenses and a cut jewel in the breastplate.
      dot(-10,top+3,['iii......','...BB....','.....S...','....S....','...SS....','....Bs...']);
      dot(7,top+4,['..BB...','..s....','.s.B...','s......']);
      dot(-.5,top+5,['.wwYY','wYYOOY','.YOOY','..YY']);
      for(const x of [-8,5]){
        dot(x,top+12,charging?['..wwyy','ywwwwy','..yyYY']:['..ccAA..','.cw.ccA.','wwwwccA.','..cccAA.']);
      }
      for(let k=0;k<5;k++)dot(-4.5+k*2,top+19,['B','S']);
      dot(-2,-16+dy,charging?['....w','...wy','..wy.','.wy..','w...w']:['....w','...wc','..wc.','.wc..','w...w']);
      for(const [x,f] of [[raised?14:12,1],[raised?-25:-23,3]]){
        const y=arm-(n===f?1:0);
        dot(x+2,y+2,['.iii','i..B','..B']);
        dot(x+3,y+8,['.wwYY....Y','yy.......Y']);
        dot(x+1,y+11,['ii....i.....i','B....B.....B']);
      }
    };
  }
  const dragonHead=[
    '....#....##',
    '...#Y#..#y#......##',
    '...#yY##yY#.....#y#',
    '....#YY#YO##...#yY#',
    '.....#OOORRR###YYO#',
    '..####RooOOOoooOO#',
    '.#YYrooOOooooooRo#',
    '..#YoRRooRoRRRoooR#',
    '...#RRRRRRRrrrRooRR#',
    '####Rr####RrrrRRRRR##',
    '#YYoRm#YY###rRRooRrR##',
    '.#YORm#yYwY##RooOoo####',
    '..#RRm#y#YY#oooOOooRooo#',
    '...#rr#Y#Yw#ooOooROoooRo#',
    '...#rrm###mRoROOoooOomom#',
    '...#mrRRRRRrRoooooRRRRRR#',
    '....#mrrrrrrmmmmmmmmmmm#',
    '....#Rrm##w########w###',
    '....#rrm##w########w#',
    '....#rmOYYOOOOOOOOOo#',
    '.....#mOoOOOOOOOOoo#',
    '.....#rrmm#########'
  ];
  const dragonTorso=[
    '.......##########',
    '....###RroooOYYOY#',
    '...#RRoRoRoOyyYYY#',
    '..#RooooOROYyyyYYO#',
    '.#RoooooRoOooooooo#',
    '.#RRoRooRoOyyyYYYO#',
    '#rRRoRRoRoOYYYYYYO#',
    '#RoRrRRoRrOooooooO#',
    '#RrrrRRrRrOYYYYYOo#',
    '#rrrrrRRrrOYYYYYOo#',
    '#mrrooRrrrOoooooo#',
    '.#rRRoRRrrOYYYOo#',
    '.#rROoRRrrOOOOo#',
    '..#rRRrrmmmmmm#',
    '...###########'
  ];
  const claw=['..#####','.#RooRR#','#RrrroRr#','#rrrRRRO##','#rrrRryyYy#','#mmmmmmYYYO#','.##########'];
  const wing=[
    '............##',
    '.........###o#',
    '.......##oRR#',
    '.....##oRrr#',
    '...##oRrRrr#',
    '..#oRrRrYOr#',
    '.#oRrROYYYr#',
    '.#RrROYOoOr#',
    '#oRrOYooRoR#',
    '#RrOYooRRRoR#',
    '#rOYooRRrRrR#',
    '#rOYooRrrRrrR#',
    '#rOOoRrmmRrrR#',
    '#rOoRrm##mrroR#',
    '#rOrrm#..#mrRR#',
    '#rRrm#....#mRrR#',
    '#Rrm#......#mRrR#',
    '#rm#........#mRrR#',
    '#r#..........#mRr#',
    '##............#mR#',
    '...............#m#',
    '................##'
  ];
  function dragon(stamp,box,n,charging,air){
    const dy=charging?1:(n%2?0:-1);
    const flap=[0,2,6,2][n];
    // A waving tail behind the hind leg with a separate flame tuft.
    for(let i=26;i>=4;i--){
      const y=-10+round(sin((i-7)*.17+n*1.57)*2)-Math.max(0,i-17);
      const w=i<14?4:i<21?3:2;
      box(-i-3,y-w,1,w*2+1,'#');box(-i-3,y-w+1,1,w*2-1,'r');
      box(-i-3,y-w+1,1,w,'R');
    }
    stamp(-33,-29+dy,['...#..#','..#o#.#o#','.#oOo#Oo#','.#oYYYOr#','#OYyyYYR#','#rYywYOr#','#roYYOrm#','.#rrorr#','..#rrm#','...###']);
    // Two layered wings fold toward the tail and stay rooted at the shoulder.
    stamp(-4,-40+flap,wing,true);
    stamp(-26,-34+flap,wing);
    box(-12,-22,11,8,'#');box(-11,-22,10,7,'r');
    box(-9,-11,16,7,'#');box(-8,-11,14,6,'r');
    stamp(-12,-21+dy,dragonTorso);
    stamp(1,-7,claw);stamp(-12,-7,claw);
    stamp(-6,-40+dy,dragonHead);
    stamp(-10,-21+dy,['...#####','..#RoRoR#','.#RoRRrr#','.##RrrrR###','..#rRRoRryy#','...#rrRryyO#','....####YY##','........##']);
    if(charging){
      box(4,-22+dy,14,3,'o');box(8,-21+dy,11,2,'y');
      box(12,-22+dy,6,1,'w');
    }
    return dot=>{
      const top=-40+dy;
      dot(1,top+10.5,['.yyy..','ywwyyY','yywwY.','Y##YY.','Y##Yy.','O##YO.','r##Or.']);
      dot(7,top+10,['..O....','.....O.','.Y.....','...O..o']);
      dot(15,top+13,['OO...OO','m#...m#']);
      dot(-2,top+6,['...O....O','..OY...OY','.Oo...Oo']);
      for(const x of [4,13])dot(x,top+17,['www','wwi','.wi','.w']);
      for(let i=0;i<3;i++){
        dot(-20+i*2,-26+flap-i*2,['...y','..Y.','.O..','o...']);
        dot(-6+i*2,-16+dy+i*3,['o..o','oOOo','.RR.']);
      }
      dot(-30,-26+dy,['..y.','..wy','.www','wywy','.YY.']);
      if(charging)dot(8,-22+dy,['....yywwwwyy','yywwwwwwwwwwyy','....yywwwwyy']);
    };
  }
  // A scanline brush for jointed silhouettes. Rasterise once per pose, on
  // the same pixel grid as the hand-drawn faces, before the HD detail pass.
  function brushes(stamp,box){
    function ellipse(x,y,w,h,color){
      for(let i=-h;i<=h;i++){
        const r=round(w*Math.sqrt(1-i*i/((h+.25)*(h+.25))));
        box(x-r,y+i,2*r+1,1,color);
      }
    }
    function line(x,y,u,v,color,r=0){
      const n=Math.max(abs(u-x),abs(v-y),1);
      for(let i=0;i<=n;i++)
        box(round(x+(u-x)*i/n)-r,round(y+(v-y)*i/n)-r,2*r+1,2*r+1,color);
    }
    function poly(points,fill,edge='#'){
      const ys=points.map(p=>p[1]);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const row=[];
        for(let i=0;i<points.length;i++){
          const [x,a]=points[i],[u,b]=points[(i+1)%points.length];
          if((a>y)!==(b>y))row.push(round(x+(u-x)*(y-a)/(b-a)));
        }
        row.sort((a,b)=>a-b);
        for(let i=0;i<row.length;i+=2)box(row[i],y,row[i+1]-row[i]+1,1,fill);
      }
      if(edge)points.forEach(([x,y],i)=>{
        const [u,v]=points[(i+1)%points.length];
        line(x,y,u,v,edge);
      });
    }
    function orb(x,y,w,h,shade,base,lit){
      ellipse(x,y,w,h,'#');
      ellipse(x,y,w-1,h-1,shade);
      ellipse(x,y-1,w-1,h-2,base);
      if(lit)ellipse(x-1,y-2,Math.max(1,w-3),Math.max(1,h-3),lit);
    }
    return {stamp,box,ellipse,line,poly,orb};
  }
  const pulse=[0,1,2,1,0,-1,-2,-1];
  const sides=[-1,1];
  const fleck=['..w..','..w..','wwwww','..w..','..w..'];
  function mantis({stamp,box,line,poly,orb},n,charge,air,attack){
    const sway=pulse[n],y=-24+(charge?2:round(sway*.6)),x=attack?4:1;
    for(const s of sides){
      const knee=s*13,foot=knee+(s>0?3:-3)+sway;
      const top=y-7+s*pulse[(n+1)%8]-(air?5:0);
      poly([[0,y+7],[s*9,top+3],[s*20,top],[s*18,y],[s*10,y+9],[0,y+12]],'G');
      poly([[s*2,y+7],[s*10,top+4],[s*19,top+2],[s*14,y+1]],'t',null);
      line(0,y+9,s*18,top+2,'L');
      for(const a of [9,13])line(s*a,y+6-a,s*(a+4),y+7-a,'g');
      const fy=air?-4:Math.min(0,-s*sway)-1;
      line(s*2,y+13,knee,-11,'#',2);line(knee,-11,foot,fy-1,'#',1);
      line(s*2,y+13,knee,-11,'G',1);line(knee,-11,foot,fy-1,'L');
      box(foot-2,fy,6,1,'#');
    }
    orb(0,y+11,9,10,'g','G','t');
    stamp(-5,y+12,['GgGLkkkkLGG','.gGGlllGGg','.GGgggggGG','...GLkkLG']);
    orb(x,y+4,6,8,'G','l','L');
    for(const s of sides){
      const elbow=10*s,heel=17*s;
      const tip=charge?-43:attack?-12+3*s:air?-33:-28+s*sway;
      line(x,y+3,elbow,y+8,'#',2);line(elbow,y+8,heel,y+6,'#',2);
      line(x,y+3,elbow,y+8,'t',1);line(elbow,y+8,heel,y+6,'L',1);
      if(attack){
        poly([[s*13,y+3],[s*25,y-1],[s*26,tip],[s*23,tip-3],[s*14,y+7]],'T');
        line(s*17,y+3,s*25,y+1,'w');
      }else{
        const h=y+7;
        poly([[s*13,h],[s*16,tip+8],[s*23,tip],[s*21,h-2],[s*18,h+2]],'t');
        poly([[s*17,h],[s*17,tip+8],[s*22,tip+2],[s*20,h-3]],'T',null);
        line(s*21,tip+3,s*19,h-4,'w');
        line(s*14,h-1,s*17,tip+8,'k');
      }
      orb(heel,y+6,3,3,'g','G','k');
      line(x+4*s,y-8,x+9*s+sway,y-16,'#',1);
      line(x+4*s,y-8,x+9*s+sway,y-16,'T');
      box(x+9*s+sway-1,y-17,3,2,'k');
    }
    // A triangular mask and two slanted compound eyes.
    poly([[x-12,y-9],[x-6,y-13],[x+6,y-13],[x+12,y-9],[x+10,y-2],[x+2,y+3],[x-3,y+3],[x-10,y-2]],'G');
    poly([[x-10,y-9],[x,y-12],[x+10,y-9],[x,y-4]],'l',null);
    stamp(x-2,y-12,['..k..','.kyk.','kywyk','.kTk.','..T..']);
    for(const s of sides){
      stamp(x+s*11,y-9,['###......','#kL###...','#ykkLL###','#gYYyykL#','.##gkYYy#','...######'],s>0);
      box(x+s*6,y-6,2,2,charge?'R':'#');
    }
    stamp(x-4,y-2,['###lLl###','.w#ggg#w.','..w###w..']);
    return dot=>{
      for(const s of sides){
        dot(x+s*8-1,y-6.5,['wwk','wkL']);
        dot(s*17-1,y+5,charge?fleck:['.wwT','wTk.']);
      }
      dot(x-1,y-11,fleck);
    };
  }

  function crab({stamp,box,line,orb,poly,ellipse},n,charge,air,attack){
    const y=-17+round(pulse[n]*.6)+(charge?2:0);
    for(const s of sides){
      for(let i=0;i<3;i++){
        const u=(17-i*5)*s,footY=air?-5:-2+Math.min(0,pulse[(n+i*3+(s>0?0:4))%8]);
        const joint=-9-i;
        line(s*(9-i*3),y+5,u,joint,'#',2);line(u,joint,u+s,footY,'#',1);
        line(s*(9-i*3),y+5,u,joint,'O',1);line(u,joint,u+s,footY,'Y');
        box(u-2,footY,5,2,'#');box(u-2,footY,4,1,'o');
      }
      line(s*9,y,s*19,y-5,'#',3);line(s*9,y,s*19,y-5,'o',2);
      const palmY=(charge?-32:attack?-22:-28)+s*pulse[n]+2;
      line(s*15,y-3,19*s,palmY,'#',2);line(s*15,y-3,19*s,palmY,'Y',1);
    }
    orb(0,y,16,11,'r','o','O');
    ellipse(0,y-2,13,7,'Y');
    for(const s of sides){
      orb(s*5,y-10,4,6,'o','Y','y');
      box(s*5,y-13,3,5,'#');box(s*5,y-13,2,1,'w');
      orb(s*10,y,3,3,'u','A','c');
      box(s*6-1,y+4,3,2,'u');box(s*6,y+4,1,1,'c');
    }
    stamp(-6,y-6,['##.........##','oo###...###oo','OO...###...OO','...#######...','..#w#w#w#w#..','...#rrrrr#...','....#####....']);
    for(const s of sides){
      const h=(charge?-32:attack?-22:-28)+s*pulse[n],x=s*(attack?21:18);
      const gap=charge?5:attack?0:2+pulse[(n+(s===1?3:0))%8];
      // Pincer thumb stays rooted as the outer claw opens.
      poly([[x-s*6,h],[x-s*7,h-8],[x-s*4,h-10],[x+s,h-7],[x-2*s,h-6],[x+2*s,h],[x,h+2]],'O');
      poly([[x+s,h+3],[x+s*2,h-4],[x+s*gap,h-12],[x+s*(6+floor(gap/2)),h-7],[x+7*s,h],[x+4*s,h+5]],'Y');
      orb(x,h+2,7,6,'r','o','O');
      line(x-s*5,h-8,x-s*4,h-6,'y');line(x+s*(gap+1),h-8,x+4*s,h-3,'w');
      ellipse(x-2,h+1,3,2,'Y');
    }
    return dot=>{
      for(const s of sides){
        dot(s*5,y-12,['www','wwy','w..']);
        dot(s*10-1,y-1,['www','wcA']);
        dot(s*(attack?21:18)-2,(charge?-32:attack?-22:-28)+s*pulse[n],fleck);
      }
    };
  }

  function owl({stamp,box,poly,orb,line,ellipse},n,charge,air,attack){
    const beat=pulse[n],y=-20+(charge?2:round(beat*.65));
    for(const s of sides){
      const tip=charge?-38:attack?-16:air?-27+beat*4:-20+beat*3;
      for(let i=0;i<4;i++){
        const x=s*(25-3*i),v=tip+6*i;
        poly([[8*s,y-3],[x,Math.min(-6,v)],[x-s,Math.min(-4,v+6)],[s*8,y+11]],'U');
        poly([[9*s,y-1],[x-s,Math.min(-6,v+2)],[s*10,y+8]],i%2?'c':'f',null);
        line(x-s,Math.min(-6,v+2),s*11,y+1,'w');
      }
      const lift=air?4:Math.max(0,s*beat);
      stamp(4*s,-6-lift,['.#####','#yYYYO#','#YO#YOY#','#O##O#O#','.#..#.#'],s===-1);
    }
    orb(0,y+4,12,11,'u','U','f');
    for(let i=0;i<3;i++)for(const s of sides)stamp(s*(2+i*2),y+11-i*3,['c..c','uccu','.uu.']);
    for(const s of sides){
      poly([[s*12,y-7],[s*15,y-21],[s*5,y-14],[s,y-9]],'f');
      line(s*13,y-17,s*9,y-10,'U',1);
    }
    orb(0,y-6,15,12,'u','U','w');
    for(const s of sides){
      ellipse(6*s,y-5,7,8,'p');
      orb(6*s,y-5,5,6,'d',charge?'O':'v',charge?'Y':'V');
      ellipse(6*s+1,y-5,2,4,'#');
      box(6*s-1,y-7,2,2,'w');
      stamp(s*14,y-15,['wwwww..','wffffwww','.UUUfffww..','..ppUUUffww..','....ppUUUffwww','.......ppUUUfw','.........pppU'],s>0);
      line(s*11,y-1,s*9,y+2,'V');
    }
    stamp(-3,y-4,['.#####.','#yYYYOO#','.#YOO#.','..#O#..','...#...']);
    stamp(-3,y-17,['...u...','..ucu..','.ucwcu.','ucwwwcu','.ucwcu.','..ucu..','...u...']);
    return dot=>{
      dot(-1,y-15,fleck);
      for(const s of sides){
        dot(s*6-1,y-8.5,['.wwww','wwwww','www..','ww...']);
        dot(s*6+1.5,y-3,['..fc','.cUf']);
        dot(s*4-1,y+6,['.ww..','f.ww.','U..ww']);
      }
    };
  }

  function jelly({stamp,box,orb,line,ellipse},n,charge,air,attack){
    const dy=pulse[n],y=-25+(charge?2:dy),w=16+(charge?2:-dy);
    for(let i=-3;i<=3;i++){
      const phase=n*Math.PI/4+i*.91;
      const len=Math.min(20,round(20-abs(i)*1.2-sin(phase)*1.5))-(attack?3:0);
      const root=i*4;
      const sway=j=>root+round(sin(phase+j*.34)*(.5+j*.14));
      for(let pass=0;pass<2;pass++)for(let j=0;j<len;j++){
        const r=pass?(i%2?0:1):(i%2?1:2);
        const x=sway(j);
        box(x-r,-23+j,2*r+1,pass?2:3,pass?(i%2?'v':'A'):'#');
        if(pass&&!((j+n)%6))box(x,-23+j,2,2,'w');
      }
      orb(sway(len-1),-23+len,2,2,'u',charge?'Y':'c','w');
    }
    // The bell pulses out as the tentacles pull in.
    orb(0,y,w,14,'D','p','v');
    ellipse(-2,y-5,10,7,'V');
    ellipse(-1,y-3,10,6,'v');
    for(const s of sides){
      line(s*4,y-11,s*10,y-5,'P',1);
      line(s*4,y-11,s*10,y-5,'c');
      stamp(s*12,y-4,['cc...','wwc..','.cc..'],s>0);
    }
    ellipse(0,y+3,w-2,6,'D');
    for(let i=-2;i<=2;i++){
      const x=round(i*(w-3)/2),v=y+8+abs(i%2);
      orb(x,v,4,3,'u','A','c');
    }
    stamp(-4,y-12,['...ccccc.','..cwwwc..','..cwwc...','.cwwwccc.','.ccccwwc.','....cwc..','...cwc...','..cc.....']);
    for(const s of sides){
      const x=s*6;
      ellipse(x,y+2,3,4,'#');
      box(x-1,y,3,5,charge?'Y':'c');box(x-1,y,2,3,'w');
    }
    return dot=>{
      dot(-8,y-9,['...wffww','..wwww..','.wc.....','ww......']);
      for(let i=-2;i<=2;i++)dot(round(i*(w-3)/2)-1,y+7+abs(i%2),fleck);
    };
  }

  function beetle({stamp,box,poly,orb,line,ellipse},n,charge,air,attack,rolling){
    const y=-16+(charge?2:round(pulse[n]*.5));
    if(rolling){
      orb(0,-20,18,18,'m','d','s');
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3+n*Math.PI/4;
        const at=(r,k)=>[round(r*Math.cos(a+k)),round(-20+r*sin(a+k))];
        const tip=at(19,0);
        poly([at(16,-.35),tip,at(16,.36),at(9,.27),at(6,-.4)],'d');
        line(...at(17,-.2),...at(8,.15),'o',1);
        line(...at(16,-.2),...at(8,.15),'Y');
      }
      orb(0,-20,7,7,'r','o','Y');
      stamp(-4,-24,['...##...','..#yY#..','.#yYYO#.','#yYYYOO#','.#YYOO#.','..#OO#..','...##...']);
      return dot=>dot(-2,-22,fleck);
    }
    for(const s of sides)for(let i=0;i<3;i++){
      const u=(9+4*i)*s,h=-2+Math.min(0,pulse[(n+i*3+(s>0?0:4))%8])-(air?4:0);
      line(s*6,y+3,u,-11-i*2,'#',2);line(u,-11-i*2,u+2*s,h,'#',1);
      line(s*6,y+3,u,-11-i*2,'r');line(u,-11-i*2,u+2*s,h,'o');
      box(u-2,h,6,2,'#');
    }
    orb(-1,y-2,17,14,'m','d','s');
    for(const s of sides){
      const u=s*14;
      poly([[s*2,y-12],[u,y-10],[s*17,y-1],[u,y+9],[s*5,y+11],[s*2,y+4]],'d');
      line(u,y-7,u-s*3,y-2,'R',1);line(u-s*3,y-2,u,y+4,'o',1);
      line(u,y-7,u-s*3,y-2,'Y');line(u-s*3,y-2,u,y+4,'Y');
      line(u-s*3,y+5,u-s*6,y+8,'o');
      line(u-s*5,y-10,u-s,y-8,'b');
    }
    orb(1,y+2,11,10,'m','d','s');
    const tip=charge?-36:attack?-34:y-24;
    poly([[-4,y-5],[-2,tip+7],[-6,tip+2],[-2,tip], [2,tip+4],[7,tip],[9,tip+3],[5,tip+9],[5,y-6],[1,y-3]],'O');
    line(0,y-6,1,tip+7,'Y',1);line(0,y-6,1,tip+7,'y');
    line(2,tip+6,7,tip+2,'Y');
    for(const s of sides){
      stamp(1+9*s,y-3,['##......','#o###...','#YyyY###','.oYYYoo#','..######'],s>0);
      stamp(1+10*s,y+4,['###.....','#OO###..','#YYYOO##','.##Yyyy#','...####.'],s>0);
    }
    return dot=>{
      dot(-1,tip+7,fleck);
      for(const s of sides){
        dot(s*6,y-1,['.wwww','wwYY.']);
        dot(s*12,y-5,['o.Y','..Y','..y']);
      }
    };
  }

  function fox({stamp,box,orb,line,poly,ellipse},n,charge,air,attack){
    const y=-23+(charge?2:round(pulse[n]*.6)),x=attack?3:1;
    // Five flowing plumes, each with a cream tip and a staggered wave.
    for(let i=-2;i<=2;i++){
      const side=i>0?1:-1;
      const bend=pulse[(n+i+8)%8],reach=abs(i)===2?24:18;
      const u=i?reach*side+bend:-9+bend;
      const v=i?(abs(i)===1?-33:-20)+bend:y-13;
      const foot=side*10;
      const arc=j=>{
        const f=j/12;
        return [round(foot+(u-foot)*f+side*4*sin(f*Math.PI)),round(-7+(v+7)*f-2*f*f)];
      };
      for(let layer=0;layer<2;layer++)for(let j=0;j<=12;j++){
        const [a,b]=arc(j),r=round(2+3*sin(j*.25))+(layer?0:1);
        ellipse(a,b,r,r,layer?(j>9?'J':j>6?'j':'H'):'#');
        if(layer)ellipse(a-1,b-1,r-1,r-1,j>9?'w':j>6?'J':'j');
      }
    }
    for(const s of sides){
      const h=air?-3:Math.min(0,s*pulse[n]);
      stamp(s*3,-7+h,['.#####.','#jJjHH#','#JjjHH#','#wwJJJ#','#wwwwJ##','#iiffJJ#','.######.'],s<0);
    }
    orb(0,y+10,11,8,'h','H','j');
    stamp(-6,y+8,['#YJwwwwwwJJY#','#OYJwwwwJJYO#','#HHYYwwYYHHH#','.#HHHYYHHHH#','..##OYYO###','...#YccY#','...#YwwY#','....#YY#','.....##']);
    for(const s of sides){
      const root=x+s*12;
      poly([[root,y-4],[root+s*2,y-13],[root-s*8,y-8],[x,y]],'j');
      poly([[root-s,y-5],[root+s,y-11],[root-s*5,y-7]],'h',null);
      const paw=s*(charge?13:10);
      line(s*6,y+11,paw,y+(charge?5:15),'#',2);
      line(s*6,y+11,paw,y+(charge?5:15),'H',1);
      orb(paw,y+(charge?5:15),3,3,'j','J','w');
    }
    orb(x,y,14,10,'h','j','J');
    ellipse(x,y+2,12,7,'w');
    for(const s of sides){
      // Sleek lashes drawn on a white mask, with a red cheek stripe.
      stamp(x+12*s,y-5,['#........','##hhh##..','.#zvvzz#.','.#zVvz#..','..#zz#...','...##....'],s>0);
      box(x+7*s,y-3,2,1,'w');
      line(x+12*s,y+1,x+9*s,y+2,'H');
      line(x+11*s,y+3,x+9*s,y+4,'j');
    }
    stamp(x-3,y+2,['.#####.','..#d#..','...#...','.##.##.']);
    stamp(x-7,y-18,['.......#.......','#.....#y#.....#','#Y#..#yYy#..#Y#','#yY##yYYYy##Yy#','.#YYYOHHHOYYY#.','.#OYOHwJJHOYO#.','..#OYOHJHOYO#..','..#YYYYYYYYY#..','..#OOOYYYOOO#..','...#########...']);
    stamp(x-2,y-7,['..H..','.HjH.','HjwjH','.HjH.','..H..']);
    for(const s of sides)stamp(x+13*s,y-8,['..JjJ..','.JjHjJ.','JjHYHjJ','.JjHjJ.','..JjJ..'],s>0);
    return dot=>{
      dot(x-1,y-14,fleck);
      for(const s of sides){
        dot(x+7*s-.5,y-3.5,['wwww','wwV.','wV..']);
        dot(x+10*s-1,y-7,fleck);
      }
    };
  }
  const guards={
    3:{name:'JADE MANTIS',paint:mantis},
    4:{name:'SUN CRAB',paint:crab},
    5:{name:'FROST OWL',paint:owl},
    6:{name:'STORM JELLY',paint:jelly},
    7:{name:'MAGMA BEETLE',paint:beetle},
    8:{name:'ROSE FOX',paint:fox}
  };
  const guardFrame=[64,56,32,50],boltFrame=[32,32,16,16];
  function boss(ctx,b,cam,t){
    if(!b||b.hp<=0)return;
    const special=guards[b.world],charge=b.windup>0,air=b.y<183;
    const attack=b.mode==='attack',rolling=attack&&b.attack==='roll';
    const n=special?floor(t*(rolling?23:b.active?13:8))%8:floor(t*(b.active?8:4))%4;
    if(air){
      const r=round(17-(184-b.y)*.06);
      ctx.fillStyle='#29132975';
      ctx.fillRect(round(b.x-cam)-r,183,r*2,3);
    }
    const key=b.kind+b.world+'-'+n+charge+air+(special?(rolling?'roll':attack?'attack':''):'');
    sprite(ctx,b.x-cam,b.y,b.dir,key,(stamp,box)=>{
      if(special)return special.paint(brushes(stamp,box),n,charge,air,attack,rolling);
      return (b.kind==='golem'?golem:dragon)(stamp,box,n,charge,air);
    },b.invuln>0&&floor(t*15)%2,null,special?guardFrame:largeFrame);
    if(charge){
      // Visible even against a pale sky.
      const x=round(b.x-cam),y=round(b.y)-53+round(sin(t*18));
      ctx.fillStyle='#401434';ctx.fillRect(x-3,y-2,7,13);
      ctx.fillStyle='#fff882';ctx.fillRect(x-1,y,3,5);ctx.fillRect(x-1,y+7,3,2);
    }
  }
  // World-space cues use the locked targets shared by the flat and 3D stages.
  function warning(ctx,b,cam,t,hero){
    const armed=b.windup>0;
    if(!b.attack||(!armed&&b.mode!=='attack'))return;
    const x=b.x-cam,end=b.end-cam,cue=b.cue;
    const hue=b.fury?'#ff8952':'#ffdb51',ink='#591c39';
    const marks=b.marks||[];
    ctx.save();
    ctx.lineCap='round';
    ctx.lineJoin='round';
    function stroke(){
      ctx.strokeStyle=ink;ctx.lineWidth=3.4;ctx.stroke();
      ctx.strokeStyle=hue;ctx.lineWidth=1.65;ctx.stroke();
    }
    function arrow(u,v,dx,dy=0){
      ctx.beginPath();
      ctx.moveTo(u-3*dx-3*dy,v-3*dy+3*dx);
      ctx.lineTo(u+dx*1.6,v+dy*1.6);
      ctx.lineTo(u-3*dx+3*dy,v-3*dy-3*dx);
      stroke();
    }
    function target(u,r){
      ctx.beginPath();ctx.ellipse(u,183,r,3.4,0,0,Math.PI*2);
      ctx.fillStyle='#d927464d';ctx.fill();stroke();
    }
    function column(u,up){
      const color=up?'#ff7426':b.attack==='volt'?'#92f5ff':'#bddeff';
      ctx.fillStyle=color+'33';ctx.fillRect(u-9,42,18,140);
      ctx.strokeStyle=color;ctx.lineWidth=1.1;
      ctx.setLineDash([3,5]);ctx.lineDashOffset=(up?1:-1)*t*24;
      for(const side of [-1,1]){
        ctx.beginPath();ctx.moveTo(u+side*9,42);ctx.lineTo(u+side*9,181);ctx.stroke();
      }
      ctx.setLineDash([]);target(u,10);
      if(armed)for(let i=0;i<3;i++)arrow(u,(up?164:63)+(up?-1:1)*(i*10+t*32%10),0,up?-1:1);
    }
    if(cue==='land'||cue==='air'){
      const points=b.attack==='twin'?marks.map(m=>m-cam):[end];
      for(let i=0;i<points.length;i++){
        if(i===0&&points.length===2&&!armed&&b.age>b.duration/2)continue;
        const u=points[i];
        target(u,21);
        for(const side of [-1,1])arrow(u+side*16,173+sin(t*15)*2,0,1);
        if(points.length===2)UI.text(i+1,round(u),171,1,'#ffffc5');
      }
    }
    if(cue==='rain'||b.attack==='magma'){
      const active=b.attack==='volt'?.36:b.attack==='magma'?.86:.5+.19*(marks.length-1);
      if(armed||b.age<active)for(const m of marks)column(m-cam,b.attack==='magma');
    }
    if(armed){
      if(cue==='lane'||cue==='air'){
        const n=Math.max(2,floor(abs(end-x)/15));
        for(let i=0;i<n;i++){
          const k=(i+.5)/n;
          const h=cue==='air'?(b.attack==='glide'?78:51)*sin(Math.PI*k):0;
          arrow(x+(end-x)*k,178-h,b.dir);
        }
      }else if(cue==='shot'){
        for(let i=0;i<3;i++)arrow(x+b.dir*(34+i*10),172,b.dir);
      }else if(cue==='edges'){
        for(let i=0;i<3;i++){
          arrow(marks[0]-cam+10*i,176,1);
          arrow(marks[1]-cam-10*i,136,-1);
        }
      }else if(cue==='fan'){
        for(const side of [-1,1])for(let i=0;i<3;i++){
          arrow(x+side*(31+10*i),126+4*i,side*.92,.39);
          arrow(x+side*(18+6*i),137+8*i,side*.6,.8);
        }
      }
      // Cyan guard reflects the current shot-blocking window.
      ctx.strokeStyle=b.guard>0?'#ffffff':'#89f5ff';
      ctx.lineWidth=b.guard>0?2.3:1.5;
      ctx.beginPath();ctx.moveTo(x+25*b.dir,b.y-38);
      ctx.quadraticCurveTo(x+35*b.dir,b.y-20,x+25*b.dir,b.y-4);
      ctx.stroke();
      const label=b.attack.toUpperCase(),half=Math.max(19,3*label.length+5);
      const v=round(b.y)-71;
      let u=round(x);
      if(hero&&abs(hero.x-b.x)<half+12&&hero.y>v-10&&hero.y<v+35)
        u+=hero.x>b.x?-(half+19):half+19;
      u=Math.max(half+4,Math.min(ctx.canvas.width/Detail.scale-half-4,u));
      UI.box(u-half,v-7,2*half,14,'#381b37');
      UI.text(label,u,v,1,'#fff5aa');
    }
    ctx.restore();
  }
  const missiles={
    leaf:['.......#####','....###kkyy#','..##LLLLLL#','.#kLllGGk#','#LLltTkL#','#gGTlLG#','.#tGlG#','##ggg#','.###'],
    bubble:['...#####...','..#wwffc#..','.#wccAAAc#.','#wwAcUUUUA#','#fAcUUuUUA#','#cAUuuuUUA#','#AUuupvUfc#','.#AUvvUcc#.','..#Acccc#..','...#####...'],
    ice:['....##....','...#ww#...','..#wwcU#..','.#wcccUu#.','#fcAAAAUu#','.#UuuuAc#.','..#Uucc#..','...#cU#...','....##....'],
    spark:['......####','.....#wcA#','....#wcA#','...#wcAA##','..#wwwwww#','.###Accc#','...#ccA#','..#cUA#','.#AA##','###'],
    ember:['...#####...','..#rRooR#..','.#RoYYOoR#.','#rOYywyYOR#','#oYywwwyYO#','#oOYywyYOr#','.#roYYYor#.','..#rrORr#..','...#####...'],
    petal:['..##..##..','.#Jj##Jj#.','#wJjHjjjH#','#JJjHjjHH#','.HjjHjHHh#','.#HjjHHh#.','..#HjHh#..','...#Hh#...','....##....']
  };
  function shot(ctx,s,cam,t){
    const rock=s.kind==='rock',n=floor(t*13)%3;
    const rows=missiles[s.kind];
    if(rows){
      // Aim the wake along the actual velocity, including vertical rain.
      const a=Math.atan2(s.vy||0,s.vx||0),x=s.x-cam;
      const hue=({leaf:'L',bubble:'c',ice:'f',spark:'c',ember:'Y',petal:'j'})[s.kind];
      ctx.save();ctx.translate(Detail.snap(x),Detail.snap(s.y));ctx.rotate(a);
      sprite(ctx,0,0,1,'bolt'+s.kind+n,(stamp,box)=>{
        box(-10-n,1,4,1,hue);box(-7-n,-3,2,1,'w');
        stamp(s.kind==='leaf'?-6:-5,-5,rows);
        box(n-3,-3,2,1,'w');
        return dot=>dot(n-3,-4,fleck);
      },false,null,boltFrame);
      ctx.restore();
      return;
    }
    if(!s.hostile){
      // Small drifting embers separate from a perfectly level bright core.
      const dir=Math.sign(s.vx);
      for(let i=0;i<3;i++){
        const f=(t*5+i/3)%1;
        const x=Detail.snap(s.x-cam-dir*(7+f*13)),y=Detail.snap(s.y+sin(t*19+i*9)*3*f);
        ctx.fillStyle=f<.33?'#ffffea':f<.65?'#9ff8ff':'#60cfffab';
        ctx.fillRect(x,y,Detail.snap(3.5-2.5*f),1);
      }
    }
    sprite(ctx,s.x-cam,s.y,s.vx<0?-1:1,s.kind+n,(stamp,box)=>{
      if(rock){
        stamp(-5,-5,['...####','..#BbbS##','.#BBbSSSs#','#iiBSbSSs#','#BbSSSSss#','#bSSSSSss#','#SSSsssss#','.#SSssss#','..#ssss#','...####']);
        box(n-2,n-3,3,2,'B');
        return dot=>dot(n-2,-3+n,['iiB','.B..s','..s..','...s.']);
      }else{
        const x=-9-n;
        const flame=['.......###','.....##YOo#','.####oYywwY#','.#oOoYwwwyyO#','##roOYwwwwyO#','#RroOOYwyYYO#','.###rOoYYOoR#','....#rrrooR#','.....##rRr#','.......###'];
        const ice={'r':'D','R':'a','o':'a','O':'A','Y':'c','y':'w'};
        stamp(-8,-5,s.hostile?flame:flame.map(row=>row.replace(/[rRoOYy]/g,v=>ice[v])));
        box(x,-2,n+1,1,s.hostile?'Y':'w');box(x+2,2,n+2,1,s.hostile?'o':'c');
        return dot=>{
          dot(x-1,-1,s.hostile?['.YY..OOYYYY','...oo...','..RRo...']:['.ww..ccwwww','...cc...','..AAc...']);
          dot(-2,-2,['...www','.wwwww','wwwwww','.wwwww','...www']);
        };
      }
    });
  }
  const tells=new WeakMap();
  function creepWarning(ctx,b,cam,t){
    if(!b.warn||b.dead)return;
    const x=b.x-cam, u=round(x), v=round(b.y-26+sin(t*19));
    const hot=b.warn<.19, color=hot?'#fff5ac':'#ffd456';
    ctx.save();
    if(b.world===6){
      const lane=round(b.aim-cam);
      ctx.fillStyle='#7442eb35';ctx.fillRect(lane-9,36,18,147);
      ctx.strokeStyle='#94ffff';ctx.lineWidth=1.3;ctx.setLineDash([4,4]);
      ctx.lineDashOffset=-t*22;
      ctx.beginPath();ctx.moveTo(lane-9,36);ctx.lineTo(lane-9,182);
      ctx.moveTo(lane+9,36);ctx.lineTo(lane+9,182);ctx.stroke();
      ctx.setLineDash([]);
      UI.box(lane-6,37,12,12,'#382075');Powers.token(ctx,'thunder',lane,43,.78);
    }else{
      let hint=tells.get(b);
      if(!hint||hint.stamp<b.warn){
        hint={path:Critters.preview(b),stamp:b.warn};tells.set(b,hint);
      }
      hint.stamp=b.warn;
      let prev=x;
      for(const [px,py] of hint.path){
        const q=round(px-cam),y=round(py);
        if(abs(q-prev)<4&&abs(y-b.y)<15)continue;
        ctx.fillStyle='#451731bb';ctx.fillRect(q-1.5,y-1.5,3,3);
        ctx.fillStyle=color;ctx.fillRect(q-1,y-1,2,2);prev=q;
      }
    }
    // Let the signal stay legible over bright skies and dark caves.
    UI.box(u-4,v-6,9,13,hot?'#a92942':'#40183b');
    ctx.fillStyle=color;ctx.fillRect(u-1,v-4,3,5);ctx.fillRect(u-1,v+2,3,2);
    ctx.restore();
  }
  return {boss,bossName,enemy,shot,warning,creepWarning};
})();
