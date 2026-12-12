import type { RelicSynergy } from '../run/relicSynergies.js';
import { add, imbue, rune, scale } from './sagaRelics.js';

type Effect=Omit<RelicSynergy,'relics'|'name'|'description'>;
const bind=(first:string,second:string,name:string,description:string,effect:Effect):RelicSynergy=>
  ({relics:[first,second],name,description,...effect});
type Reward=Exclude<NonNullable<RelicSynergy['hooks']>[number],{event:'room-clear'}>;
const reward=(event:Reward['event'],effect:Reward['effect'],amount=1):Reward=>({event,effect,amount});

export const LAST_SAGA_SYNERGIES:readonly RelicSynergy[]=[
  bind('stone-of-broken-suns','weaver-of-bending-frost','Suns Shiver','Bursting bolts apply two Ice stacks beside Fire.',{infusions:[imbue('ice')]}),
  bind('drum-of-collapsing-walls','wicker-hammer-hook','Felled Rampart','Close bursts with greater knockback, and scenery breaks grant Spirit protection.',{modifiers:[scale('knockback',1.18)],hooks:[reward('prop-break','spirit')]}),
  bind('ring-of-stirring-ashes','heron-in-amber','The Ring and the Heron','Seeking arcs explode in a wider radius.',{projectiles:[rune('burst')]}),
  bind('ocean-under-iron','hill-ox-jaw','Ox at the Flood Gate','Close burst attacks throw a wider fan and gain damage.',{projectiles:[rune('multishot',3)],modifiers:[add('damage',.42)]}),
  bind('hollow-amber-heart','threshold-clasp','Amber Vigil','Split bursts add half a Bone Heart on unwounded clears.',{hooks:[reward('clean-clear','bone')]}),
  bind('scorched-snowshoe','frost-hobble','Trail of Chill','Ice bursts pierce one enemy before expiring and fly faster.',{projectiles:[rune('pierce')],modifiers:[scale('speed',1.10)]}),
  bind('hanged-thorn-globe','nettle-cup','Thorn Gallows','Poison bursts add Bleed and a returning flight.',{infusions:[imbue('bleed')],projectiles:[rune('return')]}),
  bind('shards-of-quiet-ink','sentry-signet','Ink on the Shield','Spectral splits apply Charm. A guardian clear gives half a Spirit Heart.',{infusions:[imbue('charm')],hooks:[reward('guardian-clear','spirit')]}),
  bind('clapper-of-red-rain','ringing-yoke','Yoke of Red Rain','Charged Bleed bursts add one pierce and half a Golden Heart after guardians.',{projectiles:[rune('pierce')],hooks:[reward('guardian-clear','golden')]}),
  bind('returning-ember-seal','shade-loop','Back through Embers','Returning bursts carry Fire and the return cuts through one foe.',{infusions:[imbue('fire')],projectiles:[rune('pierce')]}),

  bind('markets-double-eye','shopkeepers-knot','Two Ledgers','A paid relic purchase adds an Oath half-Heart and refunds another silver.',{hooks:[reward('purchase','oath'),reward('purchase','bonus-silver')]}),
  bind('blind-reeve-tally','ivory-die','Honest Blind Roll','An unwounded clear grants half a Golden Heart. Opening a chest restores half a Heart.',{hooks:[reward('clean-clear','golden'),reward('chest-open','heal')]}),
  bind('raven-in-the-margins','hugin-lens','Raven’s Footnote','Soulbolts gain a seeking path and extra range.',{projectiles:[rune('homing')],modifiers:[scale('range',1.08)]}),
  bind('fates-imbalance','norns-hidden-coin','The Tilted Loom','Rare luck pays three silver per guardian and half a Spirit Heart after unwounded clears.',{hooks:[reward('guardian-clear','bonus-silver',3),reward('clean-clear','spirit')]}),
  bind('hook-of-sensible-terms','quenched-rivet','Cold Bargain','Fire bolts gain a ricochet. Paid relics grant half a Golden Heart.',{projectiles:[rune('bounce')],hooks:[reward('purchase','golden')]}),
  bind('hearts-in-the-till','chalk-dust-remedy','Tiller’s Healer','Breaking scenery earns two silver. A paid relic purchase adds half a Spirit Heart.',{hooks:[reward('prop-break','bonus-silver',2),reward('purchase','spirit')]}),
  bind('midwife-account-pin','embroidered-larva','The Midwife’s Chest','An opened chest adds half an Eternal Heart and an unwounded fight heals half a Heart.',{hooks:[reward('chest-open','eternal'),reward('clean-clear','heal')]}),
  bind('lost-mark-of-auction','raven-hoard','Raven’s Auction','Opening a chest adds a silver refund and half a Golden Heart.',{hooks:[reward('chest-open','bonus-silver',2),reward('chest-open','golden')]}),
  bind('candlescale-writ','drift-ark','Ark by Candlelight','A guardian victory adds Spirit and more silver.',{hooks:[reward('guardian-clear','spirit'),reward('guardian-clear','bonus-silver',2)]}),
  bind('rune-of-the-rich-vein','iron-dust-poultice','The Bent Pick','Broken scenery grants half a Golden Heart and your shots hit harder.',{hooks:[reward('prop-break','golden')],modifiers:[add('damage',.38)]}),

  bind('unstruck-accord','bond-peg','An Unbroken Vow','An unwounded clear grants half an Eternal Heart in addition to Oath protection.',{hooks:[reward('clean-clear','eternal')]}),
  bind('quiet-before-dawn','milk-glass-pin','Milk at First Light','Charm beams split on first impact and unwounded clears heal half a Heart.',{projectiles:[rune('split')],hooks:[reward('clean-clear','heal')]}),
  bind('white-untorn-ribbon','nettle-cup','Gathered White Linen','An unwounded clear adds half a Bone Heart and increases firing rate.',{hooks:[reward('clean-clear','bone')],modifiers:[scale('cooldown',.94)]}),
  bind('greenwood-vigil','briar-thimble','The Greenwood Ward','Piercing Soulbolts gain Poison and a ricochet. Unwounded clears pay silver.',{projectiles:[rune('bounce')],infusions:[imbue('poison')],hooks:[reward('clean-clear','bonus-silver')]}),
  bind('fine-ash-veiling','quenched-rivet','Ash Veil Combustion','Fire bolts gain Poison. Opening a chest grants half a Rot Heart.',{infusions:[imbue('poison')],hooks:[reward('chest-open','rot')]}),
  bind('still-hand-iron','ash-anchor','Iron in a Still Hand','Soulbolts get an extra pierce and unwounded clears grant Oath protection.',{projectiles:[rune('pierce')],hooks:[reward('clean-clear','oath')]}),
  bind('ether-wound-spindle','twilight-crown','The Crown Untied','Returning bolts gain Spectral marks. An unwounded fight grants half a Spirit Heart.',{infusions:[imbue('spectral')],hooks:[reward('clean-clear','spirit')]}),
  bind('knife-edge-patience','red-yew-cleft','Wait for the Yew','Charged cleaves widen and carry a second level of Bleed.',{projectiles:[rune('multishot',3)],infusions:[imbue('bleed')]}),

  bind('far-otters-moon','wound-around-a-star','Otter under the Star','Arcing Lightning shots sprout seeking fragments.',{projectiles:[rune('split'),rune('homing')]}),
  bind('black-ox-in-snow','hill-ox-jaw','The Ox’s Winter Charge','Close strikes inflict Ice and guardian defeats add Bone protection.',{infusions:[imbue('ice')],hooks:[reward('guardian-clear','bone')]}),
  bind('threads-in-moth-silk','rime-tether','Silk under Rime','Curved seeking bolts add Ice and clear enemies for more silver.',{infusions:[imbue('ice')],hooks:[{event:'room-clear',effect:'bonus-silver',amount:1}]}),
  bind('cloak-of-the-hearth-fox','suns-turned-bridle','Fire through the Cloak','Fire arcs gain a wider burst and unwounded clears restore half a Heart.',{projectiles:[rune('burst',2)],hooks:[reward('clean-clear','heal')]}),
  bind('hound-of-the-torn-banner','red-yew-cleft','The Hound’s Cloth','Bleeding piercing bolts return. A guardian defeat grants half a Cursed Heart.',{projectiles:[rune('return')],hooks:[reward('guardian-clear','cursed')]}),
  bind('burnt-beak-fetish','loom-clasp','A Clasp for the Beak','Bursting bolts gain Spectral marks and breaking scenery yields two silver.',{infusions:[imbue('spectral')],hooks:[reward('prop-break','bonus-silver',2)]}),
  bind('fishwives-trading-coin','otter-tackle','The Fishwife’s Change','Every paid relic purchase grants both half a Spirit Heart and another silver.',{hooks:[reward('purchase','spirit'),reward('purchase','bonus-silver')]}),
  bind('song-of-the-root-boar','gullinbursti-tusk','A Boar in the Root Cellar','Poison cleaves burst and breaking scenery restores half a Heart.',{projectiles:[rune('burst')],hooks:[reward('prop-break','heal')]}),

  bind('mender-in-the-flint','broken-measure','Measure of the Flint','Broken scenery adds half an Oath Heart and yields one silver.',{hooks:[reward('prop-break','oath'),reward('prop-break','bonus-silver')]}),
  bind('brass-cache-serpent','root-backplate','The Cache Below the Root','Poison returns gain Bleed. Opening a chest adds half a Bone Heart.',{infusions:[imbue('bleed')],hooks:[reward('chest-open','bone')]}),
  bind('pierced-bone-casket','medicine-in-the-hinge','Casket of the Leech','A chest restores another half a Heart. Seeking shots ricochet.',{hooks:[reward('chest-open','heal')],projectiles:[rune('bounce')]}),
  bind('offering-spike','iron-jury','The Gilt Jury','A paid relic purchase adds half a Golden Heart and Soulbolts pierce.',{hooks:[reward('purchase','golden')],projectiles:[rune('pierce')]}),
  bind('tollkeepers-repose','hungry-tally','Toll of the Hungry','A paid purchase grants half a Rot Heart. Guardian wins earn three silver.',{hooks:[reward('purchase','rot'),reward('guardian-clear','bonus-silver',3)]}),
  bind('hand-of-the-last-bell','bell-iron','Last Bell and Wrought Iron','Ricochet attacks burst. A guardian defeat grants half a Bone Heart.',{projectiles:[rune('burst')],hooks:[reward('guardian-clear','bone')]}),
  bind('cracked-spear-vow','torn-plate-scythe','Spear and Scythe Vow','Your cleave pierces an extra foe. An unwounded clear restores half a Heart.',{projectiles:[rune('pierce')],hooks:[reward('clean-clear','heal')]}),
  bind('red-purse-crown','norns-hidden-coin','The Norns’ Crimson Purse','Opening a chest adds Golden protection and two silver.',{hooks:[reward('chest-open','golden'),reward('chest-open','bonus-silver',2)]}),
  bind('fragments-of-liquorice','hedgerow-flint','The Yew Witch’s Chew','Poison arcs split on impact. Breaking scenery earns another silver.',{projectiles:[rune('split')],hooks:[reward('prop-break','bonus-silver')]}),
  bind('guest-gift-of-willow','ferry-signet','The Willow Ferryman','An unwounded clear grants half an Eternal Heart and your Soulbolts return.',{hooks:[reward('clean-clear','eternal')],projectiles:[rune('return')]}),

  bind('thunders-secret-geometry','wound-around-a-star','Thunder and Starlight','Seeking Lightning arcs burst on impact and gain twelve percent speed.',{projectiles:[rune('burst')],modifiers:[scale('speed',1.12)]}),
  bind('wicker-hammer-hook','folded-beard-axe','Wicker and Forged Iron','A close fan adds a pierce to its fragments. A guardian win adds Oath protection.',{projectiles:[rune('pierce')],hooks:[reward('guardian-clear','oath')]}),
  bind('withered-legions-steps','bellows-nail','March of Burning Ghosts','Returning Spectral bolts add Fire and one ricochet.',{infusions:[imbue('fire')],projectiles:[rune('bounce')]}),
  bind('flaming-sleet-cup','frosted-whetstone','Steam in the Mirror','Arcing Fire and Ice ricochets gain a burst and stronger push.',{projectiles:[rune('burst')],modifiers:[scale('knockback',1.11)]}),
  bind('signal-prism-at-worlds-edge','glade-prism','The Far Prism','Seeking beam fragments add Charm. The original beam gains an extra pierce.',{infusions:[imbue('charm')],projectiles:[rune('pierce')]}),
  bind('mire-of-blinded-stars','well-of-voices','Voices in the Mire','Poison arcs apply Spectral and leave an Oath half-Heart after an unwounded clear.',{infusions:[imbue('spectral')],hooks:[reward('clean-clear','oath')]}),
  bind('laws-of-kin-and-hurt','eir-thread','Kindred Healing','Healing after an unwounded clear is doubled. Breaking scenery adds half a Spirit Heart.',{hooks:[reward('clean-clear','heal'),reward('prop-break','spirit')]}),
  bind('crates-full-of-promises','cairn-quay','Promises at the Quay','Broken scenery grants half an Oath Heart and open chests restore half a Heart.',{hooks:[reward('prop-break','oath'),reward('chest-open','heal')]}),
  bind('pearl-within-the-ward','dawnwicks-seal','Pearl before Dawn','Opening a chest adds half a Golden Heart. Soulbolts gain Charm.',{hooks:[reward('chest-open','golden')],infusions:[imbue('charm')]}),
  bind('the-city-in-silver','acorn-ledger','The Canopied City','A paid purchase earns three silver back and adds half a Spirit Heart.',{hooks:[reward('purchase','bonus-silver',3),reward('purchase','spirit')]}),

  bind('winter-sword-iris','ice-tine','Midwinter Iris','Close Ice cuts pierce one enemy. Unwounded wins add half an Eternal Heart.',{projectiles:[rune('pierce')],hooks:[reward('clean-clear','eternal')]}),
  bind('six-shadows-at-noon','oracle-stave','The Noon Oracle','Spectral close fragments gain extra homing and Bleed.',{projectiles:[rune('homing')],infusions:[imbue('bleed')]}),
  bind('owl-eyes-around-yew','hugin-lens','Owl beneath the Lens','Seeking Blood arcs gain an extra pierce and fifteen percent range.',{projectiles:[rune('pierce')],modifiers:[scale('range',1.15)]}),
  bind('rose-of-quiet-metal','unfired-brass','Brass Rose in Bloom','Charge bursts become wider and add Fire.',{projectiles:[rune('burst')],infusions:[imbue('fire')]}),
  bind('milk-curdle-coin','vault-gilt','The Penny at the Wake','A paid relic purchase adds half a Golden Heart. An unwounded clear also grants Rot protection.',{hooks:[reward('purchase','golden'),reward('clean-clear','rot')]}),
  bind('relief-of-the-spared-beast','brush-of-coal','The Fox’s Relief','An unwounded battle grants half a Cursed Heart. Soulbolts gain Fire.',{hooks:[reward('clean-clear','cursed')],infusions:[imbue('fire')]}),
  bind('sap-oath-of-silver','early-petals','Sappy Vow at Dawn','Breaking scenery earns two silver and an unwounded clear grants half a Golden Heart.',{hooks:[reward('prop-break','bonus-silver',2),reward('clean-clear','golden')]}),
  bind('giant-step-reliquary','root-backplate','The Giant’s Root Step','Guardian defeats add half an Oath Heart and increase knockback.',{hooks:[reward('guardian-clear','oath')],modifiers:[scale('knockback',1.10)]}),
  bind('ivory-cord-of-dawn','dawnwicks-seal','The Dawnwick Cord','Unwounded battles heal half a Heart. Spectral Soulbolts gain homing.',{hooks:[reward('clean-clear','heal')],projectiles:[rune('homing')]})
];
