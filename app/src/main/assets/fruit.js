// The marked cells hold fruit only after a head bump. Every other cell is an
// ordinary breakable brick. Equipment changes the contents, never the layout.
const FruitRoute=(()=>{
  'use strict';
  // Each hand-placed row is [first brick centre, top, contents] in map units.
  // * adapts to KoZay's form, . is empty, g and f are optional shop bonuses.
  // Keep rewards on safe stretches between patrols, away from either spawn.
  const rows=[
    // Peaks
    [[803,122,'g.'],[1056,78,'.*.'],[1266,122,'.*.'],[1487,80,'...'],[1729,74,'..f'],[2059,80,'*.']],  // MISTY HILLS
    [[709,118,'..'],[831,122,'*g'],[1133,76,'..*'],[1326,122,'...'],[1863,118,'.f*'],[2397,114,'.*.']],  // AMBER RIDGE
    [[719,122,'...'],[1123,122,'.g*'],[1405,122,'*..'],[1621,91,'..'],[1925,122,'*f'],[2551,59,'*.']],  // MOONLIT RUINS
    [[881,96,'..'],[998,53,'.g*'],[1309,74,'...'],[1665,98,'f*'],[2513,76,'..*']],  // BAMBOO FALLS
    [[663,93,'...'],[905,63,'g*'],[1185,52,'..'],[1401,78,'.*f'],[1911,122,'.*']],  // STONE WATCH
    [[774,91,'..'],[990,132,'g*'],[1166,109,'.*'],[1543,72,'...'],[1847,53,'f*'],[2629,102,'..*']],  // DUNE TEMPLE
    [[842,77,'...'],[1118,56,'.g*'],[1449,122,'..'],[1931,118,'*..'],[2579,51,'.*f'],[2775,122,'.*']],  // FROST LAKE
    [[754,57,'..'],[1053,50,'*g'],[1443,75,'...'],[1750,70,'.f*'],[2851,122,'..*']],  // STAR BRIDGE
    [[759,58,'..'],[942,54,'*..'],[1119,122,'*g.'],[1573,122,'..'],[2055,68,'*f'],[2997,122,'.*']],  // EMBER FALLS
    [[721,60,'..'],[1046,72,'g*'],[1377,113,'...'],[1845,64,'f*.'],[2032,73,'*.'],[2519,79,'..*']],  // HEART PEAK
    // World 1
    [[953,76,'g*'],[1117,122,'.*f'],[1253,122,'..']],  // PETAL PATH
    [[695,47,'g*'],[1089,122,'*f'],[1393,93,'...']],  // MOON HOLLOWS
    [[755,87,'..'],[887,69,'g*'],[1139,122,'.*f'],[1713,59,'.*']],  // REED RIVER
    [[819,49,'*g'],[1038,122,'...'],[1265,49,'.f*'],[1435,114,'.*.']],  // BRASS KEEP
    // World 2
    [[723,57,'.*'],[1007,122,'..'],[1569,49,'*g'],[1647,122,'f*']],  // DUNE STEPS
    [[877,59,'*g.'],[1163,132,'*f.'],[1297,118,'..'],[1629,89,'..*']],  // AURORA RUN
    [[1011,122,'g*'],[1179,126,'..'],[1757,63,'.*f']],  // SKY WEAVE
    [[701,66,'..'],[979,52,'.*g'],[1351,51,'*f'],[1877,122,'*.']],  // EMBER GATE
    // World 3
    [[1042,122,'.g*'],[1203,109,'..'],[1369,122,'.f*'],[1791,122,'.*']],  // JADE FORK
    [[1077,118,'g*'],[1193,126,'..'],[1315,50,'.*f']],  // MOSS STEPS
    [[1043,126,'g*'],[1379,93,'..'],[1711,122,'f*']],  // TWIN RAFTS
    [[813,122,'*g.'],[1125,101,'..'],[1419,50,'.f*'],[1631,122,'.*']],  // VINE FORT
    // World 4
    [[832,59,'g*'],[1089,122,'..'],[1256,55,'f*.']],  // SUN REEF
    [[869,49,'*.g'],[1183,80,'...'],[1315,49,'f*']],  // DUST BOWLS
    [[807,58,'g*.'],[1587,88,'..*'],[1931,122,'..'],[2071,122,'.f*']],  // TIDE RUINS
    [[856,60,'*g'],[1065,128,'*f.'],[1281,89,'..'],[1667,50,'.*.']],  // SOLAR SPIRE
    // World 5
    [[935,122,'*.g'],[1134,68,'f*'],[1325,99,'..']],  // SNOW BELLS
    [[1079,122,'..'],[1317,47,'.*g'],[1934,50,'.f*'],[2057,122,'.*']],  // NIGHT FJORD
    [[960,75,'*g'],[1241,122,'..'],[1582,73,'.*f']],  // ICE ARCHES
    [[1081,122,'.*g'],[1199,122,'...'],[1759,50,'f*']],  // MOON CITADEL
    // World 6
    [[955,122,'*g'],[1095,126,'..'],[1458,49,'*f.'],[1791,109,'.*']],  // KITE PARADE
    [[909,122,'*g'],[1417,67,'.f*'],[1537,122,'...']],  // NIGHT MARKET
    [[971,122,'..'],[1105,76,'.g*'],[1233,47,'f*']],  // COMET TRAIL
    [[875,122,'..'],[1001,122,'.g*'],[1748,49,'.*f'],[1864,80,'.*.']],  // SKY KEEP
    // World 7
    [[1016,68,'*g'],[1291,122,'*f.'],[1409,96,'..']],  // SUN ALTAR
    [[936,122,'.*g'],[1098,132,'...'],[1389,122,'*f']],  // CINDER RAIL
    [[1044,72,'.*g'],[1287,122,'..'],[1675,122,'*.'],[1965,52,'.f*']],  // ASHEN ARCHES
    [[749,52,'...'],[886,77,'g*'],[1234,47,'f*.'],[1757,93,'*..']],  // MAGMA CROWN
    // World 8
    [[1046,74,'.*g'],[1226,126,'*f'],[1474,89,'..']],  // SILK ROAD
    [[1057,122,'.g*'],[1311,114,'..'],[1584,50,'.*f'],[2093,52,'*..']],  // ROSE GARDEN
    [[731,87,'*.'],[1095,122,'..'],[1238,70,'g*'],[1821,59,'*f.']],  // WISH PARADE
    [[958,50,'.*g'],[1177,122,'...'],[1508,51,'*f'],[1943,89,'..*']],  // ROSE PALACE
  ];
  function place(level,options={}){
    if(level.vault)return level;
    const blocks=level.blocks||(level.blocks=[]);
    level.items=level.items.filter(p=>!['heart','grow','fire'].includes(p.kind));
    // Preserve the original solid lanes. Retire exposed health and weapon
    // tiles in those lanes without leaving gaps or guaranteed early fruit.
    for(const b of blocks){
      if(b.kind==='heart'||b.kind==='fire'){
        b.kind='crack';
        b.solid=true;
      }
    }
    const prizes={'*':'auto',g:options.heart?'grow':null,f:options.starter==='fire'?'fire':null};
    for(const [cx,y,cells] of rows[level.index]){
      for(let i=0;i<cells.length;i++){
        const prize=prizes[cells[i]];
        const tile={kind:prize?'secret':'crack',x:cx+i*20-10,y,
          solid:false,used:false,broken:false,bump:0};
        if(prize)tile.prize=prize;
        blocks.push(tile);
      }
    }
    return level;
  }
  return {place};
})();
if(typeof module!=='undefined')module.exports=FruitRoute;

