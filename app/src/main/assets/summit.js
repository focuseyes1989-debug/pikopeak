// The upper lantern route. Stars sit on optional ledges, beyond the main line of travel.
const SummitTrails={
  stages:[
    // Star Isles
    ['KITE PARADE',  0,1034,2060],
    ['NIGHT MARKET', 2,1090,2160],
    ['COMET TRAIL',  7,1040,2240],
    ['SKY KEEP',     6,1990,2320,'jelly'],
    // Fire Peaks
    ['SUN ALTAR',    5,1130,2210],
    ['CINDER RAIL',  8,1040,2220],
    ['ASHEN ARCHES', 4,1190,2350],
    ['MAGMA CROWN',  8,2090,2420,'beetle'],
    // Rose Palace
    ['SILK ROAD',    1,1170,2310],
    ['ROSE GARDEN',  9,1180,2340],
    ['WISH PARADE',  7,1170,2450],
    ['ROSE PALACE',  9,2230,2560,'fox']
  ],
  build(index,{ground,shelf,lane,pickup,star,coins,guard,spring,gate,goal}){
    if(index===30){
      // Climb the kite string or ride the ferry below. A second string leads back down.
      ground(-64,334); ground(548,730,150); ground(798,1186);
      ground(1404,1560,147); ground(1624,1842,171); ground(1906,goal+108);
      lane(184,124,'coin','wings','crack','coin'); shelf(300,95,72);
      shelf(398,149,88,20); shelf(444,75,80); shelf(597,108,78);
      shelf(745,83,74); gate(781,83); lane(882,124,'coin','shield','coin');
      spring(1142); shelf(1212,75,84); shelf(1247,150,88,19);
      shelf(1433,101,76); shelf(1562,78,75); shelf(1692,121,80);
      shelf(1810,90,76);
      coins(132,161,2); coins(194,103,4); coins(312,74,3,6);
      coins(341,133,4,12); coins(413,128,4); star(484,52);
      coins(612,86,3); coins(717,134,6,17); coins(892,102,3,6);
      pickup('heart',998,162); coins(1162,118,3,22); star(1254,52);
      coins(1261,129,4); coins(1337,112,5,19); coins(1447,80,3);
      coins(1579,56,3); coins(1704,99,4); star(1848,67); coins(1918,155,4,16);
      guard(221,298); guard(563,651,150); guard(684,732,54,'fly');
      guard(829,929); guard(1343,1394,65,'bat'); guard(1430,1531,147);
      guard(1669,1783,171,'hopper'); guard(1930,1990);
    }else if(index===31){
      // Three arcades have different rhythms. The shopfront hides an entrance at street level.
      ground(-64,580); ground(642,781,154); ground(844,1266);
      ground(1332,1708); ground(1776,1932,150); ground(1994,goal+108);
      lane(181,124,'coin','magnet','coin','crack');
      lane(352,124,'fire','crack','coin'); shelf(325,80,80);
      shelf(483,115,74); shelf(665,104,75);
      shelf(825,126,65); shelf(932,90,82); gate(968,184);
      lane(1168,124,'coin','crack','shield'); shelf(1272,86,80);
      shelf(1408,129,66); lane(1492,90,'coin','heart','crack','coin');
      spring(1662); shelf(1737,72,86); shelf(1868,107,68);
      lane(2022,124,'crack','coin','coin');
      coins(191,101,4); star(362,56); coins(363,157,3); coins(498,93,3);
      coins(569,121,5,19); coins(682,82,3); coins(748,122,6,22,14);
      coins(837,105,3); coins(945,69,4); coins(1179,103,3); star(1312,63);
      coins(1420,106,3,6); coins(1502,68,4); coins(1682,113,3,24);
      star(1780,49); coins(1882,85,3); coins(1924,133,5,17); coins(2032,103,3);
      guard(265,339); guard(442,528,184,'hopper'); guard(668,756,154);
      guard(802,887,56,'fly'); guard(1174,1231);
      guard(1380,1464); guard(1514,1585,184,'hopper'); guard(1841,1907,150);
      guard(1957,2012,75,'bat');
    }else if(index===32){
      // The comet tail crosses the first void in two hops. A second pair of rafts bends down.
      ground(-64,343); ground(712,896,149); ground(956,1198);
      ground(1552,1711,149); ground(1779,1988,129); ground(2052,goal+108);
      lane(181,124,'crack','wings','coin'); shelf(294,89,78);
      shelf(405,151,90,18); shelf(556,119,92,20); shelf(665,78,80);
      shelf(783,103,75); gate(820,103);
      shelf(1086,138,84); shelf(1194,96,80); shelf(1320,73,76);
      shelf(1260,139,94,20); shelf(1412,160,85,18);
      lane(1584,89,'shield','crack','coin'); shelf(1714,116,69); shelf(1854,81,88);
      shelf(1991,133,70); lane(2101,124,'coin','crack','coin');
      coins(135,158,2); coins(192,102,3); coins(308,67,3);
      coins(336,130,5,19,16); coins(421,129,4); coins(491,96,5,16,15);
      coins(569,99,4); star(704,55); coins(881,124,5,13);
      pickup('heart',1000,162); coins(1100,117,4); coins(1205,75,4);
      coins(1278,117,4); star(1357,50); coins(1425,139,4);
      coins(1494,118,5,15); coins(1596,68,3); coins(1728,95,3);
      star(1898,57); coins(2001,111,3); coins(2111,102,3);
      guard(228,302); guard(482,556,54,'bat'); guard(735,838,149);
      guard(895,955,73,'fly'); guard(1112,1170); guard(1450,1510,73,'fly');
      guard(1570,1662,149); guard(1813,1929,129); guard(2082,2171,184,'hopper');
    }else if(index===33){
      // Three snowy towers protect the ice court. A spring lets the player vault the drawbridge.
      ground(-64,367); ground(431,602,151); ground(664,798,122);
      ground(864,1156); ground(1374,1530,152); ground(1594,1749,124); ground(1815,goal+108);
      shelf(165,139,73); lane(270,101,'coin','shield','crack');
      shelf(419,95,82); shelf(557,112,72); shelf(697,77,72); gate(733,77);
      lane(906,124,'crack','coin','wings','coin'); spring(1106);
      shelf(1173,73,85); shelf(1228,155,86,19);
      shelf(1430,104,74); shelf(1574,80,80);
      shelf(1737,111,68); shelf(1839,142,75); shelf(2035,140,76);
      coins(180,118,3); coins(280,80,3); coins(339,123,6,20,14); star(461,72);
      coins(569,91,3); coins(622,99,4,17); coins(784,100,6,11);
      coins(918,102,4); pickup('heart',1030,163); coins(1123,113,3,18);
      star(1215,50); coins(1240,134,4); coins(1310,118,5,17);
      coins(1444,83,3); star(1614,57); coins(1752,90,3); coins(1856,121,3);
      pickup('fire',1947,162); pickup('heart',2073,118);
      guard(202,313); guard(453,551,151); guard(590,670,52,'bat');
      guard(685,754,122); guard(891,996); guard(1292,1365,68,'fly');
      guard(1397,1509,152,'hopper'); guard(1640,1713,124); guard(1826,1890);
    }else if(index===34){
      // A sun disk hangs over each dune. At the oasis, follow the low road to the secret door.
      ground(-64,351); ground(413,537,154); ground(599,742,122);
      ground(810,951,154); ground(1012,1340); ground(1400,1550,154);
      ground(1616,1766,121); ground(1832,1972,152); ground(2035,goal+108);
      lane(162,124,'coin','crack','magnet'); shelf(285,97,69);
      shelf(447,105,72); shelf(618,76,84); shelf(779,113,77);
      lane(865,94,'coin','heart','crack'); shelf(995,130,76);
      shelf(1192,135,77); gate(1230,184); shelf(1315,95,78);
      lane(1442,94,'crack','thunder','coin'); shelf(1652,78,78);
      shelf(1810,103,81); shelf(1946,137,76); lane(2070,124,'coin','coin','crack');
      coins(172,102,3); coins(299,76,3); coins(351,124,4,17);
      coins(459,83,3); coins(525,93,6,17); star(658,53);
      coins(793,92,3); coins(875,72,3); coins(925,128,5,15,15);
      coins(1010,109,3); coins(1206,114,3); star(1355,71);
      coins(1452,73,3); coins(1547,94,5,18); coins(1668,56,3);
      coins(1754,94,5,17); star(1850,79); coins(1960,116,3); coins(2081,101,3);
      guard(225,313,184,'hopper'); guard(438,506,154); guard(630,712,122);
      guard(716,782,59,'fly'); guard(835,911,154); guard(1378,1437,47,'fly');
      guard(1423,1525,154); guard(1642,1732,121); guard(1855,1953,152);
      guard(2058,2141);
    }else if(index===35){
      // Two rail lines span the lava. The first has a spring bypass, the other a low tunnel.
      ground(-64,420); ground(648,861,156); ground(927,1148);
      ground(1368,1636); ground(1864,2026,149); ground(2094,goal+108);
      lane(153,124,'coin','fire','crack','coin'); spring(359);
      shelf(440,74,82); shelf(491,151,91,21); shelf(589,113,73);
      lane(708,96,'crack','coin','heart'); shelf(832,132,71);
      shelf(965,93,84); gate(1007,93);
      shelf(1216,140,90,19); shelf(1330,98,80);
      lane(1420,124,'coin','crack','wings','coin','crack');
      shelf(1534,88,71); shelf(1700,150,96,19); shelf(1770,104,75);
      shelf(1912,80,79); shelf(2038,123,66);
      coins(163,103,4); coins(272,161,3,13); coins(380,109,4,21); star(481,51);
      coins(507,129,4); coins(600,93,3); coins(718,75,3); coins(841,111,3);
      pickup('shield',1098,162); coins(1138,123,5,21); coins(1233,119,4);
      star(1370,74); coins(1430,103,5); coins(1440,161,4);
      coins(1545,67,3); coins(1623,124,5,20); coins(1716,129,4); coins(1784,83,3);
      star(1951,57); coins(2050,101,3); coins(2121,155,3,9);
      guard(246,311); guard(553,612,57,'fly'); guard(670,771,156);
      guard(776,855,48,'bat'); guard(1172,1264,61,'fly'); guard(1548,1614);
      guard(1621,1702,56,'bat'); guard(1890,1994,149); guard(2108,2160);
    }else if(index===36){
      // Crumbled stone arches with treasure in the keystones. All the lower lanes remain open.
      ground(-64,508); ground(574,733,157); ground(798,982,133);
      ground(1048,1342); ground(1408,1590,157); ground(1650,1866);
      ground(1934,2098,154); ground(2165,goal+108);
      shelf(151,140,71); lane(257,105,'crack','magnet','coin','crack');
      shelf(388,78,82); shelf(520,121,68); lane(624,97,'coin','crack','shield');
      shelf(831,88,75); gate(868,88);
      shelf(1033,134,70); shelf(1146,94,78); shelf(1283,72,85);
      lane(1443,97,'coin','heart','crack','coin'); shelf(1573,125,67);
      shelf(1689,85,86); lane(1771,124,'crack','coin','fire','crack');
      shelf(1956,108,77); shelf(2086,77,76); shelf(2209,130,66);
      coins(163,119,3); coins(267,83,4); star(429,54);
      coins(361,159,4,14); coins(534,100,3); coins(634,76,3);
      coins(717,108,6,17); coins(964,106,5,14,16); coins(1044,113,3);
      coins(1158,73,3); star(1326,49); coins(1335,131,5,21);
      coins(1454,76,4); coins(1585,104,3); coins(1704,64,4);
      coins(1782,103,4); coins(1859,129,5,19); coins(1970,87,3);
      star(2124,54); coins(2222,109,3);
      guard(238,325); guard(425,479,184,'hopper'); guard(599,691,157);
      guard(825,927,133); guard(931,1003,53,'fly'); guard(1272,1320);
      guard(1429,1527,157); guard(1538,1633,50,'bat'); guard(1694,1788);
      guard(1967,2046,154); guard(2200,2278,184,'hopper');
    }else if(index===37){
      // Three ridges rise from the caldera. A stone lift spans the break before the throne.
      ground(-64,344); ground(414,578,153); ground(643,753,128);
      ground(824,1106); ground(1172,1309,148); ground(1376,1502,120);
      ground(1734,1898,155); ground(1964,goal+108);
      lane(158,124,'crack','shield','coin'); shelf(274,93,77);
      shelf(433,108,76); shelf(575,82,74); shelf(736,104,69);
      shelf(859,139,72); lane(977,124,'coin','wings','coin','crack');
      shelf(1024,79,78); gate(1064,79);
      shelf(1203,99,82); shelf(1387,77,80);
      shelf(1571,147,95,22); shelf(1667,104,79);
      shelf(1792,71,79); shelf(1903,123,69); shelf(2134,140,78);
      coins(168,104,3); coins(287,72,3); coins(333,125,6,17);
      coins(447,86,3); star(612,59); coins(748,82,3);
      coins(871,118,3); coins(959,161,3); coins(988,103,4);
      coins(1098,122,5,19); star(1244,76); coins(1299,92,6,18,16);
      coins(1399,56,4); coins(1490,98,6,15); coins(1589,125,4);
      coins(1681,83,3); star(1832,48); coins(1916,102,3);
      pickup('fire',2047,162); pickup('heart',2173,117);
      guard(241,301); guard(439,534,153); guard(658,720,128);
      guard(778,842,57,'fly'); guard(897,958); guard(1198,1286,148);
      guard(1404,1476,120); guard(1511,1582,50,'bat'); guard(1779,1871,155);
    }else if(index===38){
      // Sunset balconies. Strings of silk alternate between an upper and a lower lane.
      ground(-64,336); ground(400,571,147); ground(632,816,169);
      ground(1039,1352); ground(1421,1600,151); ground(1668,1868,126);
      ground(1934,2101,156); ground(2167,goal+108);
      lane(161,124,'coin','wings','crack'); shelf(281,88,74);
      shelf(422,105,76); shelf(531,71,78);
      lane(680,109,'crack','magnet','coin','coin'); shelf(770,82,80); gate(810,82);
      shelf(883,137,92,21); shelf(1037,136,72); shelf(1151,95,72);
      lane(1259,124,'coin','crack','shield'); shelf(1381,87,78);
      shelf(1537,111,70); shelf(1702,80,83); shelf(1858,108,76);
      lane(1962,96,'coin','crack','heart'); shelf(2144,128,76);
      coins(172,101,3); coins(293,66,3); coins(324,121,6,21);
      coins(436,83,3); star(571,48); coins(559,121,6,13);
      coins(690,87,4); coins(810,130,5,20); coins(901,117,4);
      coins(979,108,4,16); coins(1051,115,3); coins(1167,74,3);
      coins(1269,103,3); star(1421,64); coins(1552,90,3); star(1744,57);
      coins(1870,86,3); coins(1972,74,3); coins(2072,131,5,16,15); coins(2159,107,3);
      guard(236,308); guard(448,543,147); guard(660,740,169);
      guard(900,995,69,'fly'); guard(1075,1118); guard(1266,1327);
      guard(1472,1568,151,'hopper'); guard(1617,1660,61,'bat');
      guard(1724,1819,126); guard(1962,2076,156); guard(2201,2248);
    }else if(index===39){
      // Cherry boughs open onto two interlocking spring gardens. The gate is under the canopy.
      ground(-64,487); ground(552,714,154); ground(779,983);
      ground(1048,1418); ground(1487,1635,153); ground(1699,1883);
      ground(1949,2111,148); ground(2178,goal+108);
      shelf(154,140,73); lane(248,101,'coin','crack','shield','coin');
      spring(429); shelf(504,75,82); shelf(663,109,71);
      shelf(811,128,74); gate(848,184); lane(920,124,'heart','coin','crack');
      shelf(1019,85,82); shelf(1124,126,74);
      spring(1356); shelf(1443,73,80); shelf(1573,112,69);
      lane(1721,124,'crack','thunder','coin'); spring(1840);
      shelf(1917,74,82); shelf(2078,104,71); shelf(2197,135,80);
      coins(167,119,3); coins(258,79,4); coins(448,112,4,21);
      star(545,52); coins(678,88,3); coins(742,127,5,14,15); coins(825,107,3);
      coins(930,103,3); star(1061,62); coins(1136,105,3);
      coins(1226,158,6,23); coins(1376,117,4,26); coins(1457,52,4);
      coins(1586,91,3); coins(1640,136,5,18); coins(1731,103,3);
      coins(1861,115,3,21); star(1958,51); coins(2090,83,3); coins(2212,114,3);
      guard(203,318); guard(612,684,154); guard(728,777,56,'bat');
      guard(913,956); guard(1231,1319,184,'hopper');
      guard(1518,1603,153); guard(1651,1715,63,'fly'); guard(1720,1791);
      guard(1981,2076,148); guard(2201,2272,184,'hopper');
    }else if(index===40){
      // A wish written in coins. Walk beneath the letters to draw them in with a magnet.
      ground(-64,489); ground(716,886,149); ground(956,1292);
      ground(1652,1813,151); ground(1879,2038,127);
      ground(2104,2265,150); ground(2327,goal+108);
      pickup('magnet',142,162);
      ['o...o.......o..o',
       'oo.oo..ooo..o.o.',
       'o.o.o.....o.oo..',
       'o...o..oooo.oo..',
       'o...o.o...o.o.o.',
       'o...o..oooo.o..o'].forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]==='o')pickup('coin',165+15*i,63+j*18);
      });
      shelf(423,137,72); shelf(551,147,95,21); shelf(626,95,82);
      shelf(770,103,75); gate(806,103);
      lane(977,124,'crack','wings','coin'); shelf(1084,91,74);
      shelf(1217,132,72); shelf(1333,93,78); shelf(1443,68,76);
      shelf(1357,157,93,18); shelf(1510,129,84,20);
      lane(1699,91,'coin','fire','crack'); shelf(1800,121,74);
      shelf(1934,82,76); shelf(2050,113,68); shelf(2160,79,82);
      shelf(2289,132,80);
      coins(436,115,3); coins(486,123,5,21); coins(571,126,4);
      star(668,72); coins(867,124,6,19); coins(987,103,3);
      coins(1098,70,3); coins(1232,110,3); coins(1347,72,3);
      coins(1376,135,4); star(1481,45); coins(1526,107,4);
      coins(1598,99,4,14); coins(1709,70,3); coins(1817,100,3);
      coins(1948,61,3); coins(2062,91,3); star(2201,56); coins(2304,111,3);
      guard(421,462); guard(530,602,65,'fly'); guard(749,852,149);
      guard(973,1087); guard(1223,1268); guard(1577,1660,56,'bat');
      guard(1685,1786,151); guard(1902,1995,127); guard(2011,2112,53,'fly');
      guard(2134,2227,150); guard(2343,2381);
    }else if(index===41){
      // Follow the rose lanterns home. A last heart points the way to the palace steps.
      ground(-64,345); ground(411,546,151); ground(610,758,126);
      ground(986,1317); ground(1383,1522,154); ground(1592,1764);
      ground(1830,2002,147); ground(2068,goal+108);
      lane(157,124,'coin','shield','crack','coin'); shelf(287,87,73);
      shelf(413,105,78); shelf(524,75,78);
      lane(655,66,'crack','coin','fire'); shelf(820,143,96,21);
      shelf(949,106,71); shelf(1071,133,77); gate(1109,133);
      spring(1267); shelf(1345,72,83); shelf(1471,109,76);
      lane(1620,124,'heart','crack','wings','coin');
      shelf(1730,92,72); shelf(1852,113,80);
      shelf(1997,135,74); shelf(2272,140,80);
      coins(167,103,4); coins(301,65,3); coins(339,124,5,19,15);
      coins(427,83,3); star(563,52); coins(665,45,3);
      coins(750,103,5,17); coins(837,121,4); coins(961,85,3);
      coins(1164,160,4,12); coins(1287,113,4,22); star(1387,49);
      coins(1485,88,3); coins(1554,131,5,19,14);
      coins(1630,103,4); coins(1742,71,3);
      star(1892,72);
      pickup('coin',1892,50);
      for(const d of [-1,1]){
        pickup('coin',1892+18*d,38); pickup('coin',1892+36*d,38);
        pickup('coin',1892+51*d,49); pickup('coin',1892+51*d,67);
        pickup('coin',1892+36*d,80); pickup('coin',1892+18*d,91);
      }
      pickup('coin',1892,101); coins(2013,112,3); coins(2090,157,4,12);
      pickup('fire',2186,162); pickup('heart',2312,119);
      guard(223,316); guard(435,509,151); guard(643,722,126);
      guard(842,904,62,'bat'); guard(1013,1088); guard(1156,1219,184,'hopper');
      guard(1441,1503,154); guard(1566,1622,66,'fly'); guard(1646,1727);
      guard(1865,1950,147); guard(2094,2148);
    }
  }
};
if(typeof module!=='undefined')module.exports=SummitTrails;
