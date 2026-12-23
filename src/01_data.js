/* =====================================================================
   1. DATA - the whole ruleset. New content goes here, not in the engine.
   Techs and ages change numbers by pushing {tags,stat,mul,add} into
   player.mods; every number the engine uses is read through stat().
   ===================================================================== */
const TILE=16, TPS=30, NEUTRAL=2;
const RESOURCES={food:{name:'Food',start:250},wood:{name:'Wood',start:250},gold:{name:'Gold',start:100},iron:{name:'Iron',start:0},oil:{name:'Oil',start:0},uranium:{name:'Uranium',start:0}};
const AGES=[{name:'Dawn Age'},{name:'Industrial Age'},{name:'Electric Age'}];
const RULES={popMax:80,monumentAt:720,hold:120,end:900,monumentReach:5*TILE};
/* one emergency call per match: 400 gold is as much gold as reaching the Electric Age */
const MILITIA={cost:{gold:400},count:10,perAge:.45};
const PRICES={food:1,wood:1,iron:1.7,oil:2.2,uranium:4};   /* gold per unit, before the market moves */
const TRADE={lot:50,buy:1.25,sell:.7,up:1.09,down:.92,drift:.006};
const NODES={
  tree:{name:'Trees',res:'wood',amount:110,mini:'#1f5a37'},
  berry:{name:'Berry Bush',res:'food',amount:260,mini:'#e0496b'},
  gold:{name:'Gold Mine',res:'gold',amount:450,mini:'#ffd75e'},
  iron:{name:'Iron Ore',res:'iron',amount:650,mini:'#b5673f'},
  oil:{name:'Oil Seep',res:'oil',amount:450,mini:'#1c1622'},
  uranium:{name:'Uranium Deposit',res:'uranium',amount:150,mini:'#7dff5a'}};
const UNITS={
  villager:{name:'Villager',tags:['villager'],desc:'Gathers, builds and repairs.',cost:{food:50},time:9,hp:35,atk:2,cd:1.2,speed:44,sight:6,pop:1,rad:5,
    gather:{food:1,wood:1,gold:.85,iron:.85,oil:.8,uranium:.5},carry:12,buildRate:1,builds:['house','farm','depot','barracks','market','tower','wall','gate','bridge','factory','hydro','oilplant','reactor','reactorfast','sentrygun','aicannon']},
  swordsman:{name:'Swordsman',tags:['military','infantry'],desc:'Cheap early fighter.',cost:{food:50,gold:20},time:10,hp:75,atk:8,armor:1,cd:1.1,speed:44,sight:7,pop:1,rad:5,bonus:{building:3}},
  archer:{name:'Archer',tags:['military','infantry','ranged'],desc:'Cheap and fragile, hits from range. Keep swordsmen in front.',cost:{wood:35,gold:20},time:10,hp:48,atk:9,cd:1.4,range:5,speed:46,sight:8,pop:1,rad:5,shot:'arrow',bonus:{building:-3}},
  militiaman:{name:'Militia',tags:['military','infantry'],desc:'Emergency fighter hired by the Town Center. Stronger in later ages, poor against buildings.',cost:{},time:1,hp:85,atk:10,armor:1,cd:1,speed:52,sight:8,pop:1,rad:5,bonus:{building:-6}},
  rifleman:{name:'Rifleman',tags:['military','infantry','ranged'],desc:'Solid all-round soldier. Weak against armor.',cost:{food:50,iron:25},time:10,hp:72,atk:14,cd:1.5,range:6,speed:45,sight:8,pop:1,rad:5,age:1,shot:'bullet',bonus:{building:-5}},
  guardian:{name:'Guardian',tags:['military','infantry','heavy'],desc:'Enormous health. Nearby allies take 10% less damage. Slow, and cannons tear through them.',cost:{food:80,iron:45},time:14,hp:260,atk:9,armor:3,cd:1.3,speed:33,sight:7,pop:2,rad:6,age:1,requires:['guardians']},
  raider:{name:'Raider',tags:['military'],desc:'Very fast. Hunts cannons, archers, missile trucks and villagers. Loses to Guardians.',cost:{food:70,gold:40},time:11,hp:100,atk:13,armor:1,cd:.95,speed:86,sight:8,pop:1,rad:7,age:1,requires:['raiders'],bonus:{ranged:8,villager:8,building:-4}},
  cannon:{name:'Cannon',tags:['military','ranged','siege'],desc:'Long range and splash. Breaks Guardians, vehicles and buildings. Helpless up close, so Raiders destroy it.',cost:{iron:90,gold:65},time:16,hp:75,atk:38,cd:3.6,range:9,min:2.5,splash:1.3,speed:30,sight:8,pop:2,rad:8,age:1,requires:['longrange'],shot:'shell',bonus:{building:45,heavy:40,vehicle:30}},
  agent:{name:'Covert Agent',tags:['military','infantry'],desc:'Invisible. Send one to a building to plant a charge, or to a reactor to make it leak. The first strike from hiding does triple damage. Nothing can see or attack an agent until it strikes. That exposes it, and only it, for 8 seconds.',cost:{food:60,gold:60},time:13,hp:60,atk:12,cd:1.1,speed:54,sight:8,pop:1,rad:5,age:1,requires:['covert'],bonus:{siege:20},covert:{charge:190,rest:12,reveal:8}},
  armoredcar:{name:'Armored Car',tags:['military','vehicle','ranged'],desc:'Fast mechanized gunner. Good for raids and holding bridges.',cost:{iron:80,oil:35},time:14,hp:155,atk:9,armor:2,cd:.6,range:4,speed:72,sight:8,pop:2,rad:9,age:1,shot:'bullet',bonus:{building:-3}},
  tank:{name:'Tank',tags:['military','vehicle'],desc:'Crushes foot soldiers and raiders. Cannons and missiles beat it. Needs a running power plant.',cost:{iron:145,oil:70},time:20,hp:365,atk:32,armor:4,cd:2,range:5,splash:.7,speed:48,sight:8,pop:3,rad:11,age:2,power:true,shot:'shell',bonus:{building:20}},
  missile:{name:'Missile Truck',tags:['military','vehicle','ranged','siege'],desc:'Guided strikes from 14 tiles away with a huge blast. Best against vehicles. Cannot hit anything close. Needs power.',cost:{iron:90,oil:40,gold:80},time:24,hp:100,atk:85,cd:7,range:14,min:4,splash:2,speed:38,sight:8,pop:3,rad:10,age:2,power:true,shot:'missile',smart:true,bonus:{building:30,vehicle:30}}};
const BUILDINGS={
  towncenter:{name:'Town Center',tags:['building'],desc:'Trains villagers, stores resources, researches ages.',w:5,h:5,cost:{wood:500},time:80,hp:2600,armor:2,popCap:10,trains:['villager'],dropoff:Object.keys(RESOURCES),atk:8,range:7,cd:1.2,sight:15,vital:true,shot:'arrow'},
  house:{name:'House',tags:['building'],desc:'Population limit +8.',w:3,h:3,cost:{wood:60},time:12,hp:420,popCap:8},
  farm:{name:'Farm',tags:['building'],desc:'Endless food. Up to 3 villagers can work each one.',w:3,h:3,cost:{wood:50},time:8,hp:180,res:'food',amount:Infinity,workers:3},
  depot:{name:'Depot',tags:['building'],desc:'Drop-off point. Put it beside resources to save walking.',w:3,h:2,cost:{wood:60},time:9,hp:380,dropoff:Object.keys(RESOURCES)},
  barracks:{name:'Barracks',tags:['building'],desc:'Trains foot soldiers and your army path unit.',w:4,h:4,cost:{wood:130},time:20,hp:900,armor:1,trains:['swordsman','archer','rifleman','guardian','raider','cannon','agent']},
  market:{name:'Market',tags:['building'],desc:'Buy and sell resources. Prices move with every trade.',w:4,h:3,cost:{wood:100},time:14,hp:500,market:true},
  tower:{name:'Watchtower',tags:['building'],desc:'Shoots at nearby enemies, and sees far through the fog.',w:2,h:2,cost:{wood:80,gold:40},time:14,hp:650,armor:2,atk:9,range:8,cd:1.3,sight:13,shot:'arrow'},
  wall:{name:'Wall',tags:['building','wall'],desc:'Click and drag to draw a line of wall.',w:1,h:1,cost:{wood:6},time:2.5,hp:480,armor:4},
  gate:{name:'Gate',tags:['building','wall'],desc:'Only your troops can pass. Place it on one of your wall pieces.',w:1,h:1,cost:{wood:20},time:4,hp:480,armor:4},
  bridge:{name:'Bridge',tags:['building'],desc:'Spans a river. Anyone can cross, and soldiers who hold it alone capture it. Destroying it drowns whoever is on it.',w:3,h:3,cost:{wood:90},time:16,hp:700,armor:1},
  factory:{name:'Factory',tags:['building'],desc:'Builds mechanized troops and missiles.',w:5,h:4,cost:{wood:150,iron:100},time:24,hp:1200,armor:2,age:1,trains:['armoredcar','tank','missile']},
  hydro:{name:'Hydro Dam',tags:['building','plant'],desc:'Must touch a river. Production 40% faster. Safe and free to run. Plants do not add up: only your strongest one counts.',w:4,h:3,cost:{wood:150,iron:150},time:30,hp:800,armor:1,age:2,requires:['hydro'],plant:1.4,nearWater:true},
  oilplant:{name:'Oil Power Plant',tags:['building','plant'],desc:'Production 60% faster. Burns oil, and its smoke slows gathering nearby. Plants do not add up: only your strongest one counts.',w:4,h:3,cost:{iron:120,oil:40},time:16,hp:700,armor:1,age:2,requires:['gasoline'],plant:1.6,burns:{oil:.5},smog:9},
  reactor:{name:'Safe Reactor',tags:['building','plant'],desc:'Production doubled. Will not leak unless it is destroyed. Plants do not add up: only your strongest one counts.',w:5,h:4,cost:{gold:230,iron:200,uranium:80},time:42,hp:1100,armor:2,age:2,requires:['nuclear'],plant:2,nuclear:true},
  reactorfast:{name:'Rushed Reactor',tags:['building','plant'],desc:'Production doubled, cheap and fast. Starts leaking after 2 minutes, and the leak keeps growing.',w:5,h:4,cost:{gold:100,iron:100,uranium:50},time:16,hp:700,age:2,requires:['nuclear'],plant:2,nuclear:true,leakAfter:120},
  sentrygun:{name:'AI Machine Gun',short:'AI Gun',tags:['building'],desc:'Aims itself and never stops firing. Shreds foot soldiers, weak against armor. Goes silent without power.',w:2,h:2,cost:{iron:180,gold:140},time:20,hp:420,armor:1,age:2,requires:['aigun'],atk:9,range:8,cd:.2,sight:10,shot:'bullet',needsPower:true,muzzle:20,bonus:{vehicle:-3}},
  aicannon:{name:'AI Cannon',tags:['building'],desc:'Tracks its target, so shells never miss. Beats a lone tank, but two will destroy it. Slow to reload, helpless up close. Goes silent without power.',w:2,h:2,cost:{iron:240,gold:180},time:24,hp:440,armor:1,age:2,requires:['aicannon'],atk:50,range:11,min:2,cd:2.6,splash:1.3,sight:12,shot:'shell',smart:true,needsPower:true,muzzle:22,bonus:{vehicle:30}},
  aqueduct:{name:'Roman Aqueduct',tags:['building','wall'],desc:'Ancient stone. Can be breached.',w:3,h:2,cost:{},time:1,hp:1400,armor:3},
  citywall:{name:'Walls of Troy',tags:['building','wall'],desc:'The famous walls. Can be breached.',w:2,h:2,cost:{},time:1,hp:1500,armor:4},
  greatwall:{name:'The Great Wall',tags:['building','wall'],desc:'Ancient stone. Can be breached.',w:3,h:2,cost:{},time:1,hp:2200,armor:4}};
const LANDMARKS={
  pyramid:{name:'The Great Pyramid',w:10,h:6},pyramid2:{name:'Pyramid',w:6,h:4},sphinx:{name:'The Great Sphinx',w:6,h:2},
  eiffel:{name:'The Eiffel Tower',w:8,h:6},arc:{name:'Arc de Triomphe',w:6,h:3},
  fort:{name:'The Great Gate',w:8,h:4},
  colosseum:{name:'The Colosseum',w:10,h:6},temple:{name:'Temple',w:4,h:3},liberty:{name:'The Statue of Liberty',w:6,h:4},brownstone:{name:'New York City',w:4,h:3},
  horse:{name:'The Trojan Horse',w:6,h:4},ship:{name:'Greek Ship',w:6,h:2},crag:{name:'Mountain',w:3,h:2}};
const LEAK={grow:.11,max:26,unit:1.8,building:4,node:2.5,contain:{gold:150,iron:100}};
/* The tech tree. Techs sharing a group are either/or: picking one locks the rest. */
const TECHS={
  growth:{name:'Growth',group:'econ',col:0,cost:{},time:0,pro:'Gather 4% faster, train villagers 10% faster',con:'Town Center arrows do half damage',icon:'food',mods:[{tags:['villager'],stat:'gather',mul:1.04},{tags:['villager'],stat:'time',mul:.9}],fx:{tcWeak:1}},
  militia:{name:'Armed Villagers',group:'econ',col:0,cost:{},time:0,pro:'Villagers have double health and fight back hard. Build 25% faster',con:'No gathering bonus',icon:'swordsman',mods:[{tags:['villager'],stat:'atk',add:8},{tags:['villager'],stat:'hp',add:35},{tags:['villager'],stat:'buildRate',mul:1.25}]},
  tools:{name:'Sharp Tools',group:'up0',col:0,cost:{wood:120,gold:60},time:20,pro:'Gather 20% faster',con:'Locks out Masonry',icon:'wood',mods:[{tags:['villager'],stat:'gather',mul:1.2}]},
  masonry:{name:'Masonry',group:'up0',col:0,cost:{wood:120,gold:60},time:20,pro:'Buildings +40% health, build 40% faster',con:'Locks out Sharp Tools',icon:'tower',mods:[{tags:['building'],stat:'hp',mul:1.4},{tags:['villager'],stat:'buildRate',mul:1.4}]},
  guardians:{name:'Guardians',group:'army',col:1,advance:1,cost:{food:350,gold:150},time:30,pro:'Unlocks Guardians, the toughest troops in the game',con:'Slow. Loses to long range',icon:'guardian',mods:[]},
  raiders:{name:'Raiders',group:'army',col:1,advance:1,cost:{food:350,gold:150},time:30,pro:'Unlocks Raiders. Vehicles +20% speed',con:'Fragile. Loses to Guardians',icon:'raider',mods:[{tags:['vehicle'],stat:'speed',mul:1.2}]},
  longrange:{name:'Long Range',group:'army',col:1,advance:1,cost:{food:350,gold:150},time:30,pro:'Unlocks Cannons. All ranged troops +1 range, missiles +3 more',con:'Helpless up close. Loses to Raiders',icon:'cannon',mods:[{tags:['ranged'],stat:'range',add:1}],fx:{missile:3}},
  covert:{name:'Covert',group:'army',col:1,advance:1,cost:{food:350,gold:150},time:30,pro:'Unlocks invisible Agents. Foot soldiers +25% attack, all troops see further',con:'Fragile. Each attack exposes that agent for 8 seconds',icon:'agent',mods:[{tags:['military'],stat:'sight',add:2},{tags:['infantry'],stat:'atk',mul:1.25}]},
  steelarms:{name:'Steel Weapons',group:'up1',col:1,age:1,cost:{iron:150,gold:100},time:25,pro:'All troops +27% attack',con:'Locks out Steel Armor',icon:'iron',mods:[{tags:['military'],stat:'atk',mul:1.27}]},
  steelplate:{name:'Steel Armor',group:'up1',col:1,age:1,cost:{iron:150,gold:100},time:25,pro:'All troops +20% health',con:'Locks out Steel Weapons',icon:'guardian',mods:[{tags:['military'],stat:'hp',mul:1.2}]},
  hydro:{name:'Hydro',group:'power',col:2,advance:2,cost:{food:450,gold:250,iron:150},time:40,pro:'Safe, free power: production +40%',con:'Weakest power. Must sit on a river, so it is exposed',icon:'hydro',mods:[]},
  gasoline:{name:'Gasoline',group:'power',col:2,advance:2,cost:{food:450,gold:250,iron:150},time:32,pro:'Quick, cheap power: production +60%',con:'Burns oil nonstop. Smoke slows gathering nearby',icon:'oilplant',mods:[]},
  nuclear:{name:'Nuclear',group:'power',col:2,advance:2,cost:{food:450,gold:250,iron:150},time:40,pro:'Strongest power: production doubled. Build it safe or rush it',con:'Needs uranium. A rushed reactor leaks',icon:'reactor',mods:[]},
  automation:{name:'Automation',group:'up2',col:2,age:2,cost:{gold:200,iron:150},time:25,pro:'Gather 30% faster',con:'Locks out Guidance',icon:'factory',mods:[{tags:['villager'],stat:'gather',mul:1.3}]},
  guidance:{name:'Guidance',group:'up2',col:2,age:2,cost:{gold:200,iron:150},time:25,pro:'Ranged and siege troops +20% attack, +1 range',con:'Locks out Automation',icon:'missile',mods:[{tags:['ranged'],stat:'atk',mul:1.2},{tags:['ranged'],stat:'range',add:1}]},
  aigun:{name:'AI Machine Gun',group:'def',col:2,age:2,cost:{gold:120,iron:120},time:22,pro:'Unlocks a turret that shreds infantry',con:'Weak against tanks. Needs power',icon:'sentrygun',mods:[]},
  aicannon:{name:'AI Cannon',group:'def',col:2,age:2,cost:{gold:120,iron:120},time:22,pro:'Unlocks a turret that hits tanks hard',con:'Slow, useless up close. Needs power',icon:'aicannon',mods:[]}};
const DEFS={...NODES,...LANDMARKS,...UNITS,...BUILDINGS};
const DIFFICULTY={
  easy:{name:'Easy',mods:[{tags:['villager'],stat:'gather',mul:.75}],maxVil:15,firstAttack:360,wave:4,grow:1,barracks:1,age1:270,age2:560},
  normal:{name:'Normal',mods:[],maxVil:22,firstAttack:270,wave:6,grow:2,barracks:2,age1:200,age2:430},
  hard:{name:'Hard',mods:[{tags:['villager'],stat:'gather',mul:1.3}],maxVil:28,firstAttack:210,wave:8,grow:3,barracks:3,age1:170,age2:370}};
const TEAMS=[{name:'Blue',c:'#3f7fd6',d:'#274f94',l:'#86b8ff'},{name:'Red',c:'#d4433c',d:'#8a2431',l:'#ff9584'},{name:'Neutral',c:'#a59a86',d:'#6d6455',l:'#d6ccb6'}];
/* Maps are point-symmetric so both sides are equal. ground, marks and mid are measured from the
   map center; home is measured from the Town Center. size is [wide, tall] in tiles. */
const sq=v=>v*v;
const MAPS={
  nile:{name:'The Nile',blurb:'The pyramids stand on an island in the flooded Nile. Nobody crosses until somebody builds a bridge.',sky:['#f0a860','#ffe2a8'],theme:'desert',size:[116,100],start:[12,47],
    monument:'pyramid',tree:'palm',
    ground:(dx,dy)=>{const s=dx-3.5*Math.sin(dy*.09),b=Math.abs(dy)<24?15.5*Math.sqrt(1-sq(dy/24)):0,a=Math.abs(s);return Math.abs(dy)>=21.8&&Math.abs(dy)<27?(a<11-Math.max(0,Math.abs(dy)-24)*2?1:0):a>=b&&a<b+(b>4?5.5:4.5)?1:0},
    marks:[['pyramid2',-6.5,-16.5],['sphinx',-11.5,6.5]],
    home:[['berry',5,-9,9,2],['gold',13,5,6,2],['iron',11,-7,5,2],['tree',-4,-13,22,3],['tree',2,14,26,3.4],['tree',15,-16,18,3]],
    mid:[['gold',-10,-6,5,1.7],['oil',-7,12,4,1.7],['uranium',-12,-1,3,1.5],['oil',-29,-30,4,1.7],['berry',-35,31,7,2],['iron',-25,28,4,1.8],['uranium',-43,-38,2,1.2],['gold',-42,-30,4,1.6]],forests:20},
  paris:{name:'Paris, 1889',blurb:'The Eiffel Tower is brand new, and the bridges of the Seine are already standing. Hold them, or blow them up.',sky:['#7fc4ea','#e8f4fa'],theme:'green',size:[116,100],start:[11,47],
    monument:'eiffel',tree:'oak',
    ground:(dx,dy)=>{const s=Math.abs(dx-2.5*Math.sin(dy*.1));if(Math.abs(s-22)<2.7)return 1;const r=Math.hypot(dx,dy);return r<10.5||Math.abs(dx)<2.6&&Math.abs(dy)<32||Math.abs(dy)<2.1&&Math.abs(dx)<27?4:0},
    marks:[['arc',-2.5,-34.5]],bridges:[-26,0,26],
    home:[['berry',5,-9,9,2],['gold',12,6,6,2],['iron',11,-6,5,2],['tree',-4,-13,22,3],['tree',1,14,26,3.4],['tree',12,-17,18,3]],
    mid:[['gold',-11,-13,5,1.7],['oil',-13,10,4,1.7],['uranium',-14,-5,2,1.2],['oil',-30,-31,4,1.7],['berry',-39,31,7,2],['iron',-31,26,4,1.8],['iron',-9,21,3,1.5],['uranium',-47,-38,2,1.2],['gold',-43,-30,4,1.6]],forests:22},
  wall:{name:'The Great Wall',blurb:'Two armies, one very long wall. Fight through the central pass, slip around the far gaps, or smash a hole.',sky:['#9fb8d8','#e8f4fa'],theme:'highland',size:[116,100],start:[55,84],
    monument:'fort',tree:'pine',
    ground:(dx,dy)=>{const f=(a,b)=>sq((dx-a)/8)+sq((dy-b)/4.5)<1;return f(-26,25)||f(26,-25)?1:0},
    greatwall:true,crags:30,
    home:[['berry',-9,-6,9,2],['gold',10,-6,6,2],['iron',-3,-12,5,2],['tree',-15,3,24,3],['tree',16,4,24,3],['tree',9,-15,16,3]],
    mid:[['gold',-14,8,4,1.6],['oil',11,9,4,1.7],['uranium',-9,7,2,1.2],['oil',-41,18,4,1.7],['berry',35,25,7,2],['iron',23,15,4,1.8],['uranium',45,38,2,1.2],['gold',-34,37,4,1.6],['iron',-48,30,4,1.8]],forests:23},
  rome:{name:'Rome, 80 AD',blurb:'Opening day at the Colosseum. Aqueducts split the city into three lanes, and riches lie across the Tiber.',theme:'roman',size:[116,100],start:[12,47],sky:['#f3b877','#fdeccb'],
    monument:'colosseum',tree:'cypress',
    ground:(dx,dy)=>{const f=(a,b)=>Math.abs(Math.hypot(dx-a,dy-b)-33)<2.7;if(f(-60,-51)||f(60,51))return 1;const r=Math.hypot(dx,dy);return r<11||Math.abs(dy)<2.1&&Math.abs(dx)<40||Math.abs(dx)<2.1&&Math.abs(dy)<44?4:0},
    marks:[['temple',-14,-27],['temple',7,-26],['temple',-20,-9]],
    walls:Array.from({length:16},(_,k)=>k===6||k===7||k===13?null:['aqueduct',-25.5+3*k,-18.5]).filter(Boolean),
    home:[['berry',4,9,9,2],['gold',13,5,6,2],['iron',12,-6,5,2],['tree',-3,15,22,3],['tree',12,16,24,3.2],['tree',-5,-9,16,2.6]],
    mid:[['gold',-13,-12,4,1.6],['oil',-17,13,4,1.7],['uranium',-10,11,2,1.2],['gold',-46,-40,6,2],['uranium',-38,-44,3,1.4],['oil',-49,-31,3,1.5],['berry',-22,33,7,2],['iron',-26,22,4,1.8],['oil',-30,-22,3,1.5],['uranium',-31,40,2,1.2],['gold',-12,40,4,1.6],['iron',16,-36,4,1.8]],forests:18},
  newyork:{name:'New York, 1886',blurb:'The Statue of Liberty has just been unveiled. Hop from island to island across the harbor, one bridge at a time.',theme:'green',size:[116,100],start:[8,47],sky:['#8fc7ea','#eaf6fb'],
    monument:'liberty',tree:'oak',
    ground:(dx,dy)=>{const e=(a,b,p,q)=>sq((dx-a)/p)+sq((dy-b)/q)<1;if(e(0,0,11.5,9.5))return Math.hypot(dx,dy*1.2)<7.5?4:0;if(e(-11.5,-27,7.5,7)||e(11.5,27,7.5,7)||e(11.5,-27,7.5,7)||e(-11.5,27,7.5,7))return 0;const w=23+2.5*Math.sin(dy*.13);return(dx<0?-dx<w:dx<46-w+0)?1:0},
    marks:[['brownstone',-30,-12],['brownstone',-31,9],['brownstone',-35,-24]],
    home:[['berry',4,-9,9,2],['gold',12,6,6,2],['iron',11,-6,5,2],['tree',-2,-13,22,3],['tree',1,14,26,3.2],['tree',12,18,18,3]],
    mid:[['gold',-12,-28,5,1.8],['oil',-10,-24,3,1.4],['uranium',9,-27,3,1.4],['iron',13,-29,3,1.4],['oil',-8,3,3,1.3],['uranium',-8,-4,2,1.1],['oil',-30,-33,4,1.7],['berry',-39,30,7,2],['iron',-31,27,4,1.8],['uranium',-48,-38,2,1.2],['gold',-43,-31,4,1.6]],forests:16},
  troy:{name:'Troy',blurb:'A suspicious wooden horse stands inside the walls of Troy. Take the gates, or knock down the walls, and hold it.',theme:'aegean',size:[116,100],start:[12,47],sky:['#f0a070','#ffe6b8'],
    monument:'horse',tree:'olive',
    ground:(dx,dy)=>{if(dy<-39+3*Math.sin(dx*.09)||dy>39+3*Math.sin(dx*.09))return 1;return Math.hypot(dx,dy*1.15)<9||Math.abs(dy)<2.1&&Math.abs(dx)<19||Math.abs(dx)<2.1&&Math.abs(dy)<15?4:0},
    marks:[['temple',-14.5,-10.5],['temple',10.5,-10.5],['ship',-30,-33],['ship',-14,-32],['ship',4,-31]],
    walls:[...Array.from({length:18},(_,k)=>k===8||k===9?null:['citywall',-17.5+2*k,-13.5]),...Array.from({length:12},(_,k)=>k===5||k===6?null:['citywall',-17.5,-11.5+2*k])].filter(Boolean),
    home:[['berry',4,-9,9,2],['gold',12,6,6,2],['iron',12,-6,5,2],['tree',-4,-14,22,3],['tree',1,15,26,3.2],['tree',11,-17,18,3]],
    mid:[['gold',-10,6,4,1.6],['oil',-12,-3,3,1.4],['uranium',9,7,2,1.2],['oil',-28,-24,4,1.7],['berry',-36,29,7,2],['iron',-27,25,4,1.8],['uranium',-46,-30,2,1.2],['gold',-24,16,4,1.6],['iron',-8,26,4,1.8],['oil',-24,-12,3,1.4]],forests:18}};

