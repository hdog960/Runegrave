import type { RelicDefinition, RelicInk, RelicSource } from './relicRegistry.js';

type Effect=Partial<Pick<RelicDefinition,'infusions'|'projectiles'|'hooks'|'modifiers'>>;
const plus=(stat:'damage'|'speed'|'range',value:number)=>({stat,operation:'add' as const,value});
const scale=(stat:'cooldown'|'damage'|'range'|'knockback',value:number)=>({stat,operation:'multiply' as const,value});
const mod=(kind:NonNullable<RelicDefinition['projectiles']>[number]['kind'],amount=1)=>({kind,amount});
const element=(element:NonNullable<RelicDefinition['infusions']>[number]['element'],stacks=1)=>({element,stacks});
const after=(effect:'heal'|'spirit'|'cursed'|'bonus-silver',amount:number)=>({event:'room-clear' as const,effect,amount});
const now=(effect:'heal'|'add-container'|'spirit'|'cursed'|'bone'|'bonus-silver',amount:number)=>({event:'acquire' as const,effect,amount});

function bind(source:RelicSource,id:string,name:string,rune:string,form:RelicInk['form'],color:string,description:string,kit:Effect,
  quality=3):RelicDefinition {
  return {id,name,rune,description,quality,rarity:quality===4?'rare':'uncommon',pools:[source],
    visuals:{crest:'wyrd-fang',pedestal:description,custom:{form,color}},hooks:[],modifiers:[],...kit};
}

export const SYNERGY_RELICS:readonly RelicDefinition[]=[
  bind('boss','thunder-hearth','Thunder Hearth','ᛊ','brooch','#efd593','Burning Soulbolts arc to nearby enemies.',
    {infusions:[element('fire'),element('lightning')],modifiers:[scale('cooldown',1.2)]},4),
  bind('covenant','viper-wire','Viper Wire','ᚾ','skein','#bacb8c','Returning Soulbolts spread poison on both legs.',
    {infusions:[element('poison')],projectiles:[mod('return'),mod('pierce')],modifiers:[scale('range',.84)]}),
  bind('specialty','spark-compass','Spark Compass','ᚷ','compass','#e4d9a0','Weaker shots home in and chain lightning.',
    {infusions:[element('lightning')],projectiles:[mod('homing',2)],modifiers:[scale('damage',.79)]}),
  bind('treasure','hail-nail','Hail Nail','ᛁ','pin','#b3e1e4','Ricocheting Soulbolts chill enemies.',
    {infusions:[element('ice')],projectiles:[mod('bounce',2)]}),
  bind('shop','hunters-cord','Hunter’s Cord','ᚦ','torque','#e2a2a4','A wider spread leaves bleeding wounds.',
    {infusions:[element('bleed')],projectiles:[mod('multishot',2)],modifiers:[scale('range',.77)]}),
  bind('covenant','moon-tallow','Moon Tallow','ᛟ','lantern','#cac5f0','An instant beam leaves Spectral marks.',
    {infusions:[element('spectral')],projectiles:[mod('beam')],modifiers:[scale('cooldown',1.2)]},4),
  bind('treasure','mead-braid','Mead Braid','ᚲ','skein','#f2b185','Charge fire-infused shots and heal half a Heart on pickup.',
    {infusions:[element('fire',2)],projectiles:[mod('charge')],hooks:[now('heal',1)]}),
  bind('boss','hollow-rod','Hollow Rod','ᛏ','spindle','#c8c4e5','Piercing bolts place stronger Spectral marks.',
    {infusions:[element('spectral',2)],projectiles:[mod('pierce')],modifiers:[scale('knockback',.72)]}),
  bind('secret','widows-obol','Widow’s Obol','ᚠ','pendant','#d3d198','Poison foes and earn two silver after combat.',
    {infusions:[element('poison')],hooks:[after('bonus-silver',2)]}),
  bind('divine','chorus-seal','Chorus Seal','ᚹ','brooch','#e1bce4','Split shards can briefly pacify different foes.',
    {infusions:[element('charm')],projectiles:[mod('split')],modifiers:[scale('damage',.88)]},4),
  bind('treasure','white-ember','White Ember','ᛞ','bell','#f0cdc8','Chill foes while burning them and gain a Spirit shard.',
    {infusions:[element('ice'),element('fire')],hooks:[now('spirit',1)]}),
  bind('secret','adder-triskelion','Adder Triskelion','ᚨ','compass','#d8af82','Fire and poison arrive together to trigger combustion.',
    {infusions:[element('fire'),element('poison')],modifiers:[scale('cooldown',1.18)]},4),
  bind('specialty','glacial-conductor','Glacial Conductor','ᛉ','spindle','#b6dddd','Chill and lightning arrive together to shatter frost.',
    {infusions:[element('ice',2),element('lightning')],modifiers:[scale('range',.82)]},4),
  bind('divine','linden-oracle','Linden Oracle','ᛒ','pendant','#c8e0b1','Gain a Mortal container and heal on combat clears.',
    {hooks:[now('add-container',1),after('heal',1)],modifiers:[scale('cooldown',1.17)]}),
  bind('covenant','twin-barrow-keys','Twin Barrow Keys','ᛈ','knife','#d8b1bb','Gain Bone protection now and Cursed protection after combat.',
    {hooks:[now('bone',2),after('cursed',1)],modifiers:[scale('range',.85)]}),
  bind('shop','amber-sleigh','Amber Sleigh','ᚱ','pin','#ebcf9f','Returning shots can pacify foes on the way out and back.',
    {infusions:[element('charm')],projectiles:[mod('return'),mod('pierce')],modifiers:[plus('speed',35)]}),
  bind('boss','sky-sunder','Sky Sunder','ᚢ','knife','#f1c8b8','Cause bleeding and chain lightning with each bolt.',
    {infusions:[element('bleed',2),element('lightning')],modifiers:[scale('cooldown',1.23)]},4),
  bind('specialty','iron-wings','Iron Wings','ᛠ','crown','#d5c6ae','Fire a piercing spread with reduced damage per bolt.',
    {projectiles:[mod('multishot'),mod('pierce',2)],modifiers:[scale('damage',.83)]}),
  bind('divine','prism-of-dawn','Prism of Dawn','ᛋ','compass','#f3ddad','An instant beam splits into traveling sparks on impact.',
    {projectiles:[mod('beam'),mod('split')],modifiers:[scale('cooldown',1.24)]},4),
  bind('secret','barrow-hounds-jaw','Barrow Hound’s Jaw','ᚦ','torque','#d4baa8','Homing shots create two shards and apply Bleed.',
    {infusions:[element('bleed')],projectiles:[mod('homing'),mod('split')],modifiers:[plus('damage',.4)]}),
  bind('shop','restful-birch','Restful Birch','ᛗ','spindle','#d2dfb1','Gain a Spirit shard and half a Heart after each fight.',
    {hooks:[after('spirit',1),after('heal',1)],modifiers:[scale('range',.86)]})
];
