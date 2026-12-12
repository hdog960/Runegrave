import type { Element } from '../combat/elements.js';
import type { ProjectileRule } from '../combat/projectileRules.js';
import type { CombatProfile } from '../combat/soulbolts.js';
import type { ProtectionKind } from '../health/protection.js';

export const TALISMAN_GENERATION=38;
export type TalismanSource='battle'|'guardian'|'hoard'|'hidden';
export type TalismanTrigger='battle'|'guardian'|'chest'|'prop';
export type TalismanEffect=
  | Readonly<{kind:'pickup';resource:'silver'|'heal';amount:number}>
  | Readonly<{kind:'income'|'mend';trigger:TalismanTrigger;amount:number}>
  | Readonly<{kind:'protection';trigger:TalismanTrigger;heart:ProtectionKind;amount:number}>
  | Readonly<{kind:'supply';trigger:TalismanTrigger;supply:'key'|'bomb';amount:number}>
  | Readonly<{kind:'discount';venue:'shop'|'forge'|'shrine';amount:number}>
  | Readonly<{kind:'infusion';element:Element}>
  | Readonly<{kind:'projectile';rule:ProjectileRule}>
  | Readonly<{kind:'stat';stat:keyof CombatProfile;multiplier:number}>;
type Definition=Readonly<{name:string;rune:string;color:string;source?:TalismanSource;
  minGeneration:number;effects:readonly TalismanEffect[];description:string}>;

const chanceSources:Record<TalismanSource,{rune:string;color:string}> = {
  battle:{rune:'ᛏ',color:'#cfada0'},
  guardian:{rune:'ᛉ',color:'#c4bbb1'},
  hoard:{rune:'ᚠ',color:'#e7ca83'},
  hidden:{rune:'ᚹ',color:'#b8add2'}
};
const triggerLabels:Record<TalismanTrigger,string>={
  battle:'after a regular battle',guardian:'after defeating a guardian',chest:'on opening a chest',prop:'on breaking scenery'
};
const statLabels:Record<keyof CombatProfile,string>={
  cooldown:'attack recovery',damage:'damage',knockback:'knockback',range:'range',speed:'projectile speed'
};
const titles=(value:string)=>value.charAt(0).toUpperCase()+value.slice(1);
function describe(effect:TalismanEffect):string {
  switch(effect.kind){
    case 'pickup':return effect.resource==='heal'?`Restore ${effect.amount/2} extra Heart from a healing pickup`:
      `Collect ${effect.amount} extra silver per pile`;
    case 'income':return `Earn ${effect.amount} silver ${triggerLabels[effect.trigger]}`;
    case 'mend':return `Restore ${effect.amount/2} Heart ${triggerLabels[effect.trigger]}`;
    case 'supply':return `Find ${effect.amount} ${effect.supply} ${triggerLabels[effect.trigger]}`;
    case 'protection':return `Gain ${effect.amount/2} ${titles(effect.heart)} Heart ${triggerLabels[effect.trigger]}`;
    case 'discount':return `Relic offers cost ${effect.amount} silver less at the ${effect.venue}`;
    case 'infusion':return `Soulbolts apply ${titles(effect.element)}`;
    case 'projectile':return `Grant ${titles(effect.rule)} to Soulbolts`;
    case 'stat':return `${Math.round(Math.abs(effect.multiplier-1)*100)}% ${effect.multiplier<1?'less':'more'} ${statLabels[effect.stat]}`;
  }
}
const talisman=(name:string,source:TalismanSource,...effects:TalismanEffect[]):Definition=>({
  name,...chanceSources[source],source,minGeneration:TALISMAN_GENERATION,effects,
  description:effects.map(describe).join('. ')+'.'
});
const silver=(trigger:TalismanTrigger,amount=1):TalismanEffect=>({kind:'income',trigger,amount});
const mend=(trigger:TalismanTrigger,amount=1):TalismanEffect=>({kind:'mend',trigger,amount});
const shell=(trigger:TalismanTrigger,heart:ProtectionKind,amount=1):TalismanEffect=>({kind:'protection',trigger,heart,amount});
const supply=(trigger:TalismanTrigger,item:'key'|'bomb'):TalismanEffect=>({kind:'supply',trigger,supply:item,amount:1});
const bargain=(venue:'shop'|'forge'|'shrine',amount=1):TalismanEffect=>({kind:'discount',venue,amount});
const element=(value:Element):TalismanEffect=>({kind:'infusion',element:value});
const bolt=(rule:ProjectileRule):TalismanEffect=>({kind:'projectile',rule});
const stat=(value:keyof CombatProfile,multiplier:number):TalismanEffect=>({kind:'stat',stat:value,multiplier});

export const TALISMANS:Readonly<Record<string,Definition>>={
  'gilt-thread':{name:'Gilt Thread',rune:'ᚠ',color:'#e6cc86',minGeneration:1,
    effects:[{kind:'pickup',resource:'silver',amount:2}],description:'Collect two extra silver per pile.'},
  'balm-pin':{name:'Balm Pin',rune:'ᛒ',color:'#b3d49d',minGeneration:1,
    effects:[{kind:'pickup',resource:'heal',amount:1}],description:'Restore half a Heart more from a healing pickup.'},
  'ash-signet':talisman('Ash Signet','battle',element('fire'),silver('prop')),
  'wardens-cord':talisman('Warden’s Cord','guardian',shell('guardian','bone'),stat('knockback',1.10)),
  'trade-token':talisman('Trade Token','hoard',bargain('shop',2),supply('chest','key')),
  'long-spring':talisman('Long Spring','hidden',bolt('return'),stat('range',1.17)),
  'furnace-tassel':talisman('Furnace Tassel','guardian',element('fire'),stat('range',1.12)),
  'ember-notch':talisman('Ember Notch','hidden',element('fire'),stat('speed',1.14)),
  'copper-tinder':talisman('Copper Tinder','hoard',element('fire'),bargain('forge')),
  'blackened-fibula':talisman('Blackened Fibula','battle',element('fire'),mend('battle')),
  'coal-amulet':talisman('Coal Amulet','hidden',element('fire'),shell('chest','rot')),
  'kiln-moon':talisman('Kiln Moon','guardian',element('fire'),supply('guardian','bomb')),
  'flame-spoke':talisman('Flame Spoke','battle',element('fire'),stat('knockback',1.18)),
  'smolder-bead':talisman('Smolder Bead','hoard',element('fire'),silver('chest')),
  'ironspark-eye':talisman('Ironspark Eye','guardian',element('fire'),bolt('return')),

  'rime-scallop':talisman('Rime Scallop','hoard',element('ice'),mend('chest')),
  'slipstone-loop':talisman('Slipstone Loop','battle',element('ice'),stat('cooldown',.91)),
  'three-fingers-of-frost':talisman('Three Fingers of Frost','guardian',element('ice'),shell('guardian','oath')),
  'frost-ropes':talisman('Frost Ropes','hidden',element('ice'),bolt('pierce')),
  'icicle-rivet':talisman('Icicle Rivet','battle',element('ice'),stat('damage',1.09)),
  'snow-stopper':talisman('Snow Stopper','hidden',element('ice'),supply('prop','bomb')),
  'winter-house-seal':talisman('Winter House Seal','hoard',element('ice'),bargain('shop')),
  'sleet-harbor':talisman('Sleet Harbor','guardian',element('ice'),silver('guardian',2)),
  'calving-plate':talisman('Calving Plate','battle',element('ice'),stat('knockback',1.22)),
  'cold-mirror-clasp':talisman('Cold Mirror Clasp','hidden',element('ice'),bolt('bounce')),

  'snake-bitten-ring':talisman('Snake-Bitten Ring','battle',element('poison'),stat('range',1.13)),
  'adder-writ':talisman('Adder Writ','hoard',element('poison'),bargain('shrine')),
  'moss-vial-seal':talisman('Moss Vial Seal','hidden',element('poison'),stat('cooldown',.90)),
  'hemlock-whorl':talisman('Hemlock Whorl','guardian',element('poison'),shell('guardian','cursed')),
  'toad-sigillary':talisman('Toad Sigillary','hoard',element('poison'),supply('chest','bomb')),
  'asp-tooth-clip':talisman('Asp Tooth Clip','battle',element('poison'),bolt('pierce')),
  'sprig-in-silver':talisman('Sprig in Silver','hidden',element('poison'),silver('prop')),
  'foxglove-chime':talisman('Foxglove Chime','battle',element('poison'),mend('battle')),
  'mire-teardrop':talisman('Mire Teardrop','guardian',element('poison'),stat('knockback',1.16)),
  'bog-candle-hook':talisman('Bog Candle Hook','hoard',element('poison'),bolt('homing')),

  'red-quill-pin':talisman('Red Quill Pin','hidden',element('bleed'),bolt('return')),
  'ring-of-the-wounded-lark':talisman('Ring of the Wounded Lark','battle',element('bleed'),mend('battle')),
  'spear-wife-broach':talisman('Spear-Wife Broach','guardian',element('bleed'),stat('damage',1.12)),
  'rosebone-splinter':talisman('Rosebone Splinter','hoard',element('bleed'),shell('chest','bone')),
  'boars-biting-saddle':talisman('Boar’s Biting Saddle','battle',element('bleed'),stat('speed',1.16)),
  'blood-letter-chain':talisman('Blood-Letter Chain','guardian',element('bleed'),silver('guardian',3)),
  'carmine-edging':talisman('Carmine Edging','hidden',element('bleed'),bolt('split')),
  'leechkeepers-wreath':talisman('Leechkeeper’s Wreath','hoard',element('bleed'),mend('chest')),
  'gore-latch':talisman('Gore Latch','hidden',element('bleed'),supply('prop','key')),
  'tornu-prong':talisman('Tornu Prong','battle',element('bleed'),stat('cooldown',.92)),

  'rod-of-far-thunder':talisman('Rod of Far Thunder','battle',element('lightning'),stat('range',1.11)),
  'goats-hoof-link':talisman('Goat’s Hoof Link','guardian',element('lightning'),shell('guardian','bone')),
  'bright-tongue':talisman('Bright Tongue','hoard',element('lightning'),bargain('forge')),
  'cyclone-knob':talisman('Cyclone Knob','hidden',element('lightning'),bolt('charge')),
  'dry-storm-carving':talisman('Dry Storm Carving','battle',element('lightning'),stat('cooldown',.88)),
  'split-ash-pendant':talisman('Split Ash Pendant','guardian',element('lightning'),silver('guardian',2)),
  'aegirs-lightning-rod':talisman('Ægir’s Lightning Rod','hoard',element('lightning'),stat('knockback',1.20)),
  'anvil-in-the-clouds':talisman('Anvil in the Clouds','hidden',element('lightning'),supply('prop','bomb')),
  'blue-heel-strap':talisman('Blue Heel Strap','battle',element('lightning'),bolt('homing')),
  'rushing-weather-vane':talisman('Rushing Weather Vane','hidden',element('lightning'),stat('speed',1.17)),

  'freyr-hair-knot':talisman('Freyr’s Hair Knot','battle',element('charm'),stat('speed',1.10)),
  'kiss-of-spring':talisman('Kiss of Spring','guardian',element('charm'),mend('guardian',2)),
  'guests-wrought-rose':talisman('Guest’s Wrought Rose','hoard',element('charm'),bargain('shop')),
  'pipe-of-cinders':talisman('Pipe of Cinders','hidden',element('charm'),supply('prop','key')),
  'hushbell-brooch':talisman('Hushbell Brooch','battle',element('charm'),stat('damage',1.11)),
  'raven-feast-cup':talisman('Raven Feast Cup','guardian',element('charm'),silver('guardian',3)),
  'foundling-leaf':talisman('Foundling Leaf','hoard',element('charm'),shell('chest','spirit')),
  'enticing-shawl':talisman('Enticing Shawl','hidden',element('charm'),bolt('homing')),
  'fiddlers-favor':talisman('Fiddler’s Favor','battle',element('charm'),silver('battle')),
  'apple-of-kindred':talisman('Apple of Kindred','hoard',element('charm'),bargain('shrine')),

  'shroud-needle':talisman('Shroud Needle','battle',element('spectral'),stat('range',1.15)),
  'coffin-iris':talisman('Coffin Iris','guardian',element('spectral'),shell('guardian','eternal')),
  'widows-bobbin':talisman('Widow’s Bobbin','hoard',element('spectral'),silver('chest')),
  'silent-cast':talisman('Silent Cast','hidden',element('spectral'),bolt('beam')),
  'bone-whistle-chain':talisman('Bone Whistle Chain','battle',element('spectral'),stat('cooldown',.93)),
  'key-of-lost-companions':talisman('Key of Lost Companions','guardian',element('spectral'),supply('guardian','key')),
  'river-of-wax':talisman('River of Wax','hoard',element('spectral'),bargain('shrine')),
  'nights-eyelet':talisman('Night’s Eyelet','hidden',element('spectral'),mend('prop')),
  'grave-mark-chain':talisman('Grave Mark Chain','battle',element('spectral'),shell('battle','rot')),
  'tarnished-death-coin':talisman('Tarnished Death Coin','guardian',element('spectral'),stat('damage',1.11)),

  'straighter-soul':talisman('Straighter Soul','battle',bolt('pierce'),stat('speed',1.15)),
  'red-marrow-dart':talisman('Red Marrow Dart','guardian',bolt('pierce'),shell('guardian','rot')),
  'glass-auger':talisman('Glass Auger','hoard',bolt('pierce'),bargain('forge')),
  'deep-hinge-bit':talisman('Deep Hinge Bit','hidden',bolt('pierce'),supply('prop','key')),
  'seam-ripper-foil':talisman('Seam Ripper Foil','battle',bolt('pierce'),stat('cooldown',.91)),
  'brass-splintercap':talisman('Brass Splintercap','guardian',bolt('bounce'),mend('guardian',2)),
  'eightfold-faceted-ear':talisman('Eightfold Faceted Ear','hoard',bolt('bounce'),silver('chest',2)),
  'knot-of-the-looping-trail':talisman('Knot of the Looping Trail','hidden',bolt('bounce'),stat('range',1.16)),
  'houndsball-brooch':talisman('Houndsball Brooch','battle',bolt('bounce'),stat('knockback',1.20)),
  'pendulum-of-the-pit':talisman('Pendulum of the Pit','guardian',bolt('bounce'),shell('guardian','bone')),

  'gatherers-arm-ring':talisman('Gatherer’s Arm Ring','hoard',bolt('return'),bargain('shop')),
  'looped-sword-hand':talisman('Looped Sword Hand','battle',bolt('return'),stat('damage',1.10)),
  'backwash-pin':talisman('Backwash Pin','guardian',bolt('return'),supply('guardian','bomb')),
  'evening-tern':talisman('Evening Tern','hidden',bolt('return'),shell('prop','spirit')),
  'herons-snare':talisman('Heron’s Snare','battle',bolt('homing'),stat('cooldown',.88)),
  'vision-of-the-sailing-star':talisman('Vision of the Sailing Star','guardian',bolt('homing'),mend('guardian',2)),
  'kinship-ribbon':talisman('Kinship Ribbon','hoard',bolt('homing'),shell('chest','oath')),
  'narrows-chart':talisman('Narrows Chart','hidden',bolt('homing'),supply('prop','bomb')),
  'soul-shear-plait':talisman('Soul Shear Plait','battle',bolt('split'),stat('speed',1.14)),
  'splitter-skeg':talisman('Splitter Skeg','guardian',bolt('split'),shell('guardian','cursed')),

  'wooden-forked-crown':talisman('Wooden Forked Crown','hoard',bolt('split'),supply('chest','key')),
  'two-tail-fee':talisman('Two-Tail Fee','hidden',bolt('split'),silver('prop')),
  'finger-of-glass':talisman('Finger of Glass','battle',bolt('beam'),stat('range',1.12)),
  'needle-of-judgment':talisman('Needle of Judgment','guardian',bolt('beam'),stat('damage',1.10)),
  'waxed-mirror-edge':talisman('Waxed Mirror Edge','hoard',bolt('beam'),bargain('shrine')),
  'pierced-lantern-slide':talisman('Pierced Lantern Slide','hidden',bolt('beam'),supply('prop','bomb')),
  'husks-ring-of-vigil':talisman('Husk’s Ring of Vigil','battle',bolt('charge'),stat('knockback',1.22)),
  'coil-spring-ferrule':talisman('Coil Spring Ferrule','guardian',bolt('charge'),mend('guardian',2)),
  'vigil-claim-writ':talisman('Vigil Claim Writ','hoard',bolt('charge'),silver('chest',2)),
  'pull-of-the-tide':talisman('Pull of the Tide','hidden',bolt('charge'),stat('range',1.17)),

  'storm-fletchers-band':talisman('Storm Fletcher’s Band','battle',bolt('multishot'),stat('speed',1.16)),
  'sail-of-the-longshot':talisman('Sail of the Longshot','guardian',bolt('multishot'),stat('range',1.12)),
  'votive-tripod':talisman('Votive Tripod','hoard',bolt('multishot'),shell('chest','spirit')),
  'threaded-fan-clasp':talisman('Threaded Fan Clasp','hidden',bolt('multishot'),supply('prop','key')),
  'black-purses-kiss':talisman('Black Purse’s Kiss','battle',silver('battle'),bargain('shop')),
  'gold-pemble':talisman('Gold Pemble','guardian',silver('guardian',3),shell('guardian','golden')),
  'seal-of-the-full-chest':talisman('Seal of the Full Chest','hoard',silver('chest',2),supply('chest','key')),
  'chisellers-wage':talisman('Chiseller’s Wage','hidden',silver('prop',2),supply('prop','bomb')),
  'aett-market-braid':talisman('Ætt Market Braid','hoard',bargain('shop'),bargain('forge')),
  'vespers-favor':talisman('Vesper’s Favor','hidden',bargain('shrine'),mend('prop')),

  'battered-girder':talisman('Battered Girder','battle',supply('prop','bomb'),stat('knockback',1.15)),
  'ruin-counting-bead':talisman('Ruin Counting Bead','guardian',silver('guardian',2),supply('guardian','key')),
  'silversmiths-tongues':talisman('Silversmith’s Tongues','hoard',silver('chest',2),bargain('forge')),
  'mason-waist-rope':talisman('Mason Waist Rope','hidden',supply('prop','key'),shell('prop','bone')),
  'iron-receipt-ring':talisman('Iron Receipt Ring','battle',bargain('forge'),silver('battle')),
  'gallows-healing-pin':talisman('Gallows Healing Pin','guardian',mend('guardian',2),shell('guardian','cursed')),
  'broth-oath-chain':talisman('Broth Oath Chain','hoard',mend('chest'),shell('chest','oath')),
  'crawlway-trinket':talisman('Crawlway Trinket','hidden',supply('prop','bomb'),mend('prop')),
  'scar-over-scar':talisman('Scar Over Scar','battle',mend('battle'),stat('speed',1.12)),
  'stitch-in-the-storm':talisman('Stitch in the Storm','guardian',mend('guardian',2),stat('cooldown',.91)),

  'pale-flag-knot':talisman('Pale Flag Knot','battle',shell('battle','spirit'),stat('range',1.12)),
  'gold-brace-clasp':talisman('Gold Brace Clasp','guardian',shell('guardian','golden'),stat('damage',1.11)),
  'hoarder-slow-breath':talisman('Hoarder’s Slow Breath','hoard',shell('chest','spirit'),bargain('shop')),
  'chalk-luck-loop':talisman('Chalk Luck Loop','hidden',shell('prop','golden'),bargain('shrine')),
  'rootbark-plate':talisman('Rootbark Plate','battle',shell('battle','bone'),stat('knockback',1.14)),
  'treason-mourning-buckle':talisman('Treason Mourning Buckle','guardian',shell('guardian','rot'),supply('guardian','bomb')),
  'bone-pearl-chain':talisman('Bone Pearl Chain','hoard',shell('chest','bone'),silver('chest',2)),
  'split-oath-agate':talisman('Split Oath Agate','hidden',shell('prop','oath'),silver('prop')),
  'wyrm-urchin':talisman('Wyrm Urchin','battle',shell('battle','rot'),stat('cooldown',.92)),
  'silver-at-the-stair':talisman('Silver at the Stair','guardian',shell('guardian','eternal'),silver('guardian',2)),

  'menders-lode':talisman('Mender’s Lode','hoard',mend('chest'),bargain('shrine')),
  'bitter-lamp-fringe':talisman('Bitter Lamp Fringe','hidden',shell('prop','cursed'),stat('speed',1.15)),
  'runner-of-thin-rails':talisman('Runner of Thin Rails','battle',stat('speed',1.14),stat('range',1.12)),
  'keeper-of-the-house-key':talisman('Keeper of the House Key','guardian',supply('guardian','key'),bargain('shop')),
  'grave-shale-loop':talisman('Grave Shale Loop','hoard',supply('chest','bomb'),shell('chest','rot')),
  'feast-father-ring':talisman('Feast-Father Ring','hoard',mend('chest'),silver('guardian',2)),
  'cage-of-echoes':talisman('Cage of Echoes','hidden',bolt('return'),element('spectral')),
  'vermillion-vantage':talisman('Vermillion Vantage','battle',stat('range',1.13),stat('damage',1.10)),
  'mantle-of-the-rimed-crow':talisman('Mantle of the Rimed Crow','guardian',element('ice'),mend('guardian',2)),
  'bronze-scale-tag':talisman('Bronze Scale Tag','hoard',bargain('shop'),shell('chest','golden')),
  'spare-string-writ':talisman('Spare String Writ','hidden',supply('prop','key'),stat('cooldown',.90)),
  'oath-reeve-seal':talisman('Oath Reeve Seal','battle',shell('battle','oath'),stat('knockback',1.15)),
  'scored-dawn-plate':talisman('Scored Dawn Plate','guardian',stat('speed',1.14),shell('guardian','spirit')),
  'brokers-grave-charm':talisman('Broker’s Grave Charm','hoard',mend('chest'),bargain('shop')),
  'tallow-stone-pen':talisman('Tallow Stone Pen','hidden',mend('prop'),silver('prop',2))
};
export const isTalisman=(id:unknown):id is string=>typeof id==='string'&&Object.hasOwn(TALISMANS,id);
