import { SOULBOLT_STATS, type CombatProfile } from '../combat/soulbolts.js';
import { WALK_SPEED } from '../physics/world.js';
import type { ProtectionKind } from '../health/protection.js';

export type CharacterAbility='stride'|'hearth'|'focus'|'guard'|'foresight'|'flight'|'frenzy'|'shade'|'runeforge'|'oracle';
export type CharacterDefinition = Readonly<{name:string;short:string;hearts:number;bone:number;spirit:number;
  cursed?:number;starterRelic?:string;speed:number;profile:CombatProfile;ability:CharacterAbility;description:string}>;
export const CHARACTER_CATALOG = {
  wayfarer:{name:'Vargr, the Fallen',short:'Vargr',hearts:3,bone:0,spirit:0,speed:WALK_SPEED,profile:SOULBOLT_STATS,ability:'stride',
    description:'Balanced movement and rapid Soulbolts. Shots deal extra damage while moving.'},
  eira:{name:'Eira, the Hearthkeeper',short:'Eira',hearts:5,bone:0,spirit:0,speed:96,ability:'hearth',
    profile:{damage:2,cooldown:.31,speed:239,range:252,knockback:12},
    description:'Five Mortal Hearts. Heal half a Heart on each combat clear. Slower Soulbolts.'},
  skadi:{name:'Skadi’s Disciple',short:'Skadi’s Disciple',hearts:2,bone:0,spirit:3,speed:120,ability:'focus',
    profile:{damage:1.7,cooldown:.245,speed:323,range:315,knockback:7},
    description:'Fast movement and long Soulbolt reach. Stand still to focus your next shot for double damage.'},
  brynja:{name:'Brynja, the Shieldmaiden',short:'Brynja',hearts:4,bone:1,spirit:0,speed:92,ability:'guard',
    profile:{damage:3,cooldown:.33,speed:232,range:250,knockback:14},
    description:'Face an attack and release fire to block it. Your next Soulbolt counters for extra damage.'},
  hrafn:{name:'Hrafn, the Seer',short:'Hrafn',hearts:3,bone:0,spirit:1,speed:100,ability:'foresight',
    profile:{damage:1.9,cooldown:.25,speed:293,range:306,knockback:8},
    description:'Read the floor ahead and replace shop stock once for free. A Knot Raven strikes nearby foes.'},
  sigrun:{name:'Sigrun, the Valkyrie',short:'Sigrun',hearts:2,bone:0,spirit:2,speed:112,ability:'flight',
    profile:{damage:1.75,cooldown:.26,speed:316,range:302,knockback:8},
    description:'Fly over low scenery and floor traps. Soulbolts mark targets with Spectral energy.'},
  ulf:{name:'Ulf, the Berserker',short:'Ulf',hearts:3,bone:0,spirit:0,cursed:2,speed:107,ability:'frenzy',
    profile:{damage:2.4,cooldown:.29,speed:247,range:238,knockback:16},
    description:'Begin with a Cursed Heart. Each wound builds a damage frenzy up to three stacks.'},
  nott:{name:'Nótt, the Shade',short:'Nótt',hearts:1,bone:0,spirit:3,speed:114,ability:'shade',starterRelic:'shade-loop',
    profile:{damage:2.1,cooldown:.28,speed:296,range:274,knockback:9},
    description:'One Mortal Heart and three Spirit halves. Returning Soulbolts mark enemies with Spectral.'},
  brokkr:{name:'Brokkr, the Runeforger',short:'Brokkr',hearts:4,bone:1,spirit:0,speed:94,ability:'runeforge',
    profile:{damage:2.5,cooldown:.30,speed:225,range:241,knockback:14},
    description:'Begin with a Bone Heart shell. Spend six silver at a merchant to temper your Soulbolts once per descent.'},
  mimir:{name:'Mimir’s Echo',short:'Mimir’s Echo',hearts:2,bone:0,spirit:2,speed:102,ability:'oracle',starterRelic:'mimirs-sight',
    profile:{damage:1.9,cooldown:.29,speed:262,range:300,knockback:7},
    description:'Soulbolts turn toward nearby enemies and carry Charm.'}
} as const satisfies Record<string,CharacterDefinition>;
export type CharacterId = keyof typeof CHARACTER_CATALOG;
export const isCharacter=(value:unknown):value is CharacterId=>typeof value==='string'&&Object.hasOwn(CHARACTER_CATALOG,value);
export const brynjaUnlocked=(bosses:readonly string[]):boolean=>bosses.includes('ash-vowguard');

type HeroMilestones=Readonly<{niflheim?:boolean;hel?:boolean;emberWatch?:boolean;gjoll?:boolean;forge?:boolean;einherjar?:boolean}>;

export function availableCharacters(victories:Readonly<Record<string,string>>,
  victor:Readonly<Record<string,CharacterId>>={},ashenClears:readonly CharacterId[]=[],milestones:HeroMilestones={}):CharacterId[] {
  const playable:CharacterId[]=['wayfarer','eira'];
  const clears=Object.keys(victories).filter(attempt=>victories[attempt]==='ash-vowguard');
  // Older profiles recorded only the boss. Brynja was gated behind a Vargr clear.
  if(ashenClears.includes('wayfarer')||clears.some(attempt=>(victor[attempt]??'wayfarer')==='wayfarer'))playable.push('skadi');
  if(ashenClears.length||brynjaUnlocked(Object.values(victories)))playable.push('brynja');
  if(milestones.niflheim)playable.push('hrafn');
  if(milestones.hel)playable.push('sigrun');
  if(milestones.emberWatch)playable.push('ulf');
  if(milestones.gjoll)playable.push('nott');
  if(milestones.forge)playable.push('brokkr');
  if(milestones.einherjar)playable.push('mimir');
  return playable;
}

export function grantCharacterProtection(character:CharacterDefinition,health:{grantProtection(kind:ProtectionKind,units:number):number}):void {
  if(character.bone)health.grantProtection('bone',character.bone);
  if(character.spirit)health.grantProtection('spirit',character.spirit);
  if(character.cursed)health.grantProtection('cursed',character.cursed);
}
