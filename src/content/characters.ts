import { SOULBOLT_STATS, type CombatProfile } from '../combat/soulbolts.js';
import { WALK_SPEED } from '../physics/world.js';

export type CharacterDefinition = Readonly<{name:string;hearts:number;bone:number;speed:number;profile:CombatProfile;description:string}>;
export const CHARACTER_CATALOG = {
  wayfarer:{name:'Wayfarer',hearts:3,bone:0,speed:WALK_SPEED,profile:SOULBOLT_STATS,
    description:'Balanced movement and rapid Soulbolts.'},
  brynja:{name:'Brynja',hearts:4,bone:1,speed:92,
    profile:{damage:3,cooldown:.33,speed:232,range:250,knockback:14},
    description:'A slower shield bearer with a Bone Heart and heavier, slower Soulbolts.'}
} as const satisfies Record<string,CharacterDefinition>;
export type CharacterId = keyof typeof CHARACTER_CATALOG;
export const isCharacter=(value:unknown):value is CharacterId=>typeof value==='string'&&Object.hasOwn(CHARACTER_CATALOG,value);
export const brynjaUnlocked=(bosses:readonly string[]):boolean=>bosses.includes('ash-vowguard');
