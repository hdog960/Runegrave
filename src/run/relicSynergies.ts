import type { Infusion } from '../combat/elements.js';
import type { ProjectileModifier } from '../combat/projectileRules.js';
import type { CombatModifier, RelicHook, RelicId } from '../content/relicRegistry.js';

import { LAST_SAGA_SYNERGIES } from '../content/lastSagaSynergies.js';
import { FORGED_SYNERGIES } from '../content/forgedSynergies.js';

export type RelicSynergy=Readonly<{
  relics:readonly [RelicId,RelicId];name:string;description:string;
  infusions?:readonly Infusion[];projectiles?:readonly ProjectileModifier[];
  modifiers?:readonly CombatModifier[];
  hooks?:readonly Extract<RelicHook,{event:'room-clear'|'prop-break'|'chest-open'|'purchase'|'guardian-clear'|'clean-clear'}>[];
}>;

export const RELIC_SYNERGIES:readonly RelicSynergy[]=[
  {relics:['shade-loop','midnight-reflection'],name:'Shadow Crossing',description:'Returning bolts pierce another foe.',
    projectiles:[{kind:'pierce',amount:1}]},
  {relics:['brokkr-temper','bellows-nail'],name:'Bellows Return',description:'Temper adds a ricochet and a second Fire stack per impact.',
    projectiles:[{kind:'bounce',amount:1}],infusions:[{element:'fire',stacks:1}]},
  {relics:['mimirs-sight','oracle-stave'],name:'Many Eyes',description:'Seeking Soulbolts split on impact.',
    projectiles:[{kind:'split',amount:1}]},
  {relics:['kindled-sluice','ice-tine'],name:'Winter Steam',description:'Fire and Ice volleys pierce and carry Lightning.',
    projectiles:[{kind:'pierce',amount:1}],infusions:[{element:'lightning',stacks:1}]},
  {relics:['norns-hidden-coin','loom-clasp'],name:'Spent Thread',description:'Earn four extra silver after combat clears.',
    hooks:[{event:'room-clear',effect:'bonus-silver',amount:4}]},
  ...FORGED_SYNERGIES,
  ...LAST_SAGA_SYNERGIES
];

export function activeRelicSynergies(owned:ReadonlySet<RelicId>):RelicSynergy[] {
  return RELIC_SYNERGIES.filter(pair=>pair.relics.every(id=>owned.has(id)));
}
