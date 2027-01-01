// Lantern trails. Every stage starts on the left and has a separate return portal.
// Blocks use their upper left corner. Springs, enemies and portals stand on a floor.
const Trails=(()=>{
  'use strict';
  const stages=[
    // name, scenery, checkpoint, finish, guardian
    ['PETAL PATH',   0,  830, 1632],
    ['MOON HOLLOWS', 2,  908, 1712],
    ['REED RIVER',   3,  966, 1836],
    ['BRASS KEEP',   4, 1554, 1880,'golem'],
    ['DUNE STEPS',   5,  950, 1912],
    ['AURORA RUN',   6, 1020, 1990],
    ['SKY WEAVE',    7, 1090, 2136],
    ['EMBER GATE',   8, 1952, 2280,'dragon']
  ];

  function levelData(index){
    if(!Number.isInteger(index)||index<10||index>41)throw new RangeError('Unknown trail');
    const node=typeof module!=='undefined';
    const chapter=index<18?null:index<30?(node?require('./middle.js'):MiddleTrails):
      (node?require('./summit.js'):SummitTrails);
    const row=chapter?chapter.stages[index-(index<30?18:30)]:stages[index-10];
    const [name,theme,checkpoint,goal,bossKind=null]=row;
    const platforms=[],items=[],enemies=[],blocks=[],springs=[];
    let portal;
    const ground=(x,end,y=184)=>platforms.push({x,w:end-x,y,solid:true});
    function shelf(x,y,w,range=0){
      const ledge={x,y,w,solid:false};
      if(range)Object.assign(ledge,{moving:true,range,home:x});
      platforms.push(ledge);
    }
    const lane=(x,y,...kinds)=>kinds.forEach((kind,i)=>blocks.push({x:x+20*i,y,kind}));
    const pickup=(kind,x,y)=>items.push({kind,x,y,taken:false});
    const star=(x,y)=>pickup('star',x,y);
    function coins(x,y,n,lift=0,spacing=18){
      for(let i=0;i<n;i++)pickup('coin',x+i*spacing,y-Math.round(lift*Math.sin(Math.PI*i/(n-1))));
    }
    function guard(left,right,y=184,kind='walk'){
      enemies.push({left,right,x:(left+right)/2,dir:-1,y,base:y,kind,
        fly:kind==='bat'||kind==='fly',dead:false});
    }
    const spring=(x,y=184)=>springs.push({x,y,t:0});
    const gate=(x,y)=>{portal={x,y};};

    if(chapter){
      chapter.build(index,{ground,shelf,lane,pickup,star,coins,guard,spring,gate,goal});
    }else if(index===10){
      // A gentle first fork. Climb the prize blocks to leap over the first patrol,
      // or take their contents from below and step up to the star from the right.
      ground(-64,464); ground(510,698,164); ground(748,1178); ground(1232,goal+108);
      lane(204,124,'coin','magnet','crack','coin');
      shelf(322,92,84); shelf(552,121,78); shelf(670,82,76);
      gate(708,82); shelf(924,138,82); shelf(1060,100,84);
      lane(1284,124,'crack','shield','coin');
      shelf(1402,88,82);
      coins(137,159,3,9); coins(216,103,4,9); star(362,69);
      coins(442,143,5,22); coins(565,101,3,6); coins(675,132,5,14);
      pickup('heart',876,162); coins(940,118,3,8); star(1102,77);
      coins(1166,150,5,19); coins(1296,102,3); star(1444,65);
      coins(1488,155,5,18);
      guard(312,395); guard(545,648,164); guard(952,1064); guard(1394,1500);
    }else if(index===11){
      // Dark, low arcades with breaks in the ceiling and a sunken side entrance.
      ground(-64,562); ground(622,790,148); ground(854,1212);
      ground(1274,1456,155); ground(1522,goal+108);
      shelf(184,142,62); lane(278,105,'coin','crack','coin','crack');
      shelf(402,74,82); lane(398,124,'crack','fire','coin','crack');
      shelf(656,103,80); shelf(797,68,64);
      lane(976,124,'coin','crack','shield','crack','coin');
      shelf(1104,83,90); gate(1150,184);
      lane(1320,95,'coin','magnet','crack'); shelf(1442,68,70);
      coins(132,159,3); coins(202,121,2); coins(288,84,4);
      star(442,51); coins(540,124,6,21); coins(671,82,3,7);
      pickup('heart',827,46); coins(777,127,5,12); coins(990,102,4,9);
      star(1150,59); coins(1198,126,6,20);
      coins(1330,74,3); star(1477,45); coins(1550,157,5,16);
      guard(228,322); guard(486,536); guard(642,758,148);
      guard(900,991,88,'fly'); guard(1290,1417,155); guard(1544,1622);
    }else if(index===12){
      // Follow the waterline on ferries or spring into the bamboo canopy.
      ground(-64,374); ground(602,794,149); ground(860,1202);
      ground(1434,1622,162); ground(1682,goal+108);
      lane(155,124,'coin','wings','crack');
      spring(338); shelf(380,78,86); shelf(446,154,84,21);
      shelf(642,105,86); gate(685,105);
      shelf(866,131,56); lane(1014,122,'crack','magnet','coin');
      shelf(1110,83,68); shelf(1272,151,90,24);
      spring(1470,162); shelf(1540,73,82); shelf(1680,121,72);
      coins(165,102,3,6); coins(356,121,3,23); star(424,55);
      coins(458,133,4); coins(552,114,4,13); coins(778,131,5,15);
      pickup('shield',897,110); coins(1026,102,3); star(1144,60);
      coins(1197,121,5,17); coins(1294,130,3); coins(1364,120,4,17);
      coins(1494,113,3,18); star(1580,50); coins(1696,98,3,7);
      guard(487,583,73,'fly'); guard(742,780,149,'hopper');
      guard(1050,1130); guard(1190,1240,77,'bat'); guard(1513,1595,162);
      guard(1700,1763);
    }else if(index===13){
      // Zigzag across the battlements. The last flag overlooks the guard court.
      ground(-64,352); ground(412,572,157); ground(639,829,129);
      ground(895,1146); ground(1210,1362,156); ground(1426,goal+108);
      lane(196,124,'coin','shield','coin'); shelf(304,85,74);
      shelf(460,111,78); gate(499,111);
      lane(695,69,'crack','coin','coin');
      shelf(796,101,76); lane(932,124,'heart','crack','coin');
      shelf(1044,82,76); shelf(1252,111,74); shelf(1353,71,76);
      shelf(1596,141,70);
      coins(148,161,2); coins(207,103,3); star(342,61);
      coins(349,135,4,13); coins(553,100,6,21); coins(703,48,3);
      coins(807,79,3); coins(924,161,3); coins(949,103,3);
      star(1081,59); coins(1126,123,6,20); coins(1265,90,3);
      star(1390,48); coins(1440,153,4,10);
      pickup('fire',1510,161); pickup('heart',1632,119);
      guard(260,319); guard(435,539,157); guard(680,780,129);
      guard(869,962,63,'bat'); guard(1022,1110,184,'hopper');
      guard(1234,1323,156);
    }else if(index===14){
      // Paired stepped pyramids. Run along the summits or take the lower galleries.
      ground(-64,346); ground(401,548,151); ground(609,761,119);
      ground(822,1112); ground(1177,1321,153); ground(1387,1551,120);
      ground(1624,goal+108);
      lane(175,124,'crack','coin','magnet');
      shelf(286,97,80); shelf(445,103,77);
      lane(652,59,'coin','crack','coin');
      shelf(806,149,68); shelf(917,114,76);
      shelf(1021,77,80); gate(1060,77);
      lane(1211,93,'coin','shield','crack');
      shelf(1430,73,72); shelf(1548,111,62);
      lane(1678,124,'crack','coin','fire');
      coins(184,102,3); coins(298,75,3); star(480,79);
      coins(534,92,5,21); coins(662,39,3); coins(758,102,5,11);
      coins(818,128,3); star(955,90); coins(1082,134,6,18);
      coins(1225,71,3); coins(1302,95,5,19); star(1466,50);
      coins(1559,90,3); coins(1688,103,3); coins(1788,155,4,19);
      guard(245,313); guard(430,510,151); guard(628,721,119);
      guard(783,866,67,'bat'); guard(1021,1084); guard(1198,1296,153);
      guard(1470,1526,120); guard(1754,1845,184,'hopper');
    }else if(index===15){
      // A high spring line bypasses two valleys patrolled by bats.
      ground(-64,422); ground(492,680,156); ground(748,836,128);
      ground(902,1214); ground(1286,1440); ground(1512,1687,151);
      ground(1755,goal+108);
      lane(173,124,'coin','shield','coin'); spring(315);
      shelf(397,80,86); shelf(542,102,72); gate(579,102);
      shelf(761,84,66); shelf(858,121,69);
      spring(1105); shelf(1182,74,78);
      lane(1330,124,'crack','thunder','coin');
      shelf(1499,105,73); shelf(1606,72,76);
      lane(1810,124,'coin','crack','coin');
      coins(183,101,3); coins(335,120,4,24); star(440,56);
      coins(501,134,3); coins(660,97,6,20); coins(773,63,3);
      coins(874,99,3); pickup('heart',974,161);
      coins(1128,121,3,20); star(1222,50);
      coins(1343,102,3); coins(1419,123,5,19); coins(1518,84,3);
      star(1642,49); coins(1673,127,5,17); coins(1820,102,3);
      guard(530,636,156); guard(621,719,70,'bat'); guard(766,818,128);
      guard(938,988,184,'hopper'); guard(1302,1409);
      guard(1448,1480,58,'bat'); guard(1557,1652,151); guard(1806,1910);
    }else if(index===16){
      // Weave between the star bridges. A pair of drifting platforms forms
      // the central span, with a separate launch route to the observatory.
      ground(-64,366); ground(601,762,154); ground(994,1224);
      ground(1572,1744,149); ground(1816,goal+108);
      shelf(167,142,66); lane(262,102,'wings','coin','crack');
      shelf(431,153,98,23); shelf(510,99,72);
      shelf(651,107,72); gate(687,107);
      shelf(834,120,94,22); shelf(962,81,74);
      spring(1154); shelf(1236,71,76);
      shelf(1280,157,86,18); shelf(1429,126,88,17);
      lane(1605,89,'coin','crack','heart');
      shelf(1748,125,72); shelf(1862,86,82);
      lane(1954,124,'coin','shield','coin');
      coins(182,121,3); coins(273,81,3); coins(357,120,5,20);
      coins(446,131,4); star(546,76); coins(736,93,6,19);
      coins(850,98,4); coins(979,60,3); pickup('shield',1045,161);
      coins(1175,117,3,23); star(1274,48); coins(1298,135,3);
      coins(1373,99,4,16); coins(1446,104,3); coins(1530,103,4,12);
      coins(1614,68,3); coins(1764,105,3); star(1901,63);
      coins(1966,103,3);
      guard(194,275); guard(350,413,76,'fly'); guard(648,734,154);
      guard(835,925,57,'bat'); guard(1334,1384,70,'fly');
      guard(1593,1701,149); guard(1705,1751,69,'bat'); guard(1974,2054);
    }else{
      // The ascent and the descent meet at the final lantern court.
      ground(-64,308); ground(378,522,151); ground(588,738,124);
      ground(970,1198); ground(1272,1416,154); ground(1486,1609,122);
      ground(1680,1778,153); ground(1850,goal+108);
      lane(161,124,'coin','thunder','crack'); shelf(269,87,70);
      shelf(415,93,74); shelf(611,78,80);
      shelf(810,137,88,24); shelf(964,110,74);
      lane(1093,124,'crack','wings','coin','crack');
      shelf(1198,79,74); gate(1235,79);
      shelf(1320,107,70); lane(1510,62,'coin','crack','coin');
      shelf(1651,89,72); shelf(1996,140,76);
      coins(171,102,3); coins(282,65,3); star(452,70);
      coins(515,94,5,16); coins(624,58,3); coins(725,103,5,16);
      coins(830,115,3); coins(900,99,4,13); star(1001,87);
      coins(1106,103,4); coins(1190,136,5,15);
      coins(1336,86,3); coins(1403,93,6,20); coins(1520,41,3);
      star(1687,66); coins(1762,118,6,19);
      pickup('fire',1914,162); pickup('heart',2032,119);
      guard(241,285); guard(402,472,151); guard(615,703,124);
      guard(721,818,55,'bat'); guard(990,1093);
      guard(1301,1396,154); guard(1507,1585,122); guard(1698,1756,153);
    }
    const totalCoins=items.filter(it=>it.kind==='coin').length+blocks.filter(b=>b.kind==='coin').length;
    const world=1+Math.floor((index-10)/4);
    return {index,world,name,theme,checkpoint,goal,bossKind,items,platforms,enemies,springs,blocks,portal,totalCoins};
  }
  return {levelData};
})();
if(typeof module!=='undefined')module.exports=Trails;

