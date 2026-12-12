import type { RelicDefinition, RelicHook } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';
import { FORGED_RELIC_GENERATION } from './forgedActives.js';

const forge=(...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),eligibility:{minGeneration:FORGED_RELIC_GENERATION}});
type Reward=Extract<RelicHook,{event:'prop-break'|'chest-open'|'purchase'|'guardian-clear'|'clean-clear'}>;
const reward=(event:Reward['event'],effect:Reward['effect'],amount=1):Reward=>({event,effect,amount});

export const FORGED_RELICS:readonly RelicDefinition[]=[
  forge('heron-in-amber','Heron in Amber','secret','Soulbolts curve around nearby cover, then seek a foe.',{projectiles:[rune('orbit'),rune('homing')]}),
  forge('well-ring','Well Ring','treasure','Curving Soulbolts pierce one foe and travel farther.',{projectiles:[rune('orbit'),rune('pierce')],modifiers:[scale('range',1.13)]}),
  forge('titan-womens-spindle','Titan Woman’s Spindle','forge','Curving Soulbolts accumulate damage and return after an impact.',{projectiles:[rune('orbit'),rune('return')],modifiers:[add('damage',.52)]}),
  forge('weaver-of-bending-frost','Weaver of Bending Frost','boss','Soulbolts curve as they fly, splitting into Ice fragments on impact.',{projectiles:[rune('orbit'),rune('split')],infusions:[imbue('ice')]}),
  forge('wound-around-a-star','Wound Around a Star','light','Soulbolts curve, then hold their new heading with Lightning.',{projectiles:[rune('orbit')],infusions:[imbue('lightning')],modifiers:[scale('speed',1.10)]}),
  forge('suns-turned-bridle','Sun’s Turned Bridle','divine','Curved Fire Soulbolts ricochet off masonry.',{projectiles:[rune('orbit'),rune('bounce')],infusions:[imbue('fire')]}),
  forge('thorn-of-the-circular-path','Thorn of the Circular Path','growth','Curving Soulbolts poison foes. Restore half a Heart after combat.',{projectiles:[rune('orbit')],infusions:[imbue('poison')],hooks:[clear('heal',1)]}),
  forge('pressed-gold-loop','Pressed Gold Loop','shop','Curving Soulbolts. Each paid relic purchase mends half a Heart.',{projectiles:[rune('orbit')],hooks:[reward('purchase','heal')]}),

  forge('folded-beard-axe','Folded Beard Axe','forge','Replace Soulbolts with a close fan of cutting strikes.',{projectiles:[rune('cleave')],modifiers:[add('damage',.56)]}),
  forge('red-yew-cleft','Red Yew Cleft','growth','Cut nearby foes in a fan and inflict Bleed.',{projectiles:[rune('cleave')],infusions:[imbue('bleed',2)]}),
  forge('hill-ox-jaw','Hill Ox Jaw','miniboss','Close cutting strikes push foes back harder.',{projectiles:[rune('cleave')],modifiers:[scale('knockback',1.32)]}),
  forge('torn-plate-scythe','Torn Plate Scythe','gauntlet','A close fan of cutting strikes passes through an extra foe.',{projectiles:[rune('cleave'),rune('pierce')]}),
  forge('overwinter-iron','Overwinter Iron','boss','Ice cuts in a close fan. Guardian victories add Bone protection.',{projectiles:[rune('cleave')],infusions:[imbue('ice')],hooks:[reward('guardian-clear','bone')]}),
  forge('three-dancing-blades','Three Dancing Blades','specialty','Charged close attacks shoot a wider fan of strikes.',{projectiles:[rune('cleave'),rune('charge'),rune('multishot',3)]}),
  forge('hand-of-anvil-roots','Hand of Anvil Roots','covenant','A close fan of strikes with faster recovery.',{projectiles:[rune('cleave')],modifiers:[scale('cooldown',.86)]}),
  forge('serpent-razor','Serpent Razor','secret','A close fan splits into Poison bolts.',{projectiles:[rune('cleave'),rune('split')],infusions:[imbue('poison')]}),

  forge('moths-frost-votive','Moth’s Frost Votive','secret','A Rime Moth tracks wounded foes and chills them.',{familiar:'moth'}),
  forge('glacial-chrysalis','Glacial Chrysalis','light','A Rime Moth chills wounded foes. Seeking Soulbolts follow them.',{familiar:'moth',projectiles:[rune('homing')]}),
  forge('embroidered-larva','Embroidered Larva','divine','A Rime Moth joins you. Guardian victories add an Eternal half-Heart.',{familiar:'moth',hooks:[reward('guardian-clear','eternal')]}),
  forge('drum-of-the-boar','Drum of the Boar','forge','An Iron Boar charges two nearby foes and pushes them back.',{familiar:'boar'}),
  forge('gullinbursti-tusk','Gullinbursti Tusk','growth','An Iron Boar guards you. Breaking scenery earns two silver.',{familiar:'boar',hooks:[reward('prop-break','bonus-silver',2)]}),
  forge('riven-curb','Riven Curb','miniboss','An Iron Boar charges. Soulbolts build Bleed and knock foes farther back.',{familiar:'boar',infusions:[imbue('bleed')],modifiers:[scale('knockback',1.16)]}),
  forge('otters-river-stone','Otter’s River Stone','treasure','A Storm Otter attacks distant foes with Lightning.',{familiar:'otter'}),
  forge('otter-tackle','Otter Tackle','shop','A Storm Otter follows. Paid purchases add half a Golden Heart.',{familiar:'otter',hooks:[reward('purchase','golden')]}),
  forge('distants-bank','Distant Bank','covenant','A Storm Otter hunts distant foes. Soulbolts return to you.',{familiar:'otter',projectiles:[rune('return')]}),
  forge('brush-of-coal','Brush of Coal','wyrd','An Ember Fox singes the strongest visible foe.',{familiar:'fox'}),
  forge('tricky-fox-purse','Tricky Fox Purse','treasure','An Ember Fox joins you. Opening a chest earns two additional silver.',{familiar:'fox',hooks:[reward('chest-open','bonus-silver',2)]}),
  forge('foxglove-coal-scarf','Foxglove Coal Scarf','boss','An Ember Fox attacks the strongest foe. Soulbolts apply Poison.',{familiar:'fox',infusions:[imbue('poison')]}),

  forge('chalk-dust-remedy','Chalk Dust Remedy','secret','Breaking scenery heals half a Heart. Shots travel farther.',{hooks:[reward('prop-break','heal')],modifiers:[scale('range',1.08)]}),
  forge('murk-in-a-crate','Murk in a Crate','wyrd','Breaking scenery adds half a Rot Heart.',{hooks:[reward('prop-break','rot')]}),
  forge('iron-dust-poultice','Iron Dust Poultice','forge','Breaking scenery adds half a Bone Heart. Soulbolts hit harder.',{hooks:[reward('prop-break','bone')],modifiers:[add('damage',.37)]}),
  forge('breath-under-basalt','Breath under Basalt','miniboss','Breaking scenery grants Spirit protection and one silver.',{hooks:[reward('prop-break','spirit'),reward('prop-break','bonus-silver')]}),
  forge('veiled-deposit','Veiled Deposit','secret','Opening a chest grants half a Golden Heart.',{hooks:[reward('chest-open','golden')]}),
  forge('burial-casket-crown','Burial Casket Crown','treasure','Opening a chest grants two half-hearts of Cursed protection.',{hooks:[reward('chest-open','cursed',2)]}),
  forge('runewife-lockring','Runewife Lockring','divine','Opening a chest heals half a Heart and adds half an Oath Heart.',{hooks:[reward('chest-open','heal'),reward('chest-open','oath')]}),
  forge('medicine-in-the-hinge','Medicine in the Hinge','growth','Opening a chest heals one Heart. Soulbolts travel a little faster.',{hooks:[reward('chest-open','heal',2)],modifiers:[scale('speed',1.09)]}),
  forge('dust-motes-lesser-nails','Dust Mote’s Lesser Nails','gauntlet','Opening a chest adds half a Bone Heart. Soulbolts pierce a foe.',{hooks:[reward('chest-open','bone')],projectiles:[rune('pierce')]}),
  forge('keeping-the-keys','Keeping the Keys','shop','A paid purchase heals one Heart. Take two more silver from the next pile and every pile thereafter.',{hooks:[reward('purchase','heal',2),silver(2)]}),
  forge('shopkeepers-knot','Shopkeeper’s Knot','shop','A paid relic purchase refunds one silver and adds Spirit protection.',{hooks:[reward('purchase','bonus-silver'),reward('purchase','spirit')]}),
  forge('hungry-tally','Hungry Tally','covenant','A paid purchase adds half a Cursed Heart. Lightning strikes travel farther.',{hooks:[reward('purchase','cursed')],infusions:[imbue('lightning')],modifiers:[scale('range',1.13)]}),
  forge('altar-receipt','Altar Receipt','divine','A paid relic purchase grants half an Oath Heart.',{hooks:[reward('purchase','oath')]}),
  forge('merchant-funeral-wreath','Merchant Funeral Wreath','specialty','A paid relic purchase adds half a Rot Heart. Guardian victories pay two extra silver.',{hooks:[reward('purchase','rot'),reward('guardian-clear','bonus-silver',2)]}),
  forge('warden-silver-breath','Warden Silver Breath','boss','Defeating a guardian restores one Heart and earns three silver.',{hooks:[reward('guardian-clear','heal',2),reward('guardian-clear','bonus-silver',3)]}),
  forge('slain-shield-splinter','Slain Shield Splinter','miniboss','Defeating a guardian adds half a Bone Heart and half a Golden Heart.',{hooks:[reward('guardian-clear','bone'),reward('guardian-clear','golden')]}),
  forge('touch-of-the-final-thorn','Touch of the Final Thorn','growth','Defeating a guardian adds two Rot half-hearts. Soulbolts carry Poison.',{hooks:[reward('guardian-clear','rot',2)],infusions:[imbue('poison')]}),
  forge('last-hinge-plaque','Last Hinge Plaque','forge','Defeating a guardian earns four silver. Breaking scenery restores half a Heart.',{hooks:[reward('guardian-clear','bonus-silver',4),reward('prop-break','heal')]}),

  forge('enchanted-millstone','Enchanted Millstone','treasure','Curving rocks return with a stronger push.',{projectiles:[rune('orbit'),rune('return')],modifiers:[scale('knockback',1.22)]}),
  forge('sundial-under-water','Sundial under Water','light','Curved bolts Charm foes and fire a wider spread.',{projectiles:[rune('orbit'),rune('multishot')],infusions:[imbue('charm')]}),
  forge('bifrost-junction','Bifröst Junction','divine','Close Lightning cuts split. Gain a Spirit Heart when bound.',{projectiles:[rune('cleave'),rune('split')],infusions:[imbue('lightning')],hooks:[gain('spirit',2)]}),
  forge('ferum-heel','Ferum Heel','gauntlet','Cut nearby foes in a close Spectral fan, leaving a mark.',{projectiles:[rune('cleave')],infusions:[imbue('spectral',2)]}),
  forge('drift-ark','Drift Ark','wyrd','Defeating a guardian grants half an Eternal Heart. Soulbolts fire faster and carry Ice.',{infusions:[imbue('ice')],hooks:[reward('guardian-clear','eternal')],modifiers:[scale('cooldown',.94)]}),
  forge('vow-of-wood-and-fang','Vow of Wood and Fang','covenant','An Iron Boar charges. Opening a chest grants a Cursed Heart.',{familiar:'boar',hooks:[reward('chest-open','cursed',2)]}),
  forge('frost-hobble','Frost Hobble','specialty','A Rime Moth chills wounded foes. A charged close fan of cuts hits hard.',{familiar:'moth',projectiles:[rune('cleave'),rune('charge')]}),
  forge('flame-bearing-tail','Flame-Bearing Tail','secret','An Ember Fox hunts the strongest foe. Curving Soulbolts follow.',{familiar:'fox',projectiles:[rune('orbit')]}),
  forge('banners-of-the-bay','Banners of the Bay','boss','A Storm Otter strikes at range. Heal after a guardian victory.',{familiar:'otter',hooks:[reward('guardian-clear','heal')]}),
  forge('hum-of-the-compound-ring','Hum of the Compound Ring','forge','Each paid relic purchase earns a silver. Each chest adds half an Oath Heart.',{hooks:[reward('purchase','bonus-silver'),reward('chest-open','oath')]})
];
