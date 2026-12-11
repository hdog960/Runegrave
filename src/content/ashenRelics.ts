import type { CombatModifier, RelicDefinition, RelicHook, RelicRarity, RelicInk } from './relicRegistry.js';

type Form=RelicInk['form'];
const add=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'add',value});
const multiply=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'multiply',value});
const acquire=(effect:'heal'|'add-container'|'spirit'|'cursed'|'bone'|'bonus-silver',amount:number):RelicHook=>({event:'acquire',effect,amount});
const clear=(effect:'heal'|'spirit'|'cursed'|'bonus-silver',amount:number):RelicHook=>({event:'room-clear',effect,amount});
const coin=(amount:number):RelicHook=>({event:'collect-silver',effect:'bonus-silver',amount});

function rune(id:string,name:string,mark:string,form:Form,color:string,rarity:RelicRarity,effect:string,
  modifiers:readonly CombatModifier[],hooks:readonly RelicHook[]=[]):RelicDefinition {
  return {id,name,rune:mark,description:effect,quality:rarity==='rare'?4:rarity==='uncommon'?3:2,rarity,
    pools:['deep-rootvault','deep-hoard'],visuals:{crest:'wyrd-fang',pedestal:effect,custom:{form,color}},modifiers,hooks};
}

export const ASHEN_RELICS:readonly RelicDefinition[] = [
  rune('ember-torque','Ember Torque','ᚺ','torque','#ec9b68','common','Heavy shots, short reach',[add('damage',2),multiply('range',.72)]),
  rune('rime-compass','Rime Compass','ᚾ','compass','#b3dbec','common','Long shots, slower bolts',[multiply('range',1.55),multiply('speed',.72)]),
  rune('vow-knife','Vow Knife','ᛏ','knife','#e3c181','uncommon','Heavy push, deliberate fire',[add('damage',3),multiply('cooldown',1.42),multiply('knockback',1.28)]),
  rune('copper-skein','Copper Skein','ᛇ','skein','#d9a983','common','Rapid fire with less force',[multiply('cooldown',.67),multiply('damage',.7),multiply('knockback',.8)]),
  rune('wyvern-spur','Wyvern Spur','ᛉ','spur','#b4d99a','uncommon','Fast, forceful close shots',[multiply('speed',1.43),multiply('knockback',1.65),multiply('range',.72)]),
  rune('ember-lantern','Ember Lantern','ᛞ','lantern','#eca36e','common','A Spirit Heart now',[multiply('range',1.22)],[acquire('spirit',2)]),
  rune('night-pendant','Night Pendant','ᛈ','pendant','#c89acd','rare','Cursed protection each clear',[multiply('cooldown',1.2)],[acquire('cursed',2),clear('cursed',1)]),
  rune('iron-spindle','Iron Spindle','ᚹ','spindle','#b6bfca','common','Bone shell with slower shots',[multiply('speed',.86)],[acquire('bone',2)]),
  rune('waystone-pin','Waystone Pin','ᛒ','pin','#a3d2a8','common','Heal after clearing rooms',[multiply('knockback',.85)],[clear('heal',1)]),
  rune('saga-brooch','Saga Brooch','ᚱ','brooch','#e2c086','uncommon','Silver grows after each fight',[],[clear('bonus-silver',4)]),
  rune('twilight-crown','Twilight Crown','ᛟ','crown','#dbb4e7','rare','Mortal and Cursed protection',[multiply('cooldown',1.18)],[acquire('add-container',1),acquire('cursed',2)]),
  rune('longship-nail','Longship Nail','ᛚ','pin','#e2d2b5','common','Long, fast shots with light impact',[multiply('range',1.38),multiply('speed',1.20),multiply('damage',.84)]),
  rune('viper-buckle','Viper Buckle','ᛊ','brooch','#a7c18f','common','Quick shots push enemies back',[multiply('knockback',1.40),multiply('cooldown',.85),multiply('speed',.88)]),
  rune('mercy-chain','Mercy Chain','ᛖ','torque','#dec9cb','uncommon','Heal one Heart after each fight',[],[acquire('heal',3),clear('heal',2)]),
  rune('draugr-tooth','Draugr Tooth','ᚦ','spur','#cfc3aa','common','Gain Cursed protection now',[add('knockback',3)],[acquire('cursed',3)]),
  rune('forge-chime','Forge Chime','ᚲ','bell','#e4ae79','uncommon','Heavy blows, slower cadence',[add('damage',2),multiply('cooldown',1.26)],[clear('bonus-silver',2)]),
  rune('opal-seal','Opal Seal','ᚠ','compass','#abd9c8','common','Spiritual ward for quick shots',[multiply('cooldown',.91)],[acquire('spirit',3)]),
  rune('rusted-oath','Rusted Oath','ᚨ','knife','#d9977b','rare','Spend range for power',[add('damage',4),multiply('range',.57)],[acquire('bone',2)]),
  rune('seers-censer','Seer’s Censer','ᛜ','lantern','#c0acd8','rare','Gain a Spirit shard each clear',[multiply('damage',.86)],[clear('spirit',1)]),
  rune('shepherd-ring','Shepherd Ring','ᛗ','torque','#cbdc9a','common','Healing and reliable reach',[multiply('range',1.15)],[acquire('heal',4)]),
  rune('ash-trident','Ash Trident','ᛠ','spindle','#efa885','uncommon','Fast bolts with deep impact',[add('damage',1),multiply('speed',1.35),multiply('cooldown',1.15)]),
  rune('barrow-lute','Barrow Lute','ᛞ','skein','#b5a8dc','uncommon','Cursed ward and slower, harder blows',[add('damage',1),multiply('cooldown',1.15)],[clear('cursed',1)]),
  rune('gleaming-toll','Gleaming Toll','ᚷ','bell','#ebd595','common','Bonus silver on pickups',[multiply('damage',.9)],[coin(2)]),
  rune('hoarfrost-spike','Hoarfrost Spike','ᛝ','knife','#a3dbed','uncommon','Extreme force with slow projectiles',[multiply('knockback',1.95),multiply('speed',.68)]),
  rune('glimmer-horn','Glimmer Horn','ᚢ','spur','#b3cfe1','common','Short bursts and Spirit protection',[multiply('range',.79),multiply('cooldown',.79)],[acquire('spirit',1)]),
  rune('bloodroot-stud','Bloodroot Stud','ᛇ','pin','#e2a99c','uncommon','An extra Mortal container',[multiply('speed',.89)],[acquire('add-container',1)]),
  rune('skadis-whorl','Skadi’s Whorl','ᛊ','compass','#c5e0e8','rare','Bone and Spirit shelter',[multiply('knockback',1.26)],[acquire('bone',1),acquire('spirit',2)]),
  rune('funeral-thread','Funeral Thread','ᛖ','skein','#c9a1c8','uncommon','Cursed protection and touch healing',[],[acquire('cursed',2),acquire('heal',2)]),
  rune('smiths-wage','Smith’s Wage','ᚠ','pendant','#f1cf8b','common','Silver now and on every pickup',[],[acquire('bonus-silver',8),coin(1)]),
  rune('midnight-knot','Midnight Knot','ᛜ','crown','#b2a3df','rare','Fast, heavy shots with short reach',[add('damage',1),multiply('cooldown',.69),multiply('range',.69)],[clear('bonus-silver',1)])
];
