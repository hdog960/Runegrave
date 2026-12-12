import type { DepthEnemy } from './deepEnemies.js';

type Guard = Readonly<Pick<DepthEnemy,'hp'|'radius'|'speed'|'cost'|'windup'|'cooldown'|'shotSpeed'|'angles'>>;
const elite=(label:string,family:DepthEnemy['family'],movement:DepthEnemy['movement'],action:DepthEnemy['action'],
  stats:Guard,ink:string,body:string,tactics:Partial<DepthEnemy>={}):DepthEnemy=>
  ({label,family,movement,action,...stats,ink,body,...tactics});
const guard=(hp:number,radius:number,speed:number,cost:number,windup:number,cooldown:number,shotSpeed:number,
  ...angles:number[]):Guard=>({hp,radius,speed,cost,windup,cooldown,shotSpeed,angles});

export const ELITE_ENEMIES={
  'barrow-rider':elite('BARROW RIDER','charger','chase','dash',guard(10,10,34,4,.95,1.6,110,-.45,.45),'#e1bb92','#624e47',{dashSpeed:148,repeatDash:true}),
  'burial-singer':elite('BURIAL SINGER','shade','retreat','summon',guard(8,9,23,4,1.18,2.19,88,-.7,.7),'#dcc1b3','#6f535a',{summon:'grave-jenny',retreatDistance:112}),
  'root-lantern':elite('ROOT LANTERN','wisp','orbit','echo',guard(7,9,26,3,1.02,1.53,102,-.48,0,.52),'#e1d39e','#56644a',{orbitDirection:-1}),
  'vault-hammer':elite('VAULT HAMMER','sentinel','chase','ward',guard(13,11,17,5,1.17,1.84,135,-.8,-.25,.25,.8),'#d5beaa','#655746',{contactDamage:2}),

  'rime-rider':elite('RIME RIDER','charger','orbit','dash',guard(10,10,30,4,1.02,1.51,111,-.55,0,.55),'#c3e6e7','#536d7a',{dashSpeed:145,repeatDash:true,orbitDirection:-1}),
  'winter-vesper':elite('WINTER VESPER','wisp','retreat','heal',guard(8,9,29,4,1.21,2.02,111,-.63,.09,.63),'#e4f4ed','#626c88',{healing:4,retreatDistance:124}),
  'white-shear':elite('WHITE SHEAR','archer','chase','predict',guard(9,10,26,4,.93,1.45,181,-.16,.18),'#d0ebef','#4a697e'),
  'rime-sarcophagus':elite('RIME SARCOPHAGUS','sentinel','still','split',guard(15,13,0,5,1.18,1.87,109,-.96,-.3,.3,.96),'#d9e6ed','#667289'),

  'hammer-dog':elite('HAMMER DOG','charger','chase','dash',guard(12,11,27,4,.94,1.55,105,-.37,.37),'#e1b79b','#665145',{dashSpeed:153,repeatDash:true}),
  'smoke-clerk':elite('SMOKE CLERK','shade','retreat','blink',guard(8,9,29,3,1.02,1.47,144,-.61,.05,.57),'#e4bdac','#68565f',{blinkCycle:3,retreatDistance:120}),
  'copper-forgeman':elite('COPPER FORGEMAN','draugr','chase','drain',guard(13,11,26,4,1.1,1.59,116,-.32,.32),'#dec38a','#6e624c',{healing:4}),
  'slag-rack':elite('SLAG RACK','sentinel','still','summon',guard(15,13,0,5,1.27,2.02,122,0,1.57,3.14,4.71),'#ecbb86','#64554b',{summon:'iron-cricket'}),

  'sun-loom':elite('SUN LOOM','sentinel','chase','volley',guard(11,11,20,4,1.2,1.55,126,0,1.04,2.09,3.14,4.19,5.24),'#f5dda9','#877056'),
  'light-thief':elite('LIGHT THIEF','shade','chase','blink',guard(8,9,34,4,.9,1.29,164,-.45,0,.45),'#f3d4c2','#786165',{blinkCycle:2}),
  'daybreak-elk':elite('DAYBREAK ELK','charger','orbit','dash',guard(13,11,31,5,1.04,1.75,99,-.43,.43,3.14),'#f0dfb9','#7a6752',{dashSpeed:159,repeatDash:true}),
  'glint-wasp':elite('GLINT WASP','wisp','orbit','predict',guard(7,8,39,3,.82,1.18,164,-.18,.14,.56),'#f5d797','#7c6a4e',{orbitDirection:-1}),

  'brake-hart':elite('BRAKE HART','charger','chase','dash',guard(11,10,30,4,.97,1.62,94,-.55,.52),'#dbd6a6','#556749',{dashSpeed:147,repeatDash:true}),
  'thorn-matron':elite('THORN MATRON','shade','retreat','summon',guard(10,10,24,5,1.25,2.25,88,-.78,-.32,.32,.78),'#d6d7ac','#566048',{summon:'teasel-hound',retreatDistance:112}),
  'nettle-caller':elite('NETTLE CALLER','archer','orbit','predict',guard(8,9,28,4,.96,1.38,145,-.34,.04,.33),'#b7d79b','#5a7351'),
  'seed-tortoise':elite('SEED TORTOISE','sentinel','chase','split',guard(14,12,14,5,1.12,1.7,105,-.63,.63,3.14),'#adcaae','#54694f',{contactDamage:2}),

  'coal-galloper':elite('COAL GALLOPER','charger','chase','dash',guard(13,11,30,5,1.01,1.68,132,-.57,0,.57),'#f5ac7f','#7b4d3e',{dashSpeed:159,repeatDash:true}),
  'grate-confessor':elite('GRATE CONFESSOR','shade','orbit','heal',guard(10,10,27,4,1.16,2.07,128,-.36,.36,3.14),'#efbd97','#79544c',{healing:5}),
  'red-flue':elite('RED FLUE','sentinel','still','echo',guard(13,11,0,4,1.14,1.59,149,-.61,-.22,.22,.61),'#f3b899','#865349'),
  'sparkscribe':elite('SPARKSCRIBE','archer','retreat','predict',guard(9,9,26,4,.96,1.41,185,-.27,0,.29),'#f5ba8e','#6d5448',{retreatDistance:104}),

  'stone-hunter':elite('STONE HUNTER','charger','chase','dash',guard(15,12,29,5,1.16,1.81,103,-.7,.7),'#e1cbb3','#6a5c65',{dashSpeed:166,repeatDash:true,contactDamage:2}),
  'cairn-keeper':elite('CAIRN KEEPER','sentinel','retreat','ward',guard(17,13,15,5,1.22,1.93,97,-.73,-.32,0,.32,.73),'#ddd1ba','#655c65',{retreatDistance:72}),
  'ravine-skald':elite('RAVINE SKALD','wisp','orbit','summon',guard(9,10,24,4,1.2,2.15,115,-.47,.11,.56),'#dccdb0','#5f6770',{summon:'scree-hound'}),
  'scree-courser':elite('SCREE COURSER','draugr','chase','drain',guard(14,11,33,5,.91,1.56,139,-.45,.45),'#dfc4ae','#695a63',{healing:4}),

  'ferry-debtor':elite('FERRY DEBTOR','draugr','chase','drain',guard(12,11,29,4,1.06,1.72,121,-.53,0,.53),'#c9dcd7','#4b6368',{healing:4}),
  'suture-clerk':elite('SUTURE CLERK','shade','retreat','echo',guard(9,9,27,4,1.11,1.48,118,-.76,-.24,.24,.76),'#dac7e7','#665973',{retreatDistance:108}),
  'charnel-lancer':elite('CHARNEL LANCER','charger','chase','dash',guard(11,10,36,4,1.04,1.67,116,-.31,.32),'#d6d3c0','#5e6564',{dashSpeed:161,repeatDash:true}),
  'wake-brazier':elite('WAKE BRAZIER','sentinel','still','heal',guard(12,12,0,4,1.19,2.31,93,0,1.57,3.14,4.71),'#dac6e3','#6c5a70',{healing:5}),

  'choir-spear':elite('CHOIR SPEAR','archer','retreat','predict',guard(10,10,25,5,1.0,1.45,174,-.17,.19,.55),'#eee2bf','#80725a',{retreatDistance:127}),
  'vault-mirror':elite('VAULT MIRROR','sentinel','orbit','echo',guard(12,11,20,4,1.15,1.58,136,-.44,.44,2.7,3.58),'#d1d9ee','#636381',{orbitDirection:-1}),
  'gilded-stag':elite('GILDED STAG','charger','chase','dash',guard(14,12,27,5,1.16,1.69,106,-.45,.45,3.14),'#f3dcac','#837458',{dashSpeed:160,repeatDash:true,contactDamage:2}),
  'door-oracle':elite('DOOR ORACLE','shade','still','ward',guard(13,12,0,5,1.19,1.72,143,-.57,-.21,.21,.57),'#e9d2e7','#74637f'),

  'silt-serpent':elite('SILT SERPENT','charger','chase','dash',guard(13,11,34,5,1.07,1.62,121,-.61,.58),'#d1d3ae','#57614e',{dashSpeed:169,repeatDash:true}),
  'gut-piper':elite('GUT PIPER','shade','retreat','summon',guard(10,10,23,5,1.2,2.35,108,-.53,.53),'#c6dcb5','#536c66',{summon:'suture-wisp',retreatDistance:104}),
  'jaw-turbine':elite('JAW TURBINE','sentinel','orbit','volley',guard(16,12,19,5,1.23,1.82,114,0,.9,1.8,2.7,3.6,4.5,5.4),'#c3d5ad','#62735b'),
  'venom-weir':elite('VENOM WEIR','wisp','retreat','echo',guard(10,9,33,4,1.02,1.55,116,-.64,-.17,.22,.6),'#c9d7b2','#506f60',{retreatDistance:98})
} as const satisfies Readonly<Record<string,DepthEnemy>>;
