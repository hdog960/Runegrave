import type { RelicDefinition, RelicHook } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';

export const LAST_SAGA_GENERATION=40;
type Reward=Extract<RelicHook,{event:'prop-break'|'chest-open'|'purchase'|'guardian-clear'|'clean-clear'}>;
const reward=(event:Reward['event'],effect:Reward['effect'],amount=1):Reward=>({event,effect,amount});
const heirloom=(...spec:Parameters<typeof relic>):RelicDefinition=>({
  ...relic(...spec),eligibility:{minGeneration:LAST_SAGA_GENERATION}
});

const heirlooms:readonly RelicDefinition[]=[
  heirloom('stone-of-broken-suns','Stone of Broken Suns','forge','Soulbolts burst on impact, sending Fire through the first target.',{projectiles:[rune('burst')],infusions:[imbue('fire')]}),
  heirloom('drum-of-collapsing-walls','Drum of Collapsing Walls','gauntlet','Soulbolts create a larger shock burst and have stronger knockback.',{projectiles:[rune('burst',2)],modifiers:[scale('knockback',1.18)]}),
  heirloom('ring-of-stirring-ashes','Ring of Stirring Ashes','secret','Arcing shots burst once at their first impact.',{projectiles:[rune('orbit'),rune('burst')]}),
  heirloom('ocean-under-iron','Ocean under Iron','boss','A brief close cleave creates a shock burst on hit.',{projectiles:[rune('cleave'),rune('burst')]}),
  heirloom('hollow-amber-heart','Hollow Amber Heart','covenant','Split Soulbolts burst against their first target. Gain half an Oath Heart after an unwounded fight.',{projectiles:[rune('split'),rune('burst')],hooks:[reward('clean-clear','oath')]}),
  heirloom('scorched-snowshoe','Scorched Snowshoe','growth','Soulbolts burst on impact and apply Ice to the main target.',{projectiles:[rune('burst')],infusions:[imbue('ice',2)]}),
  heirloom('hanged-thorn-globe','Hanged Thorn Globe','miniboss','A larger burst and fast Poison Soulbolts control a close crowd.',{projectiles:[rune('burst',2)],infusions:[imbue('poison')],modifiers:[scale('cooldown',.96)]}),
  heirloom('shards-of-quiet-ink','Shards of Quiet Ink','light','Spectral Soulbolts burst and split once on impact.',{projectiles:[rune('burst'),rune('split')],infusions:[imbue('spectral')]}),
  heirloom('clapper-of-red-rain','Clapper of Red Rain','wyrd','Charged shots burst and inflict Bleed on direct hits.',{projectiles:[rune('charge'),rune('burst')],infusions:[imbue('bleed',2)]}),
  heirloom('returning-ember-seal','Returning Ember Seal','treasure','Returning Soulbolts release a wide burst once and travel farther.',{projectiles:[rune('return'),rune('burst',2)],modifiers:[scale('range',1.14)]}),

  heirloom('markets-double-eye','Market’s Double Eye','shop','Raise the chance of rare offerings and pay two less silver for relics.',{economy:{fortune:2,discount:2}}),
  heirloom('blind-reeve-tally','Blind Reeve Tally','covenant','Paid relics cost three less silver. An unwounded fight earns one silver.',{economy:{discount:3},hooks:[reward('clean-clear','bonus-silver')]}),
  heirloom('raven-in-the-margins','Raven in the Margins','treasure','Raise the chance of rare offerings. A Knot Raven marks nearby foes.',{economy:{fortune:2},familiar:'raven'}),
  heirloom('fates-imbalance','Fate’s Imbalance','wyrd','Greatly raise the chance of rare offerings.',{economy:{fortune:4}},4),
  heirloom('hook-of-sensible-terms','Hook of Sensible Terms','forge','Paid relics cost two less silver and Soulbolts ricochet.',{economy:{discount:2},projectiles:[rune('bounce')]}),
  heirloom('hearts-in-the-till','Hearts in the Till','shop','Paid relics cost one less silver and heal one Heart.',{economy:{discount:1},hooks:[reward('purchase','heal',2)]}),
  heirloom('midwife-account-pin','Midwife Account Pin','growth','Raise the chance of rare offerings. Opening chests gives Spirit protection.',{economy:{fortune:2},hooks:[reward('chest-open','spirit')]}),
  heirloom('lost-mark-of-auction','Lost Mark of Auction','secret','Discount every paid relic and gain two more silver per pile.',{economy:{discount:1},hooks:[silver(2)]}),
  heirloom('candlescale-writ','Candlescale Writ','divine','Raise the chance of rare offerings and grant an Eternal half-Heart after guardian victories.',{economy:{fortune:1},hooks:[reward('guardian-clear','eternal')]}),
  heirloom('rune-of-the-rich-vein','Rune of the Rich Vein','miniboss','Raise the chance of rare offerings. Breaking scenery earns three silver.',{economy:{fortune:2},hooks:[reward('prop-break','bonus-silver',3)]}),

  heirloom('unstruck-accord','Unstruck Accord','covenant','An unwounded fight grants one Oath Heart.',{hooks:[reward('clean-clear','oath',2)]}),
  heirloom('quiet-before-dawn','Quiet before Dawn','light','An unwounded fight grants Spirit protection. Soulbolts apply Charm.',{hooks:[reward('clean-clear','spirit')],infusions:[imbue('charm')]}),
  heirloom('white-untorn-ribbon','White Untorn Ribbon','divine','An unwounded fight heals one Heart and grants half a Golden Heart.',{hooks:[reward('clean-clear','heal',2),reward('clean-clear','golden')]}),
  heirloom('greenwood-vigil','Greenwood Vigil','growth','An unwounded fight grants half a Bone Heart. Soulbolts pierce.',{hooks:[reward('clean-clear','bone')],projectiles:[rune('pierce')]}),
  heirloom('fine-ash-veiling','Fine Ash Veiling','secret','An unwounded fight grants half a Rot Heart. Soulbolts carry Fire.',{hooks:[reward('clean-clear','rot')],infusions:[imbue('fire')]}),
  heirloom('still-hand-iron','Still Hand Iron','forge','An unwounded fight pays two extra silver. Soulbolts hit harder.',{hooks:[reward('clean-clear','bonus-silver',2)],modifiers:[add('damage',.4)]}),
  heirloom('ether-wound-spindle','Ether Wound Spindle','boss','An unwounded fight grants half an Eternal Heart. Soulbolts return.',{hooks:[reward('clean-clear','eternal')],projectiles:[rune('return')]}),
  heirloom('knife-edge-patience','Knife-Edge Patience','gauntlet','An unwounded fight grants a Cursed half-Heart. Charged Soulbolts cut in a fan.',{hooks:[reward('clean-clear','cursed')],projectiles:[rune('charge'),rune('cleave')]}),

  heirloom('far-otters-moon','Far Otter’s Moon','light','A Storm Otter hunts distant foes and you gain longer Soulbolts.',{familiar:'otter',modifiers:[scale('range',1.16)]}),
  heirloom('black-ox-in-snow','Black Ox in Snow','forge','An Iron Boar strikes nearby foes. Breaking scenery grants Eternal protection.',{familiar:'boar',hooks:[reward('prop-break','eternal')]}),
  heirloom('threads-in-moth-silk','Threads in Moth Silk','secret','A Rime Moth chills wounded enemies. Curved Soulbolts seek.',{familiar:'moth',projectiles:[rune('orbit'),rune('homing')]}),
  heirloom('cloak-of-the-hearth-fox','Cloak of the Hearth Fox','divine','An Ember Fox hunts the strongest foe. Unwounded clears add half a Spirit Heart.',{familiar:'fox',hooks:[reward('clean-clear','spirit')]}),
  heirloom('hound-of-the-torn-banner','Hound of the Torn Banner','gauntlet','A Grave Hound wounds nearby foes. Soulbolts pierce and apply Bleed.',{familiar:'hound',projectiles:[rune('pierce')],infusions:[imbue('bleed')]}),
  heirloom('burnt-beak-fetish','Burnt Beak Fetish','wyrd','A Knot Raven marks foes. A shock burst follows a direct hit.',{familiar:'raven',projectiles:[rune('burst')]}),
  heirloom('fishwives-trading-coin','Fishwives’ Trading Coin','shop','A Storm Otter hunts. Relics cost less and chests yield an extra silver.',{familiar:'otter',economy:{discount:1},hooks:[reward('chest-open','bonus-silver')]}),
  heirloom('song-of-the-root-boar','Song of the Root Boar','growth','An Iron Boar defends you. A close fan of Soulbolts carries Poison.',{familiar:'boar',projectiles:[rune('cleave')],infusions:[imbue('poison')]}),

  heirloom('mender-in-the-flint','Mender in the Flint','secret','Breaking scenery heals one Heart and grants half a Spirit Heart.',{hooks:[reward('prop-break','heal',2),reward('prop-break','spirit')]}),
  heirloom('brass-cache-serpent','Brass Cache Serpent','treasure','Opening a chest adds half a Rot Heart. Returning Soulbolts apply Poison.',{hooks:[reward('chest-open','rot')],infusions:[imbue('poison')],projectiles:[rune('return')]}),
  heirloom('pierced-bone-casket','Pierced Bone Casket','miniboss','Opening a chest adds one Bone Heart. Seeking Soulbolts pierce once.',{hooks:[reward('chest-open','bone',2)],projectiles:[rune('homing'),rune('pierce')]}),
  heirloom('offering-spike','Offering Spike','covenant','Paid relic purchases add half an Eternal Heart. Soulbolts gain knockback.',{hooks:[reward('purchase','eternal')],modifiers:[scale('knockback',1.21)]}),
  heirloom('tollkeepers-repose','Tollkeeper’s Repose','shop','Gain half a Cursed Heart per paid relic. Rare offerings appear more often.',{hooks:[reward('purchase','cursed')],economy:{fortune:2}}),
  heirloom('hand-of-the-last-bell','Hand of the Last Bell','boss','Guardian defeats give one Golden Heart and two silver.',{hooks:[reward('guardian-clear','golden',2),reward('guardian-clear','bonus-silver',2)]}),
  heirloom('cracked-spear-vow','Cracked Spear Vow','forge','Guardian defeats add half an Oath Heart. Broken scenery earns two silver.',{hooks:[reward('guardian-clear','oath'),reward('prop-break','bonus-silver',2)]}),
  heirloom('red-purse-crown','Red Purse Crown','gauntlet','Collect two more silver per pile, and heal one Heart when you beat a guardian.',{hooks:[silver(2),reward('guardian-clear','heal',2)]}),
  heirloom('fragments-of-liquorice','Fragments of Liquorice','wyrd','Breaking scenery adds a Cursed half-Heart. Your Poison Soulbolts curve.',{hooks:[reward('prop-break','cursed')],projectiles:[rune('orbit')],infusions:[imbue('poison',2)]}),
  heirloom('guest-gift-of-willow','Guest Gift of Willow','divine','Opening a chest and beating a guardian each grant half a Spirit Heart.',{hooks:[reward('chest-open','spirit'),reward('guardian-clear','spirit')]}),

  heirloom('thunders-secret-geometry','Thunder’s Secret Geometry','light','Lightning Soulbolts curve and seek foes. Opening a chest earns two silver.',{projectiles:[rune('orbit'),rune('homing')],infusions:[imbue('lightning')],hooks:[reward('chest-open','bonus-silver',2)]}),
  heirloom('wicker-hammer-hook','Wicker Hammer Hook','forge','Close cutting strikes split and knock enemies back farther.',{projectiles:[rune('cleave'),rune('split')],modifiers:[scale('knockback',1.25)]}),
  heirloom('withered-legions-steps','Withered Legion’s Steps','boss','Returning Spectral Soulbolts pierce twice and travel farther.',{projectiles:[rune('return'),rune('pierce',2)],infusions:[imbue('spectral')],modifiers:[scale('range',1.08)]}),
  heirloom('flaming-sleet-cup','Flaming Sleet Cup','covenant','Curved Fire and Ice Soulbolts ricochet.',{projectiles:[rune('orbit'),rune('bounce')],infusions:[imbue('fire'),imbue('ice')]}),
  heirloom('signal-prism-at-worlds-edge','Signal Prism at World’s Edge','secret','A piercing beam bends into seeking fragments at impact.',{projectiles:[rune('beam'),rune('pierce'),rune('split'),rune('homing')]}),
  heirloom('mire-of-blinded-stars','Mire of Blinded Stars','growth','Curved Poison and Charm Soulbolts fire faster.',{projectiles:[rune('orbit')],infusions:[imbue('poison'),imbue('charm')],modifiers:[scale('cooldown',.93)]}),
  heirloom('laws-of-kin-and-hurt','Laws of Kin and Hurt','divine','Carry one more Mortal Heart container. An unwounded clear restores half a Heart.',{hooks:[gain('add-container',1),reward('clean-clear','heal')]}),
  heirloom('crates-full-of-promises','Crates Full of Promises','miniboss','Breaking scenery adds Golden and Spirit protection.',{hooks:[reward('prop-break','golden'),reward('prop-break','spirit')]}),
  heirloom('pearl-within-the-ward','Pearl within the Ward','treasure','Opening a chest adds an Eternal half-Heart and restores half a Heart.',{hooks:[reward('chest-open','eternal'),reward('chest-open','heal')]}),
  heirloom('the-city-in-silver','The City in Silver','shop','Improve the odds of rare relics. Ordinary clear rewards add two silver and a paid purchase grants Golden protection.',{economy:{fortune:1},hooks:[clear('bonus-silver',2),reward('purchase','golden')]}),

  heirloom('winter-sword-iris','Winter Sword Iris','gauntlet','A wide close fan chills foes and grants Spirit protection on a clean clear.',{projectiles:[rune('cleave'),rune('multishot',3)],infusions:[imbue('ice')],hooks:[reward('clean-clear','spirit')]}),
  heirloom('six-shadows-at-noon','Six Shadows at Noon','light','Close Spectral cuts split into ricocheting fragments.',{projectiles:[rune('cleave'),rune('bounce'),rune('split')],infusions:[imbue('spectral')]}),
  heirloom('owl-eyes-around-yew','Owl Eyes around Yew','secret','Curving Soulbolts carry two Bleed stacks and seek a target.',{projectiles:[rune('orbit'),rune('homing')],infusions:[imbue('bleed',2)]}),
  heirloom('rose-of-quiet-metal','Rose of Quiet Metal','forge','A shock burst accompanies a charged, piercing Soulbolt.',{projectiles:[rune('burst'),rune('charge'),rune('pierce')]}),
  heirloom('milk-curdle-coin','Milk Curdle Coin','wyrd','Discount paid relics and grant Rot protection upon a purchase.',{economy:{discount:2},hooks:[reward('purchase','rot')]}),
  heirloom('relief-of-the-spared-beast','Relief of the Spared Beast','growth','An Ember Fox follows. An unwounded clear earns two silver.',{familiar:'fox',hooks:[reward('clean-clear','bonus-silver',2)]}),
  heirloom('sap-oath-of-silver','Sap Oath of Silver','covenant','Gain more silver per pile. Breaking scenery grants half an Oath Heart.',{hooks:[silver(1),reward('prop-break','oath')]}),
  heirloom('giant-step-reliquary','Giant Step Reliquary','boss','Gain one Bone Heart after a guardian and knock enemies farther back.',{hooks:[reward('guardian-clear','bone',2)],modifiers:[scale('knockback',1.24)]}),
  heirloom('ivory-cord-of-dawn','Ivory Cord of Dawn','divine','Launch a long, quick Spectral Soulbolt. An unwounded clear grants half a Golden Heart.',{hooks:[reward('clean-clear','golden')],infusions:[imbue('spectral')],modifiers:[scale('range',1.14),scale('speed',1.13)]})
];


export const LAST_SAGA_RELICS:readonly RelicDefinition[]=heirlooms.map((item,index)=>({
  ...item,visuals:{...item.visuals,custom:{...item.visuals.custom!,inlay:index+1}}
}));
