import type { FloorBiome } from './realmCatalog.js';
import type { BossId } from './bossCatalog.js';
import type { FirstRoom } from '../run/firstSoul.js';
import type { RoomGeometryId } from '../run/roomGeometry.js';
import type { FloorConditionId } from '../run/floorConditions.js';
import type { EnemyRank } from '../enemies/enemyRanks.js';
import { EINHERJAR_ARENAS, EINHERJAR_CHALLENGE, EINHERJAR_PAR, einherjarTime } from '../run/einherjar.js';

type ChallengeDefinition=Readonly<{
  name:string;risk:string;seed:string;geometry:RoomGeometryId;condition:FloorConditionId;
  waves:FirstRoom['waves'];boss:BossId;arenaRelic:string;reward:string;starterRelic:string;bombs:number;
  art:string;hearts?:number;rank?:EnemyRank;shrineLocked?:boolean;theme?:FloorBiome;
}>;
export const CHALLENGES={
  'ember-watch':{name:'Ember Watch',risk:'Faster ember pads. Begin with two bombs.',seed:'trial-ember-watch',geometry:'furnace-span',
    condition:'restless-embers',waves:[['draugr','wisp'],['archer','charger'],['ash-hound','ember-spitter']],boss:'rootbound-warden',
    art:'fs-03',starterRelic:'wyrd-fang',arenaRelic:'shieldroot',reward:'Watcher’s Wick',bombs:2},
  'rime-hunt':{name:'Rime Hunt',risk:'Rime Mist and an Ironclad foe in the final wave.',seed:'trial-rime-hunt',geometry:'waystone-crossing',
    condition:'rime-mist',waves:[['rime-moth','rime-moth'],['spear-wight','bone-stalker'],['rime-bell','ash-hound']],boss:'barrow-bell',
    art:'fs-16',starterRelic:'rime-compass',arenaRelic:'forge-chime',reward:'Rime Hunter’s Horn',bombs:2,rank:'ironclad'},
  'iron-fate':{name:'Iron Fate',risk:'Begin with two Mortal Hearts. Face a Quickened champion.',seed:'trial-iron-fate',geometry:'broken-shield',
    condition:'calm',waves:[['charger','archer'],['spear-wight','ember-spitter'],['ash-hound','thread-seer']],boss:'cinder-jarl',
    art:'fs-07',starterRelic:'rusted-oath',arenaRelic:'guardian-torc',reward:'Iron Victory Knot',bombs:2,rank:'quickened',hearts:2},
  'woven-dark':{name:'Woven Dark',risk:'Blind Runes conceal the arena’s reward.',seed:'trial-woven-dark',geometry:'split-vault',
    condition:'blind-runes',waves:[['shade','grave-herald'],['knot-weaver','rime-moth'],['shard-husk','ash-siphon']],boss:'barrow-bell',
    art:'fs-23',starterRelic:'glimmer-horn',arenaRelic:'hel-glass',reward:'Weaver’s Lantern',bombs:1},
  'last-vow':{name:'The Last Vow',risk:'The landing shrine cannot heal you. Defeat the Ash Vowguard.',seed:'trial-last-vow',geometry:'great-hearth',
    condition:'veiled-map',waves:[['spear-wight','rime-moth'],['ash-siphon','shard-husk'],['grave-herald','thread-seer','bone-stalker']],
    boss:'ash-vowguard',art:'fs-12',starterRelic:'mercy-chain',arenaRelic:'ember-torque',reward:'Last Vow Seal',bombs:2,shrineLocked:true},
  'glacier-watch':{
    name:'Glacier Watch',risk:'Frost pads slow movement. A Quickened summoner leads the last wave.',
    seed:'trial-glacier-watch',geometry:'pillar-passage',condition:'black-ice',theme:'niflheim',rank:'quickened',
    waves:[['rime-surveyor','ice-midge'],['white-ram','ice-midge'],['rime-summoner','frost-wolf']],boss:'rime-thegn',
    art:'fs-16',starterRelic:'seam-shears',arenaRelic:'lament-bone',reward:'Surveyor’s Rune',bombs:2
  },
  'forge-debt':{
    name:'Forge Debt',risk:'Molten vents and overhead presses. The landing shrine starts closed.',
    seed:'trial-forge-debt',geometry:'iron-choir',condition:'pressure-surge',theme:'svartalfheim',shrineLocked:true,
    waves:[['slag-gull','tongs-construct'],['ore-tally','slag-gull'],['stamp-guard','iron-hound']],boss:'foundry-engine',
    art:'fs-02',starterRelic:'dwarf-forged-edge',arenaRelic:'trial-brace',reward:'Paid in Iron',bombs:3
  },
  'prism-circuit':{
    name:'Prism Circuit',risk:'Sun blooms flash and burn. Begin with two Mortal Hearts.',
    seed:'trial-prism-circuit',geometry:'cairn-wheel',condition:'calm',theme:'alfheim',hearts:2,
    waves:[['glass-finch','sun-moth'],['dawn-spear','glass-finch'],['mirror-satyr','prism-spirit']],boss:'golden-hart',
    art:'fs-17',starterRelic:'heartwood-acorn',arenaRelic:'seam-shears',reward:'Prism Banner',bombs:2
  },
  'bramble-oath':{
    name:'Bramble Oath',risk:'Root snares awaken more often. An Ironclad foe guards the third wave.',
    seed:'trial-bramble-oath',geometry:'ring-of-witnesses',condition:'root-surge',theme:'vanaheim',rank:'ironclad',
    waves:[['sap-witch','root-tangler'],['fern-buck','spore-satyr'],['briar-boar','sap-witch','fern-buck']],boss:'briar-matron',
    art:'fs-13',starterRelic:'lantern-brim',arenaRelic:'jarless-crown',reward:'Fern Harness',bombs:2
  },
  'last-lantern':{
    name:'The Last Lantern',risk:'Dead lights reach up from Gjöll. Defeat Garmr at the gate.',
    seed:'trial-last-lantern',geometry:'chain-crossing',condition:'gjoll-lights',theme:'helheim',
    waves:[['gjoll-reaver','river-wight'],['ash-midwife','mourning-shade'],['oath-collector','gjoll-reaver','ash-midwife']],boss:'garmr',
    art:'fs-25',starterRelic:'grave-leash',arenaRelic:'seam-shears',reward:'Garmr’s Chain',bombs:3
  },
  [EINHERJAR_CHALLENGE]:{
    name:'Einherjar Gauntlet',risk:`Clear Ember Watch to enter. Face three guardians against the clock and aim for ${einherjarTime(EINHERJAR_PAR)}.`,
    seed:'trial-einherjar-gauntlet',geometry:EINHERJAR_ARENAS[0].geometry,condition:'calm',waves:[],
    boss:EINHERJAR_ARENAS[2].boss,art:'fs-12',starterRelic:'wyrd-fang',arenaRelic:EINHERJAR_ARENAS[0].relic,
    reward:'Einherjar Brooch',bombs:2,hearts:5,shrineLocked:true
  },
  'toll-road':{
    name:'The Toll Road',risk:'Three waves of hornets, sappers and rooted sentinels guard the Cairn Horn.',
    seed:'trial-toll-road',geometry:'moss-vault',condition:'blind-runes',waves:[['skull-hornet','grit-runner'],['mound-sapper','root-clapper'],['moss-sentinel','grit-runner']],
    boss:'cairn-horn',art:'fs-03',starterRelic:'ash-anchor',arenaRelic:'burrow-iron',reward:'Toll Signet',bombs:2
  },
  'iron-draft':{
    name:'Iron Draft',risk:'Molten strikes and a Quickened Crank Vessel. The landing shrine is closed.',
    seed:'trial-iron-draft',geometry:'under-iron-arches',condition:'pressure-surge',theme:'svartalfheim',rank:'quickened',shrineLocked:true,
    waves:[['copper-shade','slag-sprite'],['mine-chorister','anvil-knuckle'],['crank-vessel','slag-borrower']],
    boss:'forge-captain',art:'fs-02',starterRelic:'dwarf-forged-edge',arenaRelic:'night-shears',reward:'Draft Hammer',bombs:2
  },
  'thorn-law':{
    name:'Thorn Law',risk:'Root snares thicken. Begin with two Mortal Hearts and fight the Thorn Magistrate.',
    seed:'trial-thorn-law',geometry:'loam-hollows',condition:'root-surge',theme:'vanaheim',hearts:2,
    waves:[['bramble-crab','sap-asp'],['fennel-witch','briar-boar'],['loam-guard','fennel-witch','sap-asp']],
    boss:'thorn-magistrate',art:'fs-13',starterRelic:'heartwood-acorn',arenaRelic:'elm-tendon',reward:'Thorn Charter',bombs:2
  },
  'pale-ledger':{
    name:'The Pale Ledger',risk:'Dead lights rise around the crossing. Survive the Ironclad Shore Crusher.',
    seed:'trial-pale-ledger',geometry:'echoing-crypt',condition:'gjoll-lights',theme:'helheim',rank:'ironclad',
    waves:[['dead-censer','mourning-shade'],['mire-reclaimer','river-wight'],['shore-crusher','dead-censer']],
    boss:'ghost-tallyman',art:'fs-25',starterRelic:'deadwoven-sash',arenaRelic:'salt-sword',reward:'Pale Reckoning',bombs:3
  }
} as const satisfies Record<string,ChallengeDefinition>;
export type ChallengeId=keyof typeof CHALLENGES;
export const CHALLENGE_IDS=Object.keys(CHALLENGES) as ChallengeId[];
export const isChallenge=(value:unknown):value is ChallengeId=>typeof value==='string'&&Object.hasOwn(CHALLENGES,value);
export const challengeDefinition=(id:ChallengeId):ChallengeDefinition=>CHALLENGES[id];
