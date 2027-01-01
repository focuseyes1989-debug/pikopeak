// Jade Valley, Sun Coast and Frost Crown. Coordinates use the trail helpers
// from trails.js. Platforms use their left edge, portals use their center.
const MiddleTrails={
  stages:[
    // name, scenery, checkpoint, finish, guardian
    ['JADE FORK',   3,  886, 1872],
    ['MOSS STEPS',  0, 1020, 1936],
    ['TWIN RAFTS',  3,  986, 2010],
    ['VINE FORT',   4, 1708, 2036,'mantis'],
    ['SUN REEF',    1,  934, 1952],
    ['DUST BOWLS',  5, 1124, 2052],
    ['TIDE RUINS',  2, 1012, 2170],
    ['SOLAR SPIRE', 5, 1856, 2180,'crab'],
    ['SNOW BELLS',  6, 1032, 2050],
    ['NIGHT FJORD', 7, 1148, 2136],
    ['ICE ARCHES',  6, 1112, 2264],
    ['MOON CITADEL',2, 1990, 2318,'owl']
  ],
  build(index,{ground,shelf,lane,pickup,star,coins,guard,spring,gate,goal}){
    if(index===18){
      // A narrow line through the canopy keeps KoZay above two ground patrols.
      ground(-64,517); ground(579,760,156); ground(827,1096);
      ground(1164,1460); ground(1524,1664,152); ground(1726,goal+108);
      shelf(179,140,70); lane(278,99,'coin','magnet','crack','coin');
      shelf(420,77,86); shelf(558,114,64); shelf(674,77,74); gate(710,77);
      lane(943,124,'coin','shield','coin'); shelf(1070,88,86);
      shelf(1240,140,70); shelf(1364,100,74); shelf(1488,68,84);
      lane(1566,92,'crack','heart','coin');
      coins(195,119,3,5); coins(289,77,4,7); star(463,54);
      coins(495,126,4,15); coins(572,92,3); coins(752,122,5,18);
      coins(955,103,3); star(1112,65);
      coins(1149,148,5,15); coins(1257,120,3,8); coins(1383,80,3,5);
      star(1529,46); coins(1642,127,6,15); coins(1782,162,3);
      guard(210,281); guard(362,469); guard(622,727,156);
      guard(774,890,58,'fly'); guard(976,1045); guard(1232,1330);
      guard(1537,1622,152); guard(1740,1787,184,'hopper');
    }else if(index===19){
      // Climb a green staircase, then ride a skiff into the sheltered basin.
      ground(-64,328); ground(389,512,156); ground(577,720,130);
      ground(948,1228); ground(1294,1414,155); ground(1478,1612,125);
      ground(1682,goal+108);
      lane(186,124,'coin','wings','crack'); shelf(391,102,78);
      lane(615,70,'coin','coin','shield'); shelf(785,153,94,18);
      shelf(921,110,72); gate(958,110);
      spring(1130); shelf(1198,77,92); shelf(1304,112,66);
      shelf(1512,77,80); shelf(1660,120,72);
      lane(1762,124,'heart','coin','crack');
      coins(195,102,3); coins(306,127,5,21); star(429,79);
      coins(494,100,6,15); coins(627,49,3); coins(713,104,5,15);
      coins(803,133,4); coins(1058,162,3); coins(1148,110,3,21);
      star(1243,54); coins(1317,90,3); coins(1392,95,6,14);
      star(1551,54); coins(1676,99,3); coins(1773,103,3);
      guard(257,304,184,'hopper'); guard(405,492,156); guard(605,679,130);
      guard(785,864,72,'bat'); guard(967,1006); guard(1321,1395,155);
      guard(1502,1576,125); guard(1752,1856);
    }else if(index===20){
      // Moving platforms form paired landings on both sides of a small dock.
      ground(-64,386); ground(736,1078); ground(1312,1456,155);
      ground(1688,goal+108);
      lane(182,124,'coin','shield','coin','crack'); shelf(323,89,78);
      shelf(445,158,88,17); shelf(598,124,88,18);
      shelf(747,91,72); gate(782,91);
      lane(829,124,'crack','coin','fire');
      shelf(1148,144,90,20); shelf(1287,99,80);
      shelf(1530,124,88,18); shelf(1656,83,80);
      lane(1790,124,'crack','magnet','coin','coin');
      coins(195,102,3); star(362,66); coins(400,121,4,10);
      coins(460,138,4); coins(530,99,5,13); coins(616,104,3);
      coins(690,91,3,12); coins(843,102,3); pickup('heart',1035,161);
      coins(1066,114,5,18); coins(1167,123,4); star(1326,76);
      coins(1440,102,6,16); coins(1549,102,3); star(1696,60);
      coins(1801,102,4); coins(1894,159,4,8);
      guard(266,321); guard(484,550,66,'fly'); guard(786,897);
      guard(1055,1122,65,'bat'); guard(1378,1426,155,'hopper');
      guard(1475,1580,73,'fly'); guard(1762,1864);
      guard(1898,1950,184,'hopper');
    }else if(index===21){
      // Three lookout towers separated by a low shortcut and a broken wall.
      ground(-64,366); ground(436,588,147); ground(654,961);
      ground(1030,1154,153); ground(1220,1356,121);
      ground(1425,1540,150); ground(1608,goal+108);
      shelf(150,142,66); shelf(257,101,80); shelf(415,82,88);
      lane(722,124,'magnet','crack','crack','coin');
      shelf(846,86,78); gate(885,86);
      lane(1052,93,'coin','shield','coin');
      shelf(1254,78,72); shelf(1410,112,74); shelf(1510,69,74);
      shelf(1754,141,72);
      coins(166,122,3); coins(272,78,3); star(459,59);
      coins(348,124,6,16); coins(563,118,6,15); coins(731,102,4);
      coins(947,123,6,19); star(1082,70); coins(1144,92,5,15);
      coins(1274,56,3); coins(1426,91,3); star(1548,47);
      pickup('fire',1660,162); pickup('heart',1790,118);
      guard(271,331,184,'hopper'); guard(471,555,147);
      guard(689,791); guard(852,932); guard(957,1031,52,'fly');
      guard(1058,1124,153); guard(1235,1326,121); guard(1452,1521,150);
    }else if(index===22){
      // Low reefs shelter a spring and a shallow cove behind the first arch.
      ground(-64,408); ground(476,592,162); ground(657,758,146);
      ground(820,1156); ground(1226,1348,163); ground(1412,1530,143);
      ground(1596,1756,165); ground(1828,goal+108);
      spring(240); shelf(311,78,90); shelf(489,110,84); gate(531,110);
      lane(669,86,'coin','magnet','coin','crack');
      shelf(795,121,84); shelf(985,141,68); shelf(1093,101,80);
      shelf(1235,117,72); lane(1440,83,'crack','coin','heart');
      shelf(1610,110,86);
      coins(145,161,4); coins(259,117,3,19); star(356,54);
      coins(392,132,6,19); coins(586,112,4,17); coins(680,65,4);
      coins(810,100,4); pickup('shield',898,160); coins(1003,120,3);
      star(1134,78); coins(1157,146,4,16); coins(1252,96,3);
      coins(1330,107,5,17); coins(1453,60,3); star(1653,87);
      coins(1732,134,6,23); coins(1844,154,3,10);
      guard(312,370,184,'hopper'); guard(500,563,162); guard(688,738,146);
      guard(828,876); guard(1025,1110); guard(1186,1236,56,'bat');
      guard(1246,1324,163); guard(1655,1726,165);
    }else if(index===23){
      // Two broad sunken bowls. The low road supplies powers for the next climb.
      ground(-64,332); ground(397,523,143); ground(590,924);
      ground(995,1262); ground(1324,1450,141); ground(1518,1848);
      ground(1920,goal+108);
      lane(170,124,'coin','fire','crack','coin'); shelf(268,82,76);
      shelf(421,96,78); shelf(552,126,66);
      lane(673,124,'crack','coin','shield','crack','coin');
      shelf(689,76,72); gate(726,76);
      shelf(846,98,78); shelf(974,135,84);
      shelf(1170,142,72); shelf(1278,101,78); shelf(1386,66,78);
      lane(1546,124,'coin','crack','coin','heart');
      shelf(1686,90,78); shelf(1790,134,78);
      coins(179,102,4); coins(282,60,3); star(458,73);
      coins(339,115,4,20); coins(565,105,3); coins(703,164,3);
      coins(858,77,3); coins(989,113,4); coins(1188,122,3);
      coins(1291,79,3); star(1424,45); coins(1450,116,4,20);
      coins(1558,102,4); star(1724,67); coins(1806,111,3); coins(1920,149,4,14);
      guard(221,308); guard(423,491,143); guard(612,652);
      guard(802,894,184,'hopper'); guard(966,1070,73,'fly');
      guard(1169,1233); guard(1340,1419,141); guard(1638,1738,184,'hopper');
    }else if(index===24){
      // A submerged ruin with two levels of stepping stones and a long inlet.
      ground(-64,308); ground(543,778,156); ground(846,1134);
      ground(1474,1652,150); ground(1720,1842,124);
      ground(1914,goal+108);
      shelf(160,141,71); shelf(258,98,80);
      shelf(380,137,94,22); shelf(511,94,79);
      lane(638,96,'coin','magnet','crack','coin'); shelf(788,120,72);
      lane(858,65,'coin','crack','coin');
      shelf(1052,132,70); gate(1088,132);
      shelf(1200,153,84,18); shelf(1353,122,85,15);
      shelf(1494,98,80); shelf(1633,62,76); shelf(1786,80,64);
      lane(1962,124,'coin','thunder','coin');
      coins(176,119,3); coins(277,76,3); coins(397,115,4,5);
      star(550,71); coins(651,75,4); coins(810,99,3);
      star(891,44); pickup('shield',975,161);
      coins(1133,125,5,19); coins(1215,132,4); coins(1288,93,4,14);
      coins(1377,102,3); coins(1509,76,3); star(1670,41);
      coins(1797,59,3); coins(1840,112,5,11); coins(1973,103,3);
      guard(180,276); guard(344,446,65,'fly'); guard(623,722,156);
      guard(872,950,184,'hopper'); guard(1182,1264,72,'bat');
      guard(1355,1440,62,'fly'); guard(1514,1609,150);
      guard(1740,1810,124); guard(1961,2068);
    }else if(index===25){
      // Sandstone rises to twin spires divided by a spring-lined valley.
      ground(-64,394); ground(461,598,157); ground(664,796,126);
      ground(866,1192); ground(1262,1398,151); ground(1469,1586,126);
      ground(1654,1754,154); ground(1824,goal+108);
      lane(177,124,'crack','shield','coin'); shelf(294,89,76);
      shelf(459,110,82); shelf(684,82,88); gate(728,82);
      shelf(831,122,70); spring(1024); shelf(1104,76,82);
      lane(1313,91,'coin','heart','crack');
      shelf(1482,75,78); shelf(1654,102,76);
      shelf(1910,141,78);
      coins(188,102,3); star(332,66); coins(375,127,5,21);
      coins(477,88,3); coins(582,98,6,17); coins(847,101,3);
      coins(937,162,3); coins(1048,117,3,20); star(1146,53);
      coins(1178,121,6,19); coins(1326,70,3); star(1522,51);
      coins(1593,105,3,12); coins(1670,81,3); coins(1740,129,5,12);
      pickup('fire',1839,161); pickup('heart',1950,118);
      guard(231,335); guard(468,569,157); guard(684,758,126);
      guard(888,975); guard(1111,1168,184,'hopper'); guard(1312,1373,151);
      guard(1482,1556,126); guard(1668,1732,154);
    }else if(index===26){
      // The bells mark a series of high jump targets above the snow banks.
      ground(-64,456); ground(524,712,150); ground(782,1145);
      ground(1218,1364,155); ground(1434,1756); ground(1828,goal+108);
      lane(154,124,'coin','wings','crack'); spring(353);
      shelf(427,77,88); shelf(593,104,76); shelf(706,69,74);
      gate(743,69); lane(856,124,'coin','heart','coin');
      shelf(970,86,84); shelf(1105,130,78);
      lane(1254,95,'crack','coin','magnet'); spring(1538);
      shelf(1624,80,80); shelf(1774,124,80);
      coins(165,102,3); coins(273,158,3); coins(371,112,3,20);
      star(470,54); coins(521,125,4,19); coins(610,82,3);
      coins(699,125,6,12); coins(865,101,3); star(1030,62);
      coins(1124,107,3); coins(1267,74,3); coins(1346,130,6,16);
      coins(1559,119,3,20); star(1664,57); coins(1789,102,4);
      pickup('heart',1920,161);
      guard(240,305,184,'hopper'); guard(558,678,150);
      guard(820,905); guard(1054,1118); guard(1245,1333,155);
      guard(1384,1484,83,'bat'); guard(1606,1710,184,'hopper'); guard(1876,1978);
    }else if(index===27){
      // A long night crossing. Some rocky islets are just big enough for a landing.
      ground(-64,348); ground(583,670,156); ground(910,1218);
      ground(1288,1392,152); ground(1628,1718,126); ground(1948,goal+108);
      shelf(166,140,78); lane(266,98,'coin','shield','crack');
      shelf(414,145,100,14); shelf(540,97,82);
      shelf(742,123,92,20); shelf(894,85,84);
      lane(988,124,'coin','coin','fire','crack'); gate(938,184);
      shelf(1161,134,70); shelf(1304,99,72);
      shelf(1466,131,92,19); shelf(1610,79,76);
      shelf(1780,146,96,18); shelf(1921,99,70);
      coins(183,120,3); coins(276,77,3); coins(349,122,4,15);
      coins(437,124,4); star(581,74); coins(649,99,5,14);
      coins(764,101,3); coins(840,82,3,14); coins(908,63,4);
      coins(1004,103,3); coins(1179,112,3); star(1340,75);
      coins(1387,102,5,14); coins(1482,110,4); star(1648,56);
      coins(1705,96,5,14); coins(1797,126,4); coins(1935,78,3);
      pickup('heart',2034,161);
      guard(195,307); guard(376,461,74,'fly'); guard(701,786,61,'bat');
      guard(1001,1097); guard(1178,1254,72,'fly'); guard(1312,1376,152);
      guard(1433,1534,63,'bat'); guard(1792,1848,83,'fly'); guard(1990,2056);
    }else if(index===28){
      // Walk the crowns of three ice arches or collect the gifts inside them.
      ground(-64,652); ground(726,892,147); ground(962,1346);
      ground(1415,1524,149); ground(1598,2018); ground(2092,goal+108);
      shelf(153,140,72); shelf(258,102,68);
      lane(357,124,'coin','crack','shield','coin','crack'); shelf(362,69,84);
      shelf(491,106,74); shelf(620,138,70); shelf(774,96,78);
      shelf(941,137,78); lane(1023,85,'coin','crack','coin');
      shelf(1134,65,84); shelf(1268,106,76);
      lane(1170,124,'crack','thunder','coin'); gate(1306,106);
      shelf(1439,100,72); shelf(1569,135,76); shelf(1689,91,70);
      shelf(1812,61,84); lane(1786,124,'coin','crack','magnet','coin','crack');
      shelf(1925,102,74); shelf(2064,138,58);
      coins(169,119,3); coins(273,81,3); star(404,46);
      coins(508,83,3); coins(636,117,3); coins(795,74,3);
      coins(953,115,3); coins(1033,63,3); star(1176,43);
      coins(1312,158,3); coins(1454,79,3); coins(1588,114,3);
      coins(1704,70,3); star(1854,40); coins(1942,81,3);
      coins(2082,117,3); pickup('heart',2184,161);
      guard(257,345); guard(506,614); guard(754,851,147);
      guard(884,934,62,'bat'); guard(979,1082);
      guard(1166,1266); guard(1427,1500,149);
      guard(1623,1745); guard(1929,1994); guard(2133,2194,184,'hopper');
    }else if(index===29){
      // A high citadel with four broken approaches and a sheltered final court.
      ground(-64,356); ground(423,558,150); ground(626,746,126);
      ground(976,1256); ground(1327,1459,152); ground(1530,1686,121);
      ground(1758,1872,151); ground(1940,goal+108);
      lane(188,124,'coin','shield','coin'); shelf(303,83,74);
      shelf(444,102,78); lane(651,66,'crack','coin','coin');
      shelf(812,142,96,19); shelf(947,97,78); gate(986,97);
      spring(1148); shelf(1226,72,88);
      lane(1358,92,'coin','heart','crack','coin');
      shelf(1575,78,78); shelf(1738,106,80);
      shelf(2048,140,74);
      coins(199,103,3); coins(318,61,3); star(483,79);
      coins(541,97,6,17); coins(662,45,3); coins(729,101,5,19);
      coins(836,121,3); coins(1040,159,4,7); coins(1171,114,3,17);
      star(1270,49); coins(1372,70,4); coins(1458,88,5,18);
      star(1613,56); coins(1759,85,3); coins(1854,125,6,19);
      pickup('fire',1969,160); pickup('heart',2085,118);
      guard(258,329,184,'hopper'); guard(449,529,150); guard(654,724,126);
      guard(772,863,61,'bat'); guard(982,1076); guard(1191,1240);
      guard(1358,1421,152); guard(1550,1641,121); guard(1782,1845,151);
    }else throw new RangeError('Unknown middle trail');
  }
};
if(typeof module!=='undefined')module.exports=MiddleTrails;

