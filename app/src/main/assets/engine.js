// Piko Peak. World coordinates are in pixels, with +y down and actors anchored at their feet.
(function (root) {
  'use strict';
  const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const names=['MISTY HILLS','AMBER RIDGE','MOONLIT RUINS','BAMBOO FALLS','STONE WATCH',
    'DUNE TEMPLE','FROST LAKE','STAR BRIDGE','EMBER FALLS','HEART PEAK'];
  const duration={wings:16,shield:1,thunder:10,magnet:15};
  const blockSize=20, halfWidth=6,fruitGravity=1200,duoGap=168;
  const fruitRoute=typeof module!=='undefined'?require('./fruit.js'):FruitRoute;
  const guards=typeof module!=='undefined'?require('./guardians.js'):Guardians;
  const creeps=typeof module!=='undefined'?require('./critters.js'):Critters;

  // A pair of ledges puts both lobes of the coin heart within jumping range.
  const vaultCoins=[];
  ['..oo...oo..','.o..o.o..o.','o....o....o','o.........o','.o.......o.',
    '..o.....o..','...o...o...','....o.o....','.....o.....'].forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(row[i]==='o')vaultCoins.push([185+18*i,48+15*j]);
  });
  function vaultLevel(stage){
    const items=vaultCoins.map(([x,y])=>({kind:'coin',x,y,taken:false}));
    // The optional vault hides one reward near the far ledge.
    const blocks=[0,1,2].map(i=>({x:399+20*i,y:122,solid:false,
      kind:i===stage.index%3?'secret':'crack',prize:'auto',used:false,broken:false,bump:0}));
    return {index:stage.index,theme:2,name:'HEART VAULT',vault:true,goal:516,
      platforms:[{x:-64,w:694,y:184,solid:true},{x:170,w:67,y:132},{x:313,w:67,y:132}],
      totalCoins:stage.totalCoins,items,enemies:[],blocks,springs:[],
      bossKind:null,checkpoint:null,portal:null};
  }

  function levelData(index,options={}) {
    return fruitRoute.place(baseLevel(index),options);
  }
  function baseLevel(index) {
    if(index>=10){
      const trails=typeof module!=='undefined'?require('./trails.js'):Trails;
      const level=trails.levelData(index);
      creeps.prepare(level);
      for(const block of level.blocks)Object.assign(block,{bump:0,used:false,broken:false});
      if(level.portal)level.totalCoins+=vaultCoins.length;
      return level;
    }
    if(!names[index]) throw new RangeError('Unknown stage');
    const platforms=[], items=[], enemies=[], springs=[];
    const ground=(x,right,y=184)=>platforms.push({x,w:right-x,y,solid:true});
    const shelf=(x,y,w)=>platforms.push({x,y,w,solid:false});
    const ferry=(home,y,w,range)=>platforms.push({home,x:home,y,w,range,moving:true,solid:false});
    const item=(kind,x,y)=>items.push({kind,x,y,taken:false});
    const star=(x,y)=>item('star',x,y);
    const heart=(x,y)=>item('heart',x,y);
    function coins(x,y,n,dx=18,rise=0) {
      for (let i=0;i<n;i++) item('coin',x+i*dx,y-Math.round(rise*Math.sin(Math.PI*i/(n-1))));
    }
    function bug(left,right,y,fly=false,kind=fly?'fly':'walk') {
      enemies.push({left,right,x:(left+right)/2,y,base:y,dir:-1,fly,kind,dead:false});
    }
    const frog=(left,right,y=184)=>bug(left,right,y,false,'hopper');
    const bat=(left,right,y)=>bug(left,right,y,true,'bat');
    const spring=(x,y=184)=>springs.push({x,y,t:0});
    let checkpoint,goal,bossKind=null;
    if(index===0){
      ground(-64,436); ground(484,846); ground(900,1364);
      ground(1424,1574); ground(1626,1922); ground(1986,2384);
      shelf(224,138,86); shelf(590,138,76); shelf(704,98,82);
      shelf(1038,140,74); shelf(1148,100,88);
      shelf(1470,142,76); shelf(1712,136,78); shelf(1830,94,82);
      shelf(2048,142,78);
      coins(140,162,4,19,14); coins(242,119,3,24,8);
      coins(411,152,6,19,24); coins(602,116,3,22); star(744,73);
      coins(822,156,6,19,29); coins(1052,120,3,21);
      coins(1166,78,3,23,6); heart(1294,152);
      coins(1360,146,4,21,12); coins(1486,121,3,21);
      coins(1570,148,4,20,17); coins(1725,115,3,22);
      star(1873,69); coins(1931,138,3,19,10);
      star(2086,116); coins(2150,156,4,20,10);
      bug(330,400,184); bug(635,787,184); bug(1110,1230,184);
      bug(1686,1852,184); bug(2080,2158,184);
      item('magnet',198,107); item('shield',532,161); item('fire',1312,101);
      checkpoint=984; goal=2280;
    } else if(index===1){
      ground(-64,362); ground(422,630); ground(698,888);
      ground(961,1430); ground(1504,1666); ground(1736,1920);
      ground(1996,2310); ground(2386,2726);
      shelf(202,136,74); shelf(304,94,70); shelf(472,138,82);
      shelf(786,82,86); shelf(1124,142,68); shelf(1228,100,76);
      shelf(1348,75,72); shelf(1560,139,62); shelf(1764,136,86);
      shelf(2108,80,82); shelf(2220,116,66); shelf(2460,136,82);
      coins(136,160,3); coins(214,116,3,22,7); coins(316,73,3,23);
      coins(348,146,5,22,17); coins(489,115,3,23,7);
      coins(617,146,5,22,17); spring(753); star(830,57);
      coins(878,148,5,22,22); coins(1140,119,3,18);
      coins(1242,78,3,23); star(1384,51);
      coins(1418,142,5,24,19); coins(1571,118,3,20);
      coins(1668,144,4,22,19); heart(1808,110);
      coins(1915,147,5,21,20); spring(2050); star(2150,56);
      coins(2235,93,3,18); coins(2308,144,5,22,20);
      coins(2473,114,4,19,7); coins(2554,162,4);
      bug(223,310,184); bug(507,568,184); bug(1060,1148,95,true);
      bug(1170,1330,184); bug(1524,1620,184); bug(1760,1866,105,true);
      bug(2118,2246,184); bug(2452,2526,184);
      item('fire',255,163); item('wings',990,160); item('shield',2186,160);
      checkpoint=1040; goal=2620;
    } else if(index===2){
      ground(-64,336); ground(406,568); ground(646,832);
      ground(910,1190); ground(1260,1550); ground(1780,1970);
      ground(2052,2238); ground(2314,2564); ground(2646,2980);
      shelf(174,143,70); shelf(277,104,70); shelf(446,136,74);
      shelf(723,78,84); shelf(950,140,66); shelf(1050,98,74);
      shelf(1166,67,70); shelf(1455,141,82);
      shelf(1602,153,62); shelf(1702,123,58);
      shelf(1854,78,80); shelf(2116,138,70);
      shelf(2414,80,80); shelf(2526,121,68); shelf(2754,138,78);
      coins(130,164,2); coins(187,120,3,20); coins(289,82,3,22,6);
      coins(326,142,5,22,17); coins(458,114,3,23,6);
      coins(563,143,5,22,19); spring(688); star(764,55);
      coins(825,143,5,23,20); coins(959,118,3,23);
      coins(1063,76,3,24); heart(1200,44);
      coins(1184,146,5,21,21); coins(1474,119,3,21);
      coins(1615,132,3); coins(1714,101,3); star(1893,55);
      coins(1965,143,5,23,22); coins(2130,115,3,21);
      coins(2231,142,5,23,20); spring(2358); star(2456,56);
      coins(2540,99,3,19); coins(2558,144,5,24,23);
      coins(2770,116,3,23); coins(2844,158,3);
      bug(186,282,184); bug(440,510,184); bug(741,823,137,true);
      bug(985,1110,184); bug(1020,1130,69,true); bug(1440,1496,184);
      bug(1824,1906,184); bug(2100,2178,110,true);
      bug(2440,2518,184); bug(2710,2810,184);
      item('thunder',245,160); item('magnet',893,95); item('shield',2035,105);
      checkpoint=1334; goal=2876;
    } else if(index===3){
      // Bamboo Falls. Ascend the falls, then ride a raft across the ravine.
      ground(-64,334); ground(396,538,157); ground(597,786,130);
      ground(858,1074,158); ground(1138,1416); ground(1646,1880,160);
      ground(1942,2124); ground(2196,2388,151); ground(2458,2760);
      shelf(201,141,74); shelf(310,99,78); shelf(675,85,82);
      shelf(973,111,80); shelf(1278,136,83); ferry(1488,146,84,22);
      shelf(1710,113,69); shelf(1814,75,75); shelf(2078,81,88);
      shelf(2260,106,80); shelf(2484,138,84);
      coins(137,161,3); coins(212,120,3); coins(325,79,3,22,6);
      coins(410,135,5,19); coins(545,102,4,18,11); star(714,63);
      coins(796,102,4,19,15); coins(990,89,3,21);
      coins(1067,121,5,19,15); coins(1294,115,3,21,8);
      coins(1418,118,4,19,12); coins(1510,126,3); coins(1584,118,4,19,10);
      coins(1723,93,3,20); star(1850,54); coins(1893,132,4,18,10);
      spring(2018); star(2122,57); coins(2133,123,4,19,11);
      coins(2274,86,3,20); coins(2386,128,5,20,16); coins(2502,118,3,21,9);
      frog(216,302); bug(622,710,130); frog(885,1001,158); bat(1168,1290,88);
      frog(1702,1828,160); bug(2240,2320,151); bat(2420,2535,87);
      item('magnet',252,163); item('wings',1340,161); heart(1758,140); item('shield',2064,146);
      checkpoint=1214; goal=2656;
    } else if(index===4){
      // Stone Watch. Two high ledges lead to a broad, level arena.
      ground(-64,319); ground(389,564); ground(634,815,155);
      ground(884,1005,125); ground(1076,1240,156); ground(1310,1540);
      ground(1614,1812,157); ground(1884,2524);
      shelf(191,140,82); shelf(433,78,82); shelf(713,110,80);
      shelf(935,81,64); shelf(1166,114,76); shelf(1390,140,71);
      shelf(1494,97,80); shelf(1667,111,87); shelf(1958,140,84);
      spring(400); star(473,55); star(964,56); star(1534,74);
      coins(134,161,3); coins(204,119,3,22,6); coins(302,145,5,20,18);
      coins(553,119,5,22,17); coins(731,90,3,21); coins(818,97,4,20,12);
      coins(1004,101,5,18,15); coins(1179,92,3,20); coins(1230,130,5,22,19);
      coins(1400,119,3,21); coins(1539,130,5,18,18);
      coins(1686,91,3,21,6); coins(1800,126,5,22,14); coins(1935,163,5,19);
      frog(204,287); bug(452,532,184); bat(581,681,79);
      bug(717,790,155); frog(1100,1173,156); bug(1338,1446,184);
      bat(1570,1680,69); frog(1665,1774,157);
      item('thunder',491,160); item('magnet',1096,107);
      item('shield',2000,118); item('fire',2160,90); shelf(2128,113,73);
      // A low step makes the optional fire ledge reachable from either side.
      shelf(2046,150,58);
      checkpoint=2096; goal=2420; bossKind='golem';
    } else if(index===5){
      // Dune Temple. Three stepped pyramids with coins following their crests.
      ground(-64,310); ground(367,506,154); ground(558,698,121);
      ground(755,902,153); ground(969,1200); ground(1266,1578);
      ground(1632,1774,150); ground(1826,1968,115); ground(2026,2190,148);
      ground(2256,2470); ground(2538,2684,151); ground(2756,3070);
      shelf(201,136,76); shelf(413,107,68); shelf(610,77,68); shelf(819,106,71);
      shelf(1094,82,93); shelf(1298,137,70); shelf(1512,134,81);
      shelf(1680,91,77); shelf(1881,74,71); shelf(2114,102,76);
      shelf(2334,141,78); shelf(2452,99,73); shelf(2580,82,76); shelf(2792,142,81);
      spring(1037); star(647,54); star(1146,57); star(2620,58);
      coins(135,159,3); coins(215,114,3,22); coins(306,124,4,20,11);
      coins(424,85,3,21); coins(504,93,4,18,8); coins(695,88,4,20,15);
      coins(837,85,3,21); coins(895,123,5,20,16); coins(1190,144,5,20,18);
      coins(1310,116,3,21); coins(1528,112,3,23,5); coins(1668,129,4,20);
      coins(1773,87,4,18,11); coins(1894,54,3,20); coins(1964,88,4,21,13);
      coins(2129,82,3,21); coins(2184,125,5,20,16); coins(2348,120,3,22);
      coins(2466,78,3,21); coins(2682,133,5,19,16); coins(2806,121,3,22,6);
      bug(196,274,184); bat(382,475,71); frog(755,889,153);
      bug(1086,1160,184); bat(1232,1365,80); frog(1508,1558);
      bug(1698,1754,150); frog(2049,2137,148); bat(2310,2385,91);
      bug(2572,2650,151); frog(2808,2898);
      item('magnet',181,102); item('shield',594,99); item('fire',1366,164);
      item('wings',1715,69); heart(2268,161); item('thunder',2439,162);
      checkpoint=1430; goal=2966;
    } else if(index===6){
      // Frost Lake. Crossing the broken ice is possible with normal jumps.
      ground(-64,342); ground(560,741,170); ground(815,981,139);
      ground(1056,1276,164); ground(1340,1620); ground(1852,2039);
      ground(2112,2243,151); ground(2302,2474,123); ground(2546,2670,150); ground(2748,3070);
      ferry(408,160,83,19); shelf(202,137,79); shelf(624,127,72);
      shelf(730,90,74); shelf(894,93,64); shelf(1105,118,72);
      shelf(1212,79,76); shelf(1479,139,80); ferry(1698,160,78,23);
      shelf(1952,79,83); shelf(2360,82,77); shelf(2564,100,69); shelf(2825,136,80);
      star(770,66); star(1250,56); spring(1904); star(1994,55);
      coins(125,159,4); coins(213,115,3,22); coins(335,130,5,20,13);
      coins(430,139,3); coins(489,129,5,20,14); coins(638,107,3,20);
      coins(902,73,3,22); coins(974,116,5,20,17); coins(1115,96,3,22);
      coins(1277,129,4,21,16); coins(1495,118,3,20); coins(1615,127,5,20,18);
      coins(1717,137,3,19); coins(1776,128,5,20,16); coins(2040,120,5,18,16);
      coins(2240,94,4,21,11); coins(2378,62,3,21); coins(2472,94,5,19,18);
      coins(2577,80,3,21); coins(2670,118,5,20,16); coins(2840,115,3,21,6);
      frog(226,310); bat(561,633,79); frog(844,922,139); bug(1100,1200,164);
      bat(1418,1520,89); frog(1495,1580); bug(1950,2007,184);
      frog(2128,2204,151); bug(2336,2420,123); bat(2673,2824,82); bug(2827,2876,184);
      item('wings',281,164); item('magnet',842,117); heart(1164,143);
      item('shield',1562,161); item('fire',2162,116); item('thunder',2604,129);
      checkpoint=1400; goal=2966;
    } else if(index===7){
      // Star Bridge. Long aerial paths alternate with safe landing islands.
      ground(-64,328); ground(804,1098); ground(1171,1528);
      ground(2026,2238,155); ground(2300,2476); ground(2708,3064);
      shelf(222,137,82); shelf(389,147,82); shelf(492,102,80);
      ferry(605,141,75,21); shelf(733,119,61); shelf(903,142,80);
      shelf(1014,99,78); shelf(1264,78,80); shelf(1418,137,80);
      ferry(1597,166,79,21); shelf(1739,132,69); shelf(1840,88,72);
      ferry(1927,134,72,21); shelf(2137,107,78); shelf(2359,139,71);
      ferry(2558,146,78,22); shelf(2750,138,82); shelf(2851,96,80);
      star(530,78); spring(1208); star(1303,56); star(1878,65);
      coins(135,160,4); coins(234,115,3,21); coins(325,118,4,21,13);
      coins(404,125,3,21); coins(622,119,3,19); coins(746,97,3,18);
      coins(913,119,3,21); coins(1030,78,3,21); coins(1097,140,5,20,18);
      coins(1433,115,3,21); coins(1523,132,5,19,16); coins(1619,143,3,19);
      coins(1752,111,3,21); coins(1943,112,3,19);
      coins(2152,86,3,22); coins(2230,121,5,20,14);
      coins(2371,118,3,21); coins(2476,115,5,19,15); coins(2576,125,3,20);
      coins(2634,112,5,19,14); coins(2764,117,3,21); coins(2868,75,3,20);
      bug(235,298,184); bat(638,748,75); frog(900,1060); bug(1248,1350,184);
      bat(1636,1720,75); frog(2080,2161,155); bat(2238,2344,85);
      bug(2340,2425,184); frog(2776,2860);
      item('wings',270,160); item('shield',876,152); item('fire',1478,161);
      item('magnet',2178,133); item('wings',2440,159); heart(2826,162);
      checkpoint=1392; goal=2960;
    } else if(index===8){
      // Ember Falls. Chain spring jumps above the lava and drop down to regroup.
      ground(-64,310); ground(389,559,153); ground(628,804,124);
      ground(881,1018,160); ground(1098,1272); ground(1348,1625);
      ground(1696,1877,140); ground(1953,2110,173); ground(2184,2329,137);
      ground(2400,2547,109); ground(2631,2778,146); ground(2864,3196);
      spring(241); shelf(329,79,82); shelf(480,106,71); shelf(671,79,77);
      shelf(915,116,76); shelf(1028,82,82); shelf(1396,141,80);
      spring(1548); shelf(1624,73,80); shelf(1786,91,76); shelf(2018,130,76);
      spring(2240,137); shelf(2330,81,74); shelf(2680,101,75);
      shelf(2885,141,78); shelf(2994,99,79);
      star(368,55); star(1666,51); star(2365,57);
      coins(134,161,4); coins(284,108,3,20,9); coins(493,85,3,21);
      coins(558,99,4,21,11); coins(687,59,3,21); coins(799,94,5,21,17);
      coins(932,94,3,19); coins(1042,60,3,22); coins(1266,143,5,22,20);
      coins(1410,119,3,22); coins(1590,107,3,20,9); coins(1802,70,3,21);
      coins(1871,110,5,21,16); coins(2030,109,3,21); coins(2106,101,5,21,14);
      coins(2450,87,4,20,5); coins(2541,86,5,22,17); coins(2694,80,3,21);
      coins(2774,121,5,23,18); coins(2899,118,3,21); coins(3011,78,3,20);
      frog(408,497,153); bug(662,744,124); bat(795,925,70);
      frog(1156,1239); bug(1386,1460,184); bat(1753,1855,52);
      frog(1967,2038,173); bug(2265,2310,137); bug(2432,2512,109);
      bat(2620,2692,74); frog(2902,2994); bug(3036,3078,184);
      item('shield',181,116); item('fire',523,132); item('wings',1185,148);
      item('thunder',1480,161); item('magnet',2099,151); heart(2746,123);
      checkpoint=1400; goal=3092;
    } else {
      // Heart Peak. All three stars are obtainable before the final encounter.
      ground(-64,317); ground(388,567,146); ground(643,795,163);
      ground(1027,1198,142); ground(1270,1454,175); ground(1532,1697,137);
      ground(1779,1944,170); ground(2017,2168,135);
      ground(2248,2386,161); ground(2463,3156);
      shelf(197,139,77); shelf(300,96,72); shelf(440,87,79);
      shelf(700,122,68); ferry(873,140,76,22); shelf(1083,97,69);
      spring(1327,175); shelf(1410,74,75); shelf(1600,91,70);
      shelf(1830,126,68); shelf(1924,83,70); shelf(2081,90,71);
      shelf(2280,111,73); shelf(2508,141,76); shelf(2612,98,71);
      star(482,64); star(1448,53); star(1956,60);
      coins(130,160,3); coins(208,118,3,21); coins(314,75,3,21);
      coins(560,118,5,20,16); coins(717,101,3,18); coins(792,111,5,20,17);
      coins(892,119,3); coins(945,107,5,21,15); coins(1096,76,3,20);
      coins(1193,110,5,21,15); coins(1450,110,5,21,16); coins(1614,70,3,21);
      coins(1691,110,5,22,18); coins(1844,104,3,19); coins(2093,69,3,21);
      coins(2163,106,5,22,16); coins(2292,89,3,21); coins(2382,130,5,21,17);
      coins(2520,120,3,21); coins(2630,77,3,19);
      frog(226,285); bug(411,520,146); bat(666,754,75);
      frog(1084,1163,142); bug(1352,1414,175); bat(1490,1565,70);
      frog(1571,1645,137); bug(1827,1894,170); bat(2050,2148,52);
      frog(2285,2361,161); bug(2500,2580,184);
      item('magnet',252,164); item('wings',698,143); item('thunder',1132,120);
      item('shield',1864,147); item('fire',2650,155); heart(2800,108);
      shelf(2768,132,76);
      checkpoint=2728; goal=3052; bossKind='dragon';
    }
    return {index,name:names[index],goal,checkpoint,platforms,items,enemies,springs,bossKind,
        totalCoins:items.filter(i=>i.kind==='coin').length};
  }

  function makeBoss(level){
    const kind=level.bossKind;
    if(!kind)return null;
    const rank=level.world||(kind==='golem'?1:2),hp=5+Math.floor(rank/2);
    return {kind,world:level.world||0,rank,x:level.goal-119,y:184,hp,maxHp:hp,dir:-1,active:false,
      windup:0,invuln:0,clock:0,mode:'stalk',age:0,round:0,attack:'',fury:false,guard:0,
      sidestep:false};
  }

  // The same rules apply to both renderers. Lock each target during the
  // warning so a player can dodge it before the guardian commits.
  function attackCycle(game,dt){
    const {boss:b,p,level:L}=game;
    const stone=b.kind==='golem',dir=p.x<b.x?-1:1;
    const special=b.world>=3;
    const hard=(b.rank-1)/7;
    const left=L.checkpoint+34,right=L.goal-60;
    const change=mode=>{b.mode=mode;b.age=0;};
    const bolt=(side,high=false)=>{
      const speed=(stone?110:145)+hard*28+(b.fury?24:0);
      // Stone Watch has a higher shelf than the trail arenas.
      const shelf=stone&&!b.world&&high&&p.y<=113;
      game.shots.push({kind:stone?'rock':'flame',x:b.x+side*(shelf?6:19),
        y:shelf?105:high?136:stone?178:173,vx:side*speed,vy:0,hostile:true});
    };
    b.clock+=dt;b.age+=dt;
    b.invuln=Math.max(0,b.invuln-dt);
    b.guard=Math.max(0,b.guard-dt);
    // A bounce alone should not keep dealing damage. Finish committed attacks
    // first, then leave the landing spot before the next automatic bounce.
    if(b.sidestep&&(b.mode==='stalk'||b.mode==='rest')){
      b.sidestep=false;
      b.from=b.x;
      const retreat=b.x-left<60?1:right-b.x<60?-1:-dir;
      b.away=clamp(b.x+retreat*58,left,right);
      if(b.mode==='rest')b.round++;
      b.attack='';change('sidestep');
    }
    if(b.mode==='sidestep'){
      const k=Math.min(1,b.age/.4);
      b.x=b.from+(b.away-b.from)*k*(2-k);
      b.dir=dir;
      if(k>=1){b.clock=0;change('stalk');}
      return;
    }
    if(b.mode==='stalk'){
      b.dir=dir;
      if(Math.abs(p.x-b.x)>60)
        b.x=clamp(b.x+dir*dt*((guards.pace[b.kind]||(stone?41:49))+hard*13+(b.fury?15:0)),left,right);
      const wait=(b.round===0?.94:.71)-hard*.12-(b.fury?.19:0);
      if(b.age<wait)return;
      if(special)guards.lock(b,p.x,left,right);
      else{
        b.attack=guards.cycles[b.kind][b.round%3];
        b.start=b.x;
        const rush=b.attack==='rush'||b.attack==='blaze';
        b.cue=rush?'lane':b.attack==='burst'||b.attack==='flare'?'shot':'land';
        b.end=clamp(rush?b.x+dir*(140+hard*45):p.x,left,right);
      }
      b.windup=.68-hard*.09-(b.fury?.1:0);
      if(b.cue==='rain'||b.cue==='edges'||b.attack==='twin')b.windup+=.18;
      change('windup');
      return;
    }
    if(b.mode==='windup'){
      b.windup=Math.max(0,b.windup-dt);
      if(b.windup>0)return;
      change('attack');
      b.beat=0;
      b.duration=special?guards.lengths[b.attack]*(b.fury?.9:1):
        (b.cue==='lane'?.66:.93)-hard*.09-(b.fury?.08:0);
      if(!special&&(b.cue==='shot'||b.attack==='dive'))bolt(b.dir);
      b.repeat=false;
    }
    if(b.mode==='attack'){
      if(special){
        if(!guards.run(game))return;
      }else if(b.cue==='shot'){
        // Fire once along the floor and again at the player or upper ledge.
        if(b.world===2&&b.age>.34&&!b.beat){
          b.beat++;
          game.shots.push({kind:'flame',x:b.x+b.dir*19,y:165,vx:b.dir*126,vy:-53,hostile:true});
        }
        if(!b.repeat&&b.age>.72){
          bolt(b.dir,p.y<=149);b.repeat=true;
        }
        if(b.age<.96)return;
      }else{
        const rush=b.cue==='lane';
        const k=Math.min(1,b.age/b.duration);
        b.x=b.start+(b.end-b.start)*(rush?k*k*(3-2*k):k);
        b.y=184-(rush?0:stone?58:78)*4*k*(1-k);
        if(b.world===2&&rush&&b.beat<3&&k>=(b.beat+1)/4){
          b.beat++;
          game.shots.push({kind:'flame',x:b.x,y:176,vx:5*b.dir,vy:0,life:0,ttl:.62,hostile:true});
        }
        if(k<1)return;
        if(b.attack==='slam'||(b.fury&&b.attack==='dive')){
          bolt(-1);bolt(1);
        }
      }
      change('rest');
    }else if(b.age>=(b.fury?.32:.46)){
      b.round++;
      b.clock=0;b.attack='';change('stalk');
    }
  }

  // A second runner owns only motion, form and ability timers. Its combat and
  // pickup methods see the same world and score, even after a vault transition.
  function teammate(game) {
    const runner=Object.create(Game.prototype);
    for(const key of ['options','level','time','coins','stars','deaths','saved','won',
                      'portalUsed','outside','boss','shots']){
      Object.defineProperty(runner,key,{
        get:()=>game[key],set:value=>{game[key]=value;}
      });
    }
    Object.defineProperty(runner,'other',{value:game});
    runner.emit=(name,x,y)=>game.emit(name,x,y,1);
    runner.form=game.form;
    runner.powers={...game.powers};
    runner.wait=runner.firing=runner.cooldown=0;
    runner.restartPending=false;
    runner.p=body(66,game.p.ground,0);
    return runner;
  }
  function body(x,ground,shield){
    return {x,y:ground.y,vx:0,vy:0,face:1,ground,shield,stun:0,airUsed:false,
      spring:false,grace:0.1,buffer:0,pose:'idle',anim:0};
  }
  const idleInput={axis:0};
  function rightLimit(x){
    const end=x+duoGap;
    // The last bit can round up when a move crosses a power of two.
    return end-x>duoGap?end-1e-10:end;
  }
  // Resolve both proposed positions together. Only spend the available slack
  // on outward travel. A stationary runner is never pulled by the other one.
  function limitGap(leftRunner,rightRunner,oldLeft,oldRight,dt){
    const left=leftRunner.p,right=rightRunner.p;
    if(right.x-left.x<=duoGap)return;
    // A knocked-out runner has no controls. Once their animation has ended,
    // keep the rescue point in range while the survivor lands the jump.
    if(leftRunner.wait&&leftRunner.wait<=dt){left.x=right.x-duoGap;return;}
    if(rightRunner.wait&&rightRunner.wait<=dt){right.x=rightLimit(left.x);return;}
    const back=Math.max(0,oldLeft-left.x),forward=Math.max(0,right.x-oldRight);
    if(back&&forward){
      const slack=Math.max(0,duoGap-(oldRight-oldLeft));
      left.x=oldLeft-slack*back/(back+forward);
    }
    if(back&&!forward)left.x=right.x-duoGap;
    else right.x=rightLimit(left.x);
    if(back&&left.vx<0)left.vx=Math.max(left.vx,Math.min(0,(left.x-oldLeft)/dt));
    if(forward&&right.vx>0)right.vx=Math.min(right.vx,Math.max(0,(right.x-oldRight)/dt));
  }
  class Game {
    constructor(index,emit=()=>{},options={},carry=null) {
      this.options=Object.assign({},options);
      this.level=levelData(index,this.options);
      this.emit=emit;
      this.time=this.stars=this.coins=this.deaths=this.wait=0;
      this.won=this.saved=this.portalUsed=false;
      this.outside=null;
      // Entry powers belong to this attempt only. A Mini death reuses shop options.
      this.form=carry&&(carry.form==='normal'||carry.form==='fire')?carry.form:'mini';
      this.firing=0;
      this.restartPending=false;
      this.powers={wings:0,shield:0,thunder:0,magnet:0};
      if(carry&&carry.powers){
        for(const id of Object.keys(duration)){
          const left=carry.powers[id];
          if(Number.isFinite(left)&&left>0)
            this.powers[id]=id==='shield'?1:Math.min(left,duration[id]);
        }
      }
      // The equipped starter still gets its usual full charge each level.
      if(Object.prototype.hasOwnProperty.call(duration,options.starter))
        this.powers[options.starter]=duration[options.starter];
      this.shots=[];
      this.cooldown=0;
      this.boss=makeBoss(this.level);
      this.spawn(94,0);
      if(options.duo)this.partner=teammate(this);
    }
    get other(){return this.partner;}
    get inVault(){return !!this.outside;}
    get height(){return this.form==='mini'?15:22;}
    teamCarry(){
      const mate=this.partner;
      const powers={...this.powers};
      if(!mate)return {form:this.form,powers};
      for(const id of Object.keys(duration))powers[id]=Math.max(powers[id],mate.powers[id]);
      const forms=[this.form,mate.form];
      return {form:forms.includes('fire')?'fire':forms.includes('normal')?'normal':'mini',powers};
    }
    canEnter(){
      const gate=this.level.portal,p=this.p;
      if(!gate||this.portalUsed||this.won||this.boss?.active||this.wait||this.other?.wait)return false;
      return !!(!p.stun&&p.ground&&Math.abs(p.x-gate.x)<=18&&Math.abs(p.y-gate.y)<=6||
        this.partner?.canEnter());
    }
    enterVault(){
      // Pause the main stage, including patrol positions and timed equipment.
      const {level,p,time,boss,shots,cooldown,powers}=this;
      this.outside={level,p,time,boss,shots,cooldown,powers};
      this.portalUsed=true;
      this.level=vaultLevel(level);
      this.time=this.cooldown=0;
      this.boss=null;
      this.shots=[];
      this.powers=Object.assign({},powers);
      this.spawn(94,0);
      const mate=this.partner;
      if(mate){
        mate.returnPoint={p:mate.p,powers:mate.powers,cooldown:mate.cooldown};
        mate.powers={...mate.powers};mate.cooldown=0;
        mate.p=body(66,this.p.ground,0);
      }
      this.emit('vaultIn',this.p.x,this.p.y);
    }
    leaveVault(){
      Object.assign(this,this.outside);
      this.outside=null;
      Object.assign(this.p,{vx:0,vy:0,buffer:0,pose:'idle',shield:Math.max(1,this.p.shield)});
      if(this.partner){
        const mate=this.partner;
        Object.assign(mate,mate.returnPoint);
        delete mate.returnPoint;
        Object.assign(mate.p,{vx:0,vy:0,buffer:0,pose:'idle',shield:Math.max(1,mate.p.shield)});
        // One of us may have been crossing a gap when the other entered.
        // Return that runner to the safe gate instead of leaving them falling.
        if(!this.p.ground)this.rejoin();
        else if(!mate.p.ground)mate.rejoin();
      }
      this.emit('vaultOut',this.p.x,this.p.y);
    }
    spawn(x,shield){
      const ground=this.level.platforms.find(b=>b.solid&&x>=b.x&&x<=b.x+b.w);
      this.p=body(x,ground,shield);
      this.shots.length=0;
      if(this.boss&&this.boss.hp){
        // Reset the attack cycle but keep all earned damage on checkpoint retries.
        this.boss=Object.assign(makeBoss(this.level),{hp:this.boss.hp,fury:this.boss.fury});
      }
    }
    hurt(fall,dir,bite=false) {
      const p=this.p;
      if(this.wait>0)return;
      if(!fall){
        if(p.shield>0||(!bite&&this.powers.thunder>0))return;
        if(!bite&&this.powers.shield){
          this.powers.shield=0;
          p.shield=1.2;
          this.emit('block',p.x,p.y-12);
          return;
        }
      }
      const retry=fall||this.form==='mini';
      this.form='mini';
      this.cooldown=this.firing=0;
      p.stun=0.25; p.shield=1.6; p.pose='hurt'; p.ground=null;
      p.vy=-172; p.vx=dir*95; p.spring=false; p.buffer=p.grace=0;
      if(retry){ this.wait=0.63; this.deaths++; this.restartPending=!fall; }
      this.emit('hurt',p.x,Math.min(198,p.y-12));
    }
    nearest(x){
      const mate=this.partner;
      return mate&&!mate.wait&&(this.wait||Math.abs(mate.p.x-x)<Math.abs(this.p.x-x))?mate:this;
    }
    advanceTerrain(dt){
      const p=this.p;
      for(const f of this.level.platforms){
        if(!f.moving)continue;
        const oldX=f.x;
        f.x=f.home+f.range*Math.sin(1.9*this.time);
        if(p.ground===f)p.x+=f.x-oldX;
        if(this.partner?.p.ground===f)this.partner.p.x+=f.x-oldX;
      }
      for(const b of this.level.enemies){
        if(b.dead) continue;
        if(b.world){creeps.step(b,this.nearest(b.x),dt);continue;}
        const index=this.level.index;
        const walking=index<10?Math.min(55,30+index*6):Math.min(54,36+(index-10)*3);
        const speed=b.kind==='bat'?66:b.kind==='hopper'?37:b.fly?39:walking;
        b.x+=dt*b.dir*speed;
        if(b.x<=b.left||b.x>=b.right){ b.dir*=-1; b.x=clamp(b.x,b.left,b.right); }
        if(b.kind==='hopper'){
          const phase=(this.time+b.left*.02)%1.65;
          b.y=b.base-(phase<.78?4*39*(phase/.78)*(1-phase/.78):0);
        }else if(b.kind==='bat'){
          b.y=b.base+30*Math.sin(this.time*2.5+b.left);
        }else if(b.fly)b.y=b.base+Math.sin(this.time*3+b.left)*9;
      }
      for(const s of this.level.springs) s.t=Math.max(0,s.t-dt);
      if(this.level.blocks)for(const b of this.level.blocks)b.bump=Math.max(0,b.bump-dt);
    }
    hitBlock(b){
      const x=b.x+blockSize/2,y=b.y+blockSize/2;
      if(b.broken)return;
      if(b.kind==='secret'){
        b.used=b.broken=true;
        const kind=b.prize==='auto'?(this.form==='mini'?'grow':'fire'):b.prize;
        // The reward pops out first. Only a falling or resting fruit can be caught.
        let floor=Infinity;
        for(const f of this.level.platforms){
          if(!f.moving&&x>=f.x&&x<=f.x+f.w&&f.y>=b.y+blockSize)
            floor=Math.min(floor,f.y);
        }
        const landing=(Number.isFinite(floor)?floor:b.y+60)-14;
        // Clear KoZay's crown on a full jump, leaving room below the HUD.
        const rise=clamp(y-48,12,76);
        const vy=-Math.sqrt(2*fruitGravity*rise);
        this.level.items.push({kind,x,y,taken:false,flight:{vy,landing}});
        this.emit('break',x,y);
        this.emit('secret',x,y);
        return;
      }
      if(b.kind==='crack'){
        b.broken=true;
        this.emit('break',x,y);
        return;
      }
      b.bump=.2;
      this.emit('bump',x,y);
      if(b.used)return;
      b.used=true;
      this.take({kind:b.kind,x,y:b.y-8});
    }
    blockSides(lastX){
      const p=this.p,playerHeight=this.height;
      for(const b of this.level.blocks){
        if(b.broken||b.solid===false||p.y<=b.y||p.y-playerHeight>=b.y+blockSize)continue;
        if(lastX+halfWidth<=b.x&&p.x+halfWidth>b.x){
          p.x=b.x-halfWidth;p.vx=0;
        }else if(lastX-halfWidth>=b.x+blockSize&&p.x-halfWidth<b.x+blockSize){
          p.x=b.x+blockSize+halfWidth;p.vx=0;
        }
      }
    }
    blockVertical(lastY){
      const p=this.p,playerHeight=this.height;
      let struck=null;
      for(const b of this.level.blocks){
        if(b.broken||p.x+halfWidth<=b.x||p.x-halfWidth>=b.x+blockSize)continue;
        if(p.vy>=0){
          if(b.solid===false)continue;
          if(lastY<=b.y&&p.y>=b.y){
            p.y=b.y;p.vy=0;p.ground=b;p.spring=false;p.airUsed=false;
          }
        }else if(lastY-playerHeight>=b.y+blockSize&&p.y-playerHeight<=b.y+blockSize){
          // Only the block closest to the head pays out when jumping under a seam.
          if(!struck||b.y>struck.y||b.y===struck.y&&
              Math.abs(b.x+blockSize/2-p.x)<Math.abs(struck.x+blockSize/2-p.x))struck=b;
        }
      }
      if(struck){
        // The two kinds of breakable bricks share collision rules.
        if(struck.solid!==false){
          p.y=struck.y+blockSize+playerHeight;p.vy=p.grace=0;
        }
        this.hitBlock(struck);
      }
    }
    grant(kind){
      if(kind==='heart'||kind==='grow'||kind==='fire'){
        if(this.form==='mini'){
          this.form='normal';
          // A fruit from an overhead block must leave space for the taller hero.
          const p=this.p;
          for(const b of this.level.blocks||[]){
            const bottom=b.y+blockSize;
            if(!b.broken&&b.solid!==false&&bottom<=p.y&&p.y-this.height<bottom&&
              p.x+halfWidth>b.x&&p.x-halfWidth<b.x+blockSize){
              p.y=bottom+this.height;p.vy=Math.max(0,p.vy);
            }
          }
        }else if(kind==='fire')this.form='fire';
      }else this.powers[kind]=duration[kind];
    }
    take(item){
      item.taken=true;
      let event=item.kind;
      if(event==='star')this.stars++;
      else if(event==='coin')this.coins++;
      else{
        this.grant(event);
        if(this.other&&!this.other.wait)this.other.grant(event);
        if(event==='fire'&&this.form!=='fire'&&this.other?.form!=='fire')event='grow';
      }
      this.emit(event,item.x,item.y);
    }
    mayTake(item){
      const p=this.p;
      if(this.wait||Math.abs(p.x-item.x)>13||Math.abs(p.y-12-item.y)>18)return false;
      if(item.kind==='heart'||item.kind==='grow'||item.kind==='fire'){
        return !p.stun&&(this.form==='mini'||this.form==='normal'&&item.kind==='fire');
      }
      return true;
    }
    magnetDistance(item){
      if(this.wait||!item.pulled&&!this.powers.magnet)return Infinity;
      const dx=this.p.x-item.x,dy=this.p.y-12-item.y;
      return dx*dx+dy*dy;
    }
    pickups(dt){
      for(const item of this.level.items){
        if(item.taken)continue;
        if(item.flight){
          const f=item.flight;
          f.vy+=fruitGravity*dt;
          item.y=Math.max(36,item.y+f.vy*dt);
          if(f.vy<0)continue;
          if(item.y>=f.landing){item.y=f.landing;item.flight=null;}
        }
        if(this.mayTake(item))this.take(item);
        else if(this.partner?.mayTake(item))this.partner.take(item);
        else if(item.kind==='coin'){
          const a=this.magnetDistance(item),b=this.partner?this.partner.magnetDistance(item):Infinity;
          const distance=Math.min(a,b);
          if(distance===Infinity||!item.pulled&&distance>76*76)continue;
          const p=a<=b?this.p:this.partner.p;
          item.pulled=true;
          const step=Math.min(1,dt*350/Math.sqrt(distance));
          item.x+=step*(p.x-item.x);item.y+=step*(p.y-12-item.y);
        }
      }
    }
    defeat(b){
      b.dead=true;b.when=this.time;
      this.emit('stomp',b.x,b.y-7);
    }
    hitBoss(projectile=false){
      const b=this.boss;
      if(projectile&&b.windup>0){
        b.guard=.12;
        this.emit('guard',b.x,b.y-19);
        return;
      }
      if(!b.active||b.invuln>0)return;
      b.hp--;
      b.invuln=1.05;
      this.emit('bossHit',b.x,b.y-20);
      if(!b.fury&&b.hp*2<=b.maxHp){
        b.fury=true;this.emit('fury',b.x,b.y-34);
      }
      if(!b.hp){
        b.active=false;
        this.shots.length=0;
        this.emit('bossWin',b.x,b.y-20);
      }
    }
    fight(dt,lastY,advance=true){
      const b=this.boss,L=this.level,p=this.p;
      if(!b||!b.hp)return;
      if(!b.active){
        if(p.x<L.checkpoint+30)return;
        b.active=true;
        this.emit('boss',b.x,b.y-36);
      }
      if(!this.other)p.x=clamp(p.x,L.checkpoint-10,L.goal-42);
      if(advance)attackCycle(this,dt);
      if(Math.abs(p.x-b.x)>25||p.y<b.y-40||p.y>b.y+this.height-2)return;
      if(p.vy>=0&&lastY<=b.y-29){
        p.y=b.y-41; p.vy=-316; p.ground=null; p.airUsed=false;
        p.spring=true;p.grace=0;
        b.sidestep=true;
        this.hitBoss();
      }else if(b.invuln<.88)this.hurt(false,p.x>b.x?1:-1);
    }
    fire(dt,input){
      const p=this.p;
      this.cooldown=Math.max(0,this.cooldown-dt);
      this.firing=Math.max(0,this.firing-dt);
      if(input.shoot&&this.form==='fire'&&!this.cooldown&&!p.stun&&!this.inVault){
        // A shot keeps the height and direction it had when fired, even in midair.
        const shot={kind:'fire',hostile:false,x:p.x+7*p.face,y:p.y-13,vx:p.face*285,vy:0};
        this.cooldown=this.powers.thunder>0?.16:.24;
        this.firing=.13;this.shots.push(shot);
        this.emit('shoot',shot.x,shot.y);
      }
    }
    hitBy(a){
      const p=this.p;
      if(this.wait||Math.abs(a.x-p.x)>10||Math.abs(a.y-p.y+this.height/2)>this.height/2+3)return false;
      this.hurt(false,Math.sign(a.vx),a.creep!==undefined);
      return true;
    }
    shotsStep(dt,input,inputB=idleInput){
      const p=this.p,boss=this.boss,mate=this.partner;
      if(!this.wait)this.fire(dt,input);
      if(mate&&!mate.wait)mate.fire(dt,inputB);
      for(let i=this.shots.length-1;i>=0;i--){
        const a=this.shots[i];a.x+=a.vx*dt;a.y+=a.vy*dt;
        if(a.life!==undefined&&guards.stepShot(a,dt)){this.shots.splice(i,1);continue;}
        let remove=Math.abs(a.x-p.x)>450&&(!mate||Math.abs(a.x-mate.p.x)>450)||a.y>235||a.y<0;
        if(a.hostile){
          if(a.creep!==undefined&&(boss?.active||this.level.enemies[a.creep].dead)){
            this.shots.splice(i,1);continue;
          }
          if(this.hitBy(a)||mate?.hitBy(a))remove=true;
        }else if(boss&&boss.active&&Math.abs(a.x-boss.x)<=23&&Math.abs(a.y-boss.y+20)<=23){
          this.hitBoss(true);
          if(!boss.hp)return;
          remove=true;
        }else{
          for(const e of this.level.enemies){
            if(e.dead||Math.abs(a.x-e.x)>14||Math.abs(a.y-e.y+8)>12)continue;
            this.defeat(e);remove=true;break;
          }
        }
        if(remove)this.shots.splice(i,1);
      }
    }
    step(dt,input,inputB=idleInput) {
      if(this.won) return;
      if((input.enter||this.partner&&inputB.enter)&&this.canEnter()){this.enterVault();return;}
      const p=this.p,L=this.level;
      this.time+=dt; p.anim+=dt*Math.max(1,Math.abs(p.vx)/145);
      if(this.partner){this.stepDuo(dt,input,inputB);return;}
      if(this.wait>0){
        this.wait-=dt;
        p.y+=p.vy*dt; p.vy+=810*dt;
        if(this.wait<=0){
          if(this.restartPending){
            const deaths=this.deaths;
            Object.assign(this,new Game(L.index,this.emit,this.options));
            this.deaths=deaths;
            this.emit('restart',this.p.x,this.p.y);
            return;
          }
          this.wait=0;
          this.spawn(this.saved?L.checkpoint:94,1.1);
          this.emit('respawn',this.p.x,this.p.y);
        }
        return;
      }
      this.advanceTerrain(dt);
      this.moveX(dt,input);
      const lastY=this.moveY(dt,input);
      if(lastY===undefined)return;
      this.pickups(dt);
      this.checkpoint();
      this.fight(dt,lastY);
      if(this.wait>0)return;
      this.shotsStep(dt,input);
      if(this.wait>0)return;
      this.pose();
      if(this.atGate())this.finish(p);
    }
    moveX(dt,input,lastX=this.p.x){
      const p=this.p,L=this.level;
      for(const key of ['wings','thunder','magnet'])
        this.powers[key]=Math.max(0,this.powers[key]-dt);
      p.shield=Math.max(0,p.shield-dt); p.stun=Math.max(0,p.stun-dt);
      p.buffer=input.press?0.13:Math.max(0,p.buffer-dt);
      p.grace=p.ground?0.105:Math.max(0,p.grace-dt);
      if(!p.stun){
        const dir=input.axis;
        const accel=dt*(dir?(dir*p.vx<0?1510:1060):(p.ground?1450:830));
        p.vx+=clamp(dir*145-p.vx,-accel,accel);
        if(dir) p.face=dir;
        if(p.grace&&p.buffer){
          p.vy=-331; p.buffer=p.grace=0; p.ground=null; p.spring=false;
          this.emit('jump',p.x,p.y);
        }else if(this.powers.wings&&input.press&&!p.airUsed&&p.y<214){
          p.vy=-315; p.buffer=0; p.spring=false; p.airUsed=true;
          this.emit('double',p.x,p.y);
        }
      }
      p.x=clamp(p.x+p.vx*dt,11,L.goal+24);
      if(L.blocks)this.blockSides(lastX);
      if(this.other&&this.boss?.hp){
        // A teammate still approaching the arena can enter on foot. The
        // rear wall closes for each runner only once they have crossed it.
        if(this.boss.active&&lastX>=L.checkpoint-10)p.x=Math.max(p.x,L.checkpoint-10);
        p.x=Math.min(p.x,L.goal-42);
      }
    }
    moveY(dt,input){
      const p=this.p,L=this.level;
      const lastY=p.y, was=p.ground;
      // Releasing jump early shortens the arc. Spring and enemy bounces stay automatic.
      const gravity=(!p.spring&&!p.stun&&!input.jump&&p.vy<0)?1900:810;
      p.vy=Math.min(434,p.vy+gravity*dt);
      p.y+=p.vy*dt; p.ground=null;
      if(p.y<=23){ p.y=23; p.vy=Math.max(0,p.vy); }
      if(L.blocks)this.blockVertical(lastY);
      if(p.vy>=0){
        for(const f of L.platforms) {
          if(p.x+6>f.x&&p.x-6<f.x+f.w&&lastY<=f.y+0.01&&p.y>=f.y){
            p.y=f.y; p.vy=0; p.ground=f; p.spring=false; p.airUsed=false;
          }
        }
        for(const s of L.springs) {
          if(Math.abs(p.x-s.x)<15&&lastY<=s.y-3&&p.y>=s.y-9){
            s.t=0.3; p.y=s.y-9; p.vy=-448; p.ground=null;
            p.grace=0; p.spring=true; p.airUsed=false; this.emit('spring',s.x,s.y);
          }
        }
      }
      if(!was&&p.ground) this.emit('land',p.x,p.y);
      if(p.y>264){this.hurt(true,0);return;}
      for(const b of L.enemies){
        if(b.dead||Math.abs(p.x-b.x)>14||p.y<b.y-16||p.y>b.y+this.height-2) continue;
        if(p.vy>=0&&lastY<=b.y-9){
          p.vy=input.jump?-330:-212;
          p.y=b.y-17; p.spring=true; p.grace=0; p.ground=null;p.airUsed=false;
          this.defeat(b);
        } else this.hurt(false,p.x>b.x?1:-1,true);
        if(this.wait>0) return;
      }
      return lastY;
    }
    checkpoint(){
      const p=this.p,L=this.level;
      if(!this.inVault&&!this.saved&&p.x>=L.checkpoint-9){
        this.saved=true; this.emit('checkpoint',L.checkpoint,155);
      }
    }
    pose(){
      const p=this.p;
      p.pose=p.stun?'hurt':p.ground?(Math.abs(p.vx)>12?'run':'idle'):p.vy<0?'jump':'fall';
    }
    atGate(){
      return !this.wait&&this.p.x>=this.level.goal&&this.p.ground&&(!this.boss||!this.boss.hp);
    }
    finish(p){
      if(this.inVault){this.leaveVault();return;}
      this.won=true;p.pose='idle';this.emit('win',p.x,p.y-27);
    }
    rejoin(){
      // Borrow the other runner's footing, without disturbing boss wounds,
      // moving platforms, pickups or projectiles still crossing the arena.
      const leader=this.other.p,floor=leader.ground;
      const x=clamp(leader.x-24,Math.max(11,floor.x+6),floor.x+(floor.w||blockSize)-6);
      this.p=body(x,floor,1.4);
      this.wait=0;this.restartPending=false;
      this.emit('respawn',x,this.p.y);
    }
    recover(dt){
      if(!this.wait)return;
      this.p.y+=this.p.vy*dt;this.p.vy+=810*dt;
      this.wait=Math.max(0,this.wait-dt);
      if(this.wait)return;
      if(this.other.wait){
        // If both are out, return together to the last flag.
        const host=this.partner?this:this.other;
        host.wait=0;host.restartPending=false;
        host.spawn(host.saved?host.level.checkpoint:94,1.4);
        host.partner.rejoin();
      }else if(this.other.p.ground)this.rejoin();
      else this.wait=dt; // Don't bring someone back over a gap.
    }
    stepDuo(dt,input,inputB){
      const mate=this.partner;
      mate.p.anim+=dt*Math.max(1,Math.abs(mate.p.vx)/145);
      this.recover(dt);mate.recover(dt);
      const ax=this.p.x,bx=mate.p.x;
      this.advanceTerrain(dt);
      if(!this.wait)this.moveX(dt,input,ax);
      if(!mate.wait)mate.moveX(dt,inputB,bx);
      // Resolve platform carry, knockback and player motion before checking
      // landings, enemies, fruit, checkpoints or either end of a portal.
      if(this.p.x<mate.p.x)limitGap(this,mate,ax,bx,dt);
      else limitGap(mate,this,bx,ax,dt);
      const aY=this.wait?undefined:this.moveY(dt,input);
      const bY=mate.wait?undefined:mate.moveY(dt,inputB);
      this.pickups(dt);
      if(!this.wait)this.checkpoint();
      if(!mate.wait)mate.checkpoint();
      const ahead=this.p.x>=mate.p.x?this:mate;
      if(this.boss?.hp&&(!this.wait||!mate.wait)){
        // Only the first call runs the guardian AI. The second just checks
        // contact against the same position and invulnerability timer.
        const first=this.boss.active||ahead.wait?this.nearest(this.boss.x):ahead;
        first.fight(dt,first===this?aY:bY);
        if(!first.other.wait)first.other.fight(dt,first===this?bY:aY,false);
      }
      this.shotsStep(dt,input,inputB);
      if(!this.wait)this.pose();
      if(!mate.wait)mate.pose();
      const winner=this.atGate()?this:mate.atGate()?mate:null;
      if(winner)this.finish(winner.p);
    }
  }
  if(typeof module!=='undefined') module.exports={Game,levelData,duoGap};
  else root.PikoSim={Game,levelData,duoGap};
})(typeof window!=='undefined'?window:null);
