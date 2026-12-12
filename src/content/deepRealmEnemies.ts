import type { DepthEnemy } from './deepEnemies.js';

export const DEEP_REALM_ENEMIES={
  'flint-reeve':{label:'FLINT REEVE',family:'sentinel',hp:7,radius:10,speed:15,cost:3,movement:'retreat',action:'split',
    windup:1.09,cooldown:1.57,shotSpeed:119,angles:[-.65,.08,.54],retreatDistance:90,ink:'#daceb1',body:'#595347'},
  'grave-jenny':{label:'GRAVE JENNY',family:'shade',hp:6,radius:9,speed:27,cost:3,movement:'orbit',action:'summon',
    windup:1.16,cooldown:2.12,shotSpeed:95,angles:[-.46,.46],orbitDirection:-1,summon:'wisp',ink:'#dcc7b0',body:'#75565c'},
  'hoarfrost-heron':{label:'HOARFROST HERON',family:'archer',hp:7,radius:10,speed:29,cost:3,movement:'retreat',action:'predict',
    windup:1.22,cooldown:1.43,shotSpeed:175,angles:[-.16,.04,.26],retreatDistance:124,ink:'#d0edef',body:'#536e77'},
  'iron-cricket':{label:'IRON CRICKET',family:'charger',hp:7,radius:8,speed:27,cost:3,movement:'orbit',action:'dash',
    windup:.76,cooldown:1.58,shotSpeed:96,angles:[-.76,.76],dashSpeed:168,orbitDirection:-1,ink:'#e5be9a',body:'#6f5547'},
  'glare-miller':{label:'GLARE MILLER',family:'sentinel',hp:9,radius:11,speed:13,cost:4,movement:'chase',action:'echo',
    windup:1.17,cooldown:1.68,shotSpeed:100,angles:[0,Math.PI/2,Math.PI,-Math.PI/2],ink:'#fbdea4',body:'#6d5d4c'},
  'teasel-hound':{label:'TEASEL HOUND',family:'charger',hp:7,radius:8,speed:42,cost:3,movement:'chase',action:'drain',
    windup:.81,cooldown:1.36,shotSpeed:137,angles:[-.31,.31],healing:3,ink:'#d6d9ab',body:'#4e6140'},
  'cinder-parson':{label:'CINDER PARSON',family:'shade',hp:9,radius:10,speed:22,cost:4,movement:'orbit',action:'heal',
    windup:1.23,cooldown:2.11,shotSpeed:118,angles:[-.55,0,.55],healing:4,ink:'#efbc95',body:'#74514a'},
  'boulder-weaver':{label:'BOULDER WEAVER',family:'sentinel',hp:14,radius:13,speed:12,cost:5,movement:'retreat',action:'ward',
    windup:1.22,cooldown:1.84,shotSpeed:96,angles:[-.9,-.24,.24,.9],retreatDistance:69,ink:'#dac4aa',body:'#605264'},
  'toll-skein':{label:'TOLL SKEIN',family:'wisp',hp:8,radius:9,speed:33,cost:4,movement:'orbit',action:'blink',
    windup:.87,cooldown:1.36,shotSpeed:138,angles:[-.72,0,.72],blinkCycle:2,ink:'#d8c8ed',body:'#625777'},
  'gate-luminant':{label:'GATE LUMINANT',family:'sentinel',hp:12,radius:12,speed:0,cost:4,movement:'still',action:'volley',
    windup:1.17,cooldown:1.69,shotSpeed:144,angles:[0,1.26,2.51,3.77,5.03],ink:'#eee0b0',body:'#7a6951'},
  'jaw-crawler':{label:'JAW CRAWLER',family:'draugr',hp:10,radius:11,speed:32,cost:4,movement:'chase',action:'dash',
    windup:1.12,cooldown:1.66,shotSpeed:95,angles:[-.45,.45],dashSpeed:184,contactDamage:2,ink:'#d7d1ac',body:'#56614d'},
  'suture-wisp':{label:'SUTURE WISP',family:'wisp',hp:7,radius:8,speed:37,cost:3,movement:'retreat',action:'split',
    windup:1.04,cooldown:1.49,shotSpeed:118,angles:[-.7,-.2,.2,.7],retreatDistance:104,ink:'#c8dfbe',body:'#4d6e62'}
} as const satisfies Readonly<Record<string,DepthEnemy>>;
