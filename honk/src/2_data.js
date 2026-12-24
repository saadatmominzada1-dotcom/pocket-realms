/* ===== 2. DATA: change numbers here to rebalance the game =====
   distances are in tiles (the arena is 18 x 28), speeds in tiles per second, times in seconds */
const AW=18,AH=28,RIVER=[13,15],BRIDGES=[3.6,14.4],BW2=1.25;
const RULES={regen:2.5,start:5,max:10,double:120,end:180,over:240,hypeCard:16,hypeKill:7,hypeTower:35,hypeFade:1.4,wild:9};
const UNITS={
  napoleon:{art:'Napoleon',hp:790,dmg:88,every:1.1,range:1.1,speed:1.25,sight:5.5,size:.55,rage:1,shout:'CHARGE!',say:'Charge!'},
  rasputin:{art:'Rasputin',hp:500,dmg:96,every:1.3,range:1.1,speed:1,sight:5.5,size:.55,lives:2,shout:'STILL ALIVE!',say:'Still alive!'},
  cleopatra:{art:'Cleopatra',hp:330,dmg:46,every:1.35,range:4.4,speed:1,sight:6,size:.5,shot:'heart',charm:11,charmFor:5.5,shout:'MINE NOW',say:'You work for me now.'},
  gymbro:{art:'Gym Bro',hp:2300,dmg:140,every:1.6,range:1.2,speed:.8,sight:0,size:.8,flex:5.5,shout:'LIGHT WEIGHT!',say:'Light weight, baby!'},
  goose:{art:'Goose',hp:300,dmg:66,every:.7,range:1,speed:2.3,sight:5.5,size:.45,honk:2.6,shout:'HONK!',say:''},
  raccoons:{art:'Three Raccoons',hp:680,dmg:78,every:1.1,range:1.1,speed:1.05,sight:5.5,size:.6,split:3,shout:'WE ARE ONE GUY',say:'We are one normal guy.'},
  raccoon:{art:'Raccoon',hp:165,dmg:42,every:.8,range:1,speed:2,sight:6,size:.38,scale:.72,shout:'!!!',say:''},
  baldguy:{art:'The Bald Guy',hp:500,dmg:44,every:2.6,range:5,speed:1,sight:6,size:.55,beam:.8,shout:'TOO BRIGHT?',say:'Too bright for you?'},
  supermom:{art:'Supermom',hp:460,dmg:38,every:1.55,range:4.4,speed:1,sight:6,size:.55,shot:'milk',splash:1.3,slow:1.3,heal:30,shout:'FEEDING TIME!',say:'Feeding time!'}};
const TOWERS={guard:{hp:1200,dmg:43,every:.8,range:7,size:1.35},boss:{hp:2100,dmg:54,every:1,range:7,size:1.8}};
const CARDS={
  napoleon:{name:'Napoleon',cost:4,unit:'napoleon',text:'Gets bigger and angrier with every hit he lands.'},
  rasputin:{name:'Rasputin',cost:5,unit:'rasputin',text:'Dies. Gets up. Dies. Gets up. Then dies.'},
  cleopatra:{name:'Cleopatra',cost:5,unit:'cleopatra',text:'Throws hearts from a distance. Every 11 seconds, one enemy switches sides for a while.'},
  gymbro:{name:'Gym Bro',cost:5,unit:'gymbro',text:'Huge tank. Only cares about towers. Stops to flex, which shoves everyone back.'},
  goose:{name:'Goose',cost:2,unit:'goose',text:'Fast and furious. Lands with a honk that scares enemies backward.'},
  raccoons:{name:'Three Raccoons',short:'Raccoons',cost:4,unit:'raccoons',text:'One normal guy. When he falls, three raccoons run out.'},
  baldguy:{name:'The Bald Guy',short:'Bald Guy',cost:4,unit:'baldguy',text:'Bounces the sun off his head and stuns everyone in the beam.'},
  supermom:{name:'Supermom',cost:4,unit:'supermom',text:'Squirts milk that slows enemies, and heals your most hurt fighter.'},
  leak:{name:'Group Chat Leak',short:'Chat Leak',cost:3,spell:'leak',radius:2.5,dmg:215,text:'Everyone in the circle reads the messages. Big damage, small damage to towers.'},
  wifi:{name:'Wi-Fi Outage',short:'No Wi-Fi',cost:2,spell:'wifi',radius:99,time:3,text:'Everything freezes for 3 seconds. Yes, your side too.'}};
const DECK=Object.keys(CARDS),UK=Object.keys(UNITS);
const LEVELS={easy:{name:'Easy',regen:.7,think:2.4,wit:.35},normal:{name:'Normal',regen:.95,think:1.3,wit:.75},hard:{name:'Hard',regen:1.2,think:.7,wit:1}};
