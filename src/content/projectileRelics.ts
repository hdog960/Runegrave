import type { ProjectileModifier } from '../combat/projectileRules.js';
import type { CombatModifier, RelicDefinition, RelicInk, RelicSource } from './relicRegistry.js';

function craft(source:RelicSource,id:string,name:string,rune:string,custom:RelicInk,description:string,
  projectiles:readonly ProjectileModifier[],modifiers:readonly CombatModifier[]=[]):RelicDefinition {
  return {id,name,rune,description,quality:4,rarity:'uncommon',pools:[source],visuals:{crest:'wyrd-fang',custom,pedestal:description},
    hooks:[],modifiers,projectiles};
}

export const PROJECTILE_RELICS:readonly RelicDefinition[]=[
  craft('specialty','ravens-needle','Raven’s Needle','ᚷ',{form:'pin',color:'#c9dbd5'},'Soulbolts turn toward nearby visible enemies.',
    [{kind:'homing',amount:2}]),
  craft('boss','splinter-of-gungnir','Splinter of Gungnir','ᛏ',{form:'knife',color:'#efe2b5'},'Soulbolts pierce one enemy and turn toward another.',
    [{kind:'pierce',amount:1},{kind:'homing',amount:1}]),
  craft('treasure','dwarven-ricochet','Dwarven Ricochet','ᚱ',{form:'bell',color:'#d2b38d'},'Soulbolts bounce twice on stone.',
    [{kind:'bounce',amount:2}],[{stat:'range',operation:'multiply',value:1.24}]),
  craft('covenant','jormungandrs-scale','Jörmungandr’s Scale','ᛇ',{form:'brooch',color:'#a3c49e'},'Soulbolts pierce and return to you. They can strike again on return.',
    [{kind:'return',amount:1},{kind:'pierce',amount:1}]),
  craft('shop','sun-wheel-clasp','Sun-Wheel Clasp','ᛊ',{form:'compass',color:'#f2ca87'},'Hold fire to charge. Release to loose a stronger Soulbolt.',
    [{kind:'charge',amount:1}]),
  craft('secret','broken-bifrost','Broken Bifröst','ᛞ',{form:'crown',color:'#c9b6e4'},'Soulbolts split once on impact. The shards carry your elements.',
    [{kind:'split',amount:1}]),
  craft('divine','sun-thread','Sun Thread','ᚲ',{form:'skein',color:'#f4d4a3'},'Soulbolts become instant beams that stop at obstacles.',
    [{kind:'beam',amount:1}],[{stat:'cooldown',operation:'multiply',value:1.32}]),
  craft('shop','oath-fan','Oath Fan','ᛉ',{form:'spur',color:'#b0dbc5'},'Fire an extra Soulbolt alongside the first.',
    [{kind:'multishot',amount:1}],[{stat:'damage',operation:'multiply',value:.84}])
];
