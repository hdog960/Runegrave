import type { Infusion } from '../combat/elements.js';
import type { CombatModifier, RelicDefinition, RelicInk, RelicSource } from './relicRegistry.js';

function infused(pool:RelicSource,id:string,name:string,rune:string,custom:RelicInk,infusion:Infusion,
  description:string,modifiers:readonly CombatModifier[]=[]):RelicDefinition {
  return {id,name,rune,description,quality:3,rarity:'uncommon',pools:[pool],visuals:{crest:'wyrd-fang',custom,pedestal:description},
    modifiers,hooks:[],infusions:[infusion]};
}
export const ELEMENTAL_RELICS:readonly RelicDefinition[]=[
  infused('treasure','funeral-pyre','First Funeral Pyre','ᚲ',{form:'lantern',color:'#f0a15f'},
    {element:'fire',stacks:1},'Soulbolts ignite enemies and can combust poison.'),
  infused('secret','nidhoggs-tooth','Níðhöggr’s Tooth','ᚾ',{form:'spur',color:'#b7d38a'},
    {element:'poison',stacks:1},'Soulbolts apply stacking poison.'),
  infused('shop','rimethreads-spindle','Rimethread Spindle','ᛁ',{form:'spindle',color:'#98d6f1'},
    {element:'ice',stacks:1},'Soulbolts chill and slow enemies.'),
  infused('boss','fenrirs-milk-fang','Fenrir’s Milk Fang','ᚦ',{form:'knife',color:'#e79a9e'},
    {element:'bleed',stacks:1},'Soulbolts cause bleeding that harms moving enemies.'),
  infused('specialty','thors-broken-hammer','Thor’s Broken Hammer','ᛊ',{form:'bell',color:'#f5db96'},
    {element:'lightning',stacks:1},'Soulbolts arc to nearby enemies and shatter frost.'),
  infused('divine','freyjas-amber-tear','Freyja’s Amber Tear','ᚹ',{form:'pendant',color:'#e7b5e7'},
    {element:'charm',stacks:1},'Soulbolts briefly pacify regular enemies.'),
  infused('covenant','hel-glass','Hel Glass','ᛟ',{form:'compass',color:'#b8b5f5'},
    {element:'spectral',stacks:1},'Soulbolts leave a mark that strengthens the next hit.',
    [{stat:'cooldown',operation:'multiply',value:1.08}])
];
