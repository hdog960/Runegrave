import type { BossId } from './bossCatalog.js';
import type { FirstRoom } from '../run/firstSoul.js';
import type { RoomGeometryId } from '../run/roomGeometry.js';
import type { FloorConditionId } from '../run/floorConditions.js';
import type { EnemyRank } from '../enemies/enemyRanks.js';

type ChallengeDefinition=Readonly<{
  name:string;risk:string;seed:string;geometry:RoomGeometryId;condition:FloorConditionId;
  waves:FirstRoom['waves'];boss:BossId;arenaRelic:string;reward:string;starterRelic:string;bombs:number;
  art:string;hearts?:number;rank?:EnemyRank;shrineLocked?:boolean;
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
    boss:'ash-vowguard',art:'fs-12',starterRelic:'mercy-chain',arenaRelic:'ember-torque',reward:'Last Vow Seal',bombs:2,shrineLocked:true}
} as const satisfies Record<string,ChallengeDefinition>;
export type ChallengeId=keyof typeof CHALLENGES;
export const CHALLENGE_IDS=Object.keys(CHALLENGES) as ChallengeId[];
export const isChallenge=(value:unknown):value is ChallengeId=>typeof value==='string'&&Object.hasOwn(CHALLENGES,value);
export const challengeDefinition=(id:ChallengeId):ChallengeDefinition=>CHALLENGES[id];
