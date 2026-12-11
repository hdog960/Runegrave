/** Distinct enemy behaviors armed in the Ashen Vault. */
export type DepthEnemy = Readonly<{
  label:string;family:'draugr'|'wisp'|'archer'|'charger'|'sentinel'|'shade';hp:number;radius:number;speed:number;cost:number;
  movement:'chase'|'orbit'|'retreat'|'still';action:'volley'|'dash'|'heal'|'summon'|'blink'|'drain'|'split'|'predict'|'contact';
  windup:number;cooldown:number;shotSpeed:number;angles:readonly number[];ink:string;body:string;
}>;
export const DEPTH_ENEMIES = {
  'ash-hound':{label:'ASH HOUND',family:'charger',hp:6,radius:9,speed:40,cost:2,movement:'chase',action:'dash',windup:.64,cooldown:1.15,shotSpeed:110,angles:[-.38,.38],ink:'#ecaa79',body:'#524139'},
  'rime-moth':{label:'RIME MOTH',family:'wisp',hp:4,radius:8,speed:43,cost:2,movement:'orbit',action:'volley',windup:.75,cooldown:1.35,shotSpeed:112,angles:[-.30,.30],ink:'#b5dce9',body:'#445969'},
  'spear-wight':{label:'SPEAR WIGHT',family:'archer',hp:7,radius:9,speed:22,cost:3,movement:'retreat',action:'volley',windup:1.02,cooldown:1.48,shotSpeed:166,angles:[-.12,.12],ink:'#d4bd8a',body:'#5c6257'},
  'ember-spitter':{label:'EMBER SPITTER',family:'sentinel',hp:9,radius:12,speed:0,cost:3,movement:'still',action:'volley',windup:.97,cooldown:1.75,shotSpeed:86,angles:[-.58,-.19,.19,.58],ink:'#f2946f',body:'#5a3d37'},
  'grave-herald':{label:'GRAVE HERALD',family:'shade',hp:5,radius:8,speed:28,cost:2,movement:'retreat',action:'heal',windup:1.06,cooldown:2.07,shotSpeed:107,angles:[0],ink:'#c0dcad',body:'#41584c'},
  'knot-weaver':{label:'KNOT WEAVER',family:'sentinel',hp:7,radius:10,speed:16,cost:4,movement:'retreat',action:'summon',windup:1.2,cooldown:2.2,shotSpeed:98,angles:[-.27,.27],ink:'#d4abe0',body:'#594760'},
  'rime-bell':{label:'RIME BELL',family:'sentinel',hp:6,radius:9,speed:18,cost:3,movement:'orbit',action:'volley',windup:.92,cooldown:1.63,shotSpeed:102,angles:[0,Math.PI/2,Math.PI,Math.PI*1.5],ink:'#c2c6e7',body:'#3b495e'},
  'bone-stalker':{label:'BONE STALKER',family:'shade',hp:6,radius:8,speed:32,cost:3,movement:'chase',action:'blink',windup:.68,cooldown:1.44,shotSpeed:132,angles:[0],ink:'#eee0b5',body:'#665d51'},
  'ash-siphon':{label:'ASH SIPHON',family:'draugr',hp:8,radius:10,speed:27,cost:3,movement:'chase',action:'drain',windup:.97,cooldown:1.76,shotSpeed:95,angles:[-.30,0,.30],ink:'#d89eb6',body:'#5e4251'},
  'shard-husk':{label:'SHARD HUSK',family:'draugr',hp:7,radius:11,speed:24,cost:4,movement:'chase',action:'split',windup:.9,cooldown:1.8,shotSpeed:100,angles:[-.32,.32],ink:'#a6d7d4',body:'#41636a'},
  'husk-shard':{label:'HUSK SHARD',family:'wisp',hp:2,radius:6,speed:52,cost:1,movement:'chase',action:'contact',windup:1.05,cooldown:1.5,shotSpeed:90,angles:[],ink:'#c1f0e6',body:'#507d7d'},
  'thread-seer':{label:'THREAD SEER',family:'archer',hp:6,radius:9,speed:29,cost:4,movement:'retreat',action:'predict',windup:.72,cooldown:1.48,shotSpeed:157,angles:[0],ink:'#f0bfb3',body:'#63454c'}
} as const satisfies Record<string,DepthEnemy>;
export type DepthEnemyId=keyof typeof DEPTH_ENEMIES;
export const isDepthEnemy=(value:unknown):value is DepthEnemyId=>typeof value==='string'&&Object.hasOwn(DEPTH_ENEMIES,value);
