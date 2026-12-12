import type { ChallengeId } from './challenges.js';
import type { RelicDefinition } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';

const late=(...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),eligibility:{minGeneration:37}});
const trophy=(challenge:ChallengeId,...spec:Parameters<typeof relic>):RelicDefinition=>
  ({...relic(...spec),eligibility:{minGeneration:37,challenge}});

export const UNWRITTEN_RELICS:readonly RelicDefinition[]=[
  late('briar-thimble','Briar Thimble','growth','Fast bolts carry Poison and pierce.',{forms:['thorncrown'],infusions:[imbue('poison')],projectiles:[rune('pierce')],modifiers:[scale('speed',1.13)]}),
  late('vine-of-remorse','Vine of Remorse','covenant','Gain a Cursed Heart. The silver in each pile increases.',{forms:['thorncrown'],hooks:[gain('cursed',2),silver(1)]}),
  late('hedgerow-flint','Hedgerow Flint','secret','Soulbolts build Poison and ricochet.',{forms:['thorncrown'],projectiles:[rune('bounce')],infusions:[imbue('poison',2)]}),
  late('nettle-cup','Nettle Cup','growth','Mend half a Heart after a fight and fire faster.',{forms:['thorncrown'],hooks:[clear('heal',1)],modifiers:[scale('cooldown',.93)]}),
  late('root-backplate','Root Backplate','miniboss','Gain half a Bone Heart and a higher knockback.',{forms:['thorncrown'],hooks:[gain('bone',1)],modifiers:[scale('knockback',1.2)]}),
  late('boars-pollen','Boar’s Pollen','gauntlet','A short beam applies Poison and pushes foes.',{forms:['thorncrown'],projectiles:[rune('beam')],infusions:[imbue('poison')],modifiers:[scale('knockback',1.13)]}),
  late('bell-iron','Bell Iron','forge','Soulbolts ricochet and move faster.',{forms:['ironchorus'],projectiles:[rune('bounce')],modifiers:[scale('speed',1.16)]}),
  late('ringing-yoke','Ringing Yoke','boss','Two silver on a battle clear and increased damage.',{forms:['ironchorus'],hooks:[clear('bonus-silver',2)],modifiers:[add('damage',.45)]}),
  late('iron-songbook','Iron Songbook','secret','Piercing shots fly farther.',{forms:['ironchorus'],projectiles:[rune('pierce')],modifiers:[scale('range',1.2)]}),
  late('workmans-chorister','Workman’s Chorister','shop','A charge releases a heavy shot that pushes back.',{forms:['ironchorus'],projectiles:[rune('charge')],modifiers:[scale('knockback',1.19)]}),
  late('belfry-rivet','Belfry Rivet','forge','Soulbolts split and apply Lightning.',{forms:['ironchorus'],projectiles:[rune('split')],infusions:[imbue('lightning')]}),
  late('iron-jury','Iron Jury','specialty','Gain a Bone Heart and quicker shots.',{forms:['ironchorus'],hooks:[gain('bone',2)],modifiers:[scale('cooldown',.91)]}),
  late('sunrise-basin','Sunrise Basin','light','Gain Spirit protection and Charm Soulbolts.',{forms:['dawnward'],hooks:[gain('spirit',2)],infusions:[imbue('charm')]}),
  late('dawnwicks-seal','Dawnwick’s Seal','divine','After battle, heal half a Heart. Soulbolts fly farther.',{forms:['dawnward'],hooks:[clear('heal',1)],modifiers:[scale('range',1.12)]}),
  late('morning-net','Morning Net','treasure','Split shots seek enemies.',{forms:['dawnward'],projectiles:[rune('split'),rune('homing')]}),
  late('fleck-of-aurora','Fleck of Aurora','light','Faster Soulbolts apply Fire and Charm.',{forms:['dawnward'],infusions:[imbue('fire'),imbue('charm')],modifiers:[scale('speed',1.14)]}),
  late('milk-glass-pin','Milk Glass Pin','secret','A seeking beam reaches farther.',{forms:['dawnward'],projectiles:[rune('beam'),rune('homing')],modifiers:[scale('range',1.11)]}),
  late('early-petals','Early Petals','growth','Combat earns one silver and Spirit protection.',{forms:['dawnward'],hooks:[clear('bonus-silver',1),clear('spirit',1)]}),

  late('three-oar-fork','Three Oar Fork','covenant','Fire a spread of Spectral bolts.',{projectiles:[rune('multishot')],infusions:[imbue('spectral')]}),
  late('drawn-gill','Drawn Gill','covenant','A longer returning shot applies Bleed.',{projectiles:[rune('return')],infusions:[imbue('bleed')],modifiers:[scale('range',1.17)]}),
  late('quiet-dredge','Quiet Dredge','covenant','Gain Spirit protection and collect more silver.',{hooks:[gain('spirit',2),silver(1)]}),
  late('cairn-quay','Cairn Quay','covenant','Restore half a Heart and gain silver after a fight.',{hooks:[clear('heal',1),clear('bonus-silver',2)]}),
  late('folded-fare','Folded Fare','covenant','Gain a Cursed Heart. Spectral bolts fly faster.',{hooks:[gain('cursed',2)],infusions:[imbue('spectral')],modifiers:[scale('speed',1.14)]}),
  late('root-sheave','Root Sheave','covenant','A ricochet carries Bleed and pushes foes away.',{infusions:[imbue('bleed')],projectiles:[rune('bounce')],modifiers:[scale('knockback',1.18)]}),

  late('ivory-die','Ivory Die','shop','Collect one more silver from each pile. Shots travel farther.',{hooks:[silver(1)],modifiers:[scale('range',1.14)]}),
  late('acorn-ledger','Acorn Ledger','shop','Gain three silver from each combat clear.',{hooks:[clear('bonus-silver',3)]}),
  late('tanners-knife','Tanner’s Knife','shop','Piercing Soulbolts apply stronger Bleed.',{infusions:[imbue('bleed',2)],projectiles:[rune('pierce')]}),
  late('backlit-stone','Backlit Stone','shop','A charged bolt leaves as a spread of shots.',{projectiles:[rune('charge'),rune('multishot')]}),
  late('stove-mark','Stove Mark','shop','Heal after combat. Firing is faster.',{hooks:[clear('heal',1)],modifiers:[scale('cooldown',.94)]}),
  late('crooked-counter','Crooked Counter','shop','Faster ricochets carry Lightning.',{projectiles:[rune('bounce')],infusions:[imbue('lightning')],modifiers:[scale('speed',1.1)]}),

  late('cobweb-wedge','Cobweb Wedge','secret','Gain half a Spirit Heart. Shots seek and split.',{hooks:[gain('spirit',1)],projectiles:[rune('homing'),rune('split')]}),
  late('smoked-brooch','Smoked Brooch','secret','Returning shots can burn foes twice.',{projectiles:[rune('return')],infusions:[imbue('fire')]}),
  late('shadow-pinion','Shadow Pinion','secret','A beam applies Charm and pushes enemies back.',{projectiles:[rune('beam')],infusions:[imbue('charm')],modifiers:[scale('knockback',1.16)]}),
  late('buried-compass','Buried Compass','secret','Seeking Ice shots fire more often.',{projectiles:[rune('homing')],infusions:[imbue('ice')],modifiers:[scale('cooldown',.92)]}),
  late('oath-cuttings','Oath Cuttings','secret','Gain Bone protection and extra silver after a fight.',{hooks:[gain('bone',2),clear('bonus-silver',1)]}),
  late('rootmarks-casket','Rootmark’s Casket','secret','A Grave Hound joins you and your bolts reach farther.',{familiar:'hound',modifiers:[scale('range',1.11)]}),

  late('hinge-feather','Hinge Feather','divine','Gain Spirit protection and a seeking bolt.',{hooks:[gain('spirit',3)],projectiles:[rune('homing')]}),
  late('twofold-halo','Twofold Halo','divine','Fire and Lightning travel together in a wider spread.',{infusions:[imbue('fire'),imbue('lightning')],projectiles:[rune('multishot')]}),
  late('silver-psalm','Silver Psalm','divine','Gain a Mortal container and silver on a clear.',{hooks:[gain('add-container',1),clear('bonus-silver',1)]}),
  late('candle-iris','Candle Iris','divine','A beam applies Fire and reaches farther.',{projectiles:[rune('beam')],infusions:[imbue('fire')],modifiers:[scale('range',1.2)]}),
  late('hearth-warden','Hearth Warden','divine','A Knot Raven joins you. Battle clears restore half a Heart.',{familiar:'raven',hooks:[clear('heal',1)]}),
  late('soft-votive','Soft Votive','divine','Gain Spirit protection on each combat clear and fire faster.',{hooks:[clear('spirit',1)],modifiers:[scale('cooldown',.92)]}),

  late('rivet-needle','Rivet Needle','forge','Quick bolts pierce twice.',{projectiles:[rune('pierce',2)],modifiers:[scale('speed',1.15)]}),
  late('stave-weld','Stave Weld','forge','A charged bolt carries Fire and pushes hard.',{projectiles:[rune('charge')],infusions:[imbue('fire')],modifiers:[scale('knockback',1.2)]}),
  late('chill-rivet','Chill Rivet','forge','Ricocheting bolts apply Ice and travel farther.',{projectiles:[rune('bounce')],infusions:[imbue('ice')],modifiers:[scale('range',1.11)]}),
  late('iron-camp-cup','Iron Camp Cup','forge','Gain Bone protection and one silver for each clear.',{hooks:[gain('bone',2),clear('bonus-silver',1)]}),
  late('swarf-buckle','Swarf Buckle','forge','Heavier split bolts carry Bleed.',{projectiles:[rune('split')],infusions:[imbue('bleed')],modifiers:[add('damage',.46)]}),
  late('heat-hinge','Heat Hinge','forge','A piercing beam lights enemies aflame.',{projectiles:[rune('beam'),rune('pierce')],infusions:[imbue('fire')]}),

  late('sun-axle','Sun Axle','light','A beam splits at impact and carries Lightning.',{projectiles:[rune('beam'),rune('split')],infusions:[imbue('lightning')]}),
  late('light-gauge','Light Gauge','light','Soulbolts that seek apply Charm.',{infusions:[imbue('charm')],projectiles:[rune('homing')],modifiers:[scale('speed',1.13)]}),
  late('glass-thimble','Glass Thimble','light','Gain half a Spirit Heart. A spread of bolts applies Ice.',{hooks:[gain('spirit',1)],infusions:[imbue('ice')],projectiles:[rune('multishot')]}),
  late('daybreak-axle','Daybreak Axle','light','Stronger Soulbolts move faster.',{modifiers:[add('damage',.62),scale('speed',1.16)]}),
  late('parhelion-filament','Parhelion Filament','light','Fast Lightning bolts seek and bounce.',{infusions:[imbue('lightning')],projectiles:[rune('homing'),rune('bounce')]}),
  late('rayroot-knot','Rayroot Knot','light','Clear combat to earn Spirit protection and silver.',{hooks:[clear('spirit',1),clear('bonus-silver',1)]}),

  late('bracken-cross','Bracken Cross','growth','Poison bolts split on impact.',{infusions:[imbue('poison',2)],projectiles:[rune('split')]}),
  late('thornbark-heel','Thornbark Heel','growth','Gain half a Bone Heart. Shots do more damage and reach farther.',{hooks:[gain('bone',1)],modifiers:[add('damage',.35),scale('range',1.13)]}),
  late('woodsmoke-reed','Woodsmoke Reed','growth','A returning shot applies Fire and Poison.',{infusions:[imbue('fire'),imbue('poison')],projectiles:[rune('return')]}),
  late('oak-witness','Oak Witness','growth','Gain a Mortal container. Heavier bolts carry Bleed.',{hooks:[gain('add-container',1)],infusions:[imbue('bleed')],modifiers:[add('damage',.37)]}),
  late('bearberry-hook','Bearberry Hook','growth','A piercing bolt carries Poison and travels fast.',{infusions:[imbue('poison')],projectiles:[rune('pierce')],modifiers:[scale('speed',1.15)]}),
  late('sap-bridle','Sap Bridle','growth','Mend half a Heart on each clear. Soulbolts push harder.',{hooks:[clear('heal',1)],modifiers:[scale('knockback',1.18)]}),

  late('drake-wrist','Drake Wrist','boss','Gain a Spirit Heart. Fire Soulbolts hit harder.',{hooks:[gain('spirit',2)],infusions:[imbue('fire')],modifiers:[add('damage',.52)]}),
  late('widows-crest','Widow’s Crest','boss','Fast charged bolts apply Spectral.',{infusions:[imbue('spectral')],projectiles:[rune('charge')],modifiers:[scale('speed',1.15)]}),
  late('warden-fehu','Warden Fehu','boss','Combat clears earn three silver and reach improves.',{hooks:[clear('bonus-silver',3)],modifiers:[scale('range',1.13)]}),
  late('vault-gilt','Vault Gilt','boss','Seeking shots split and carry Fire.',{infusions:[imbue('fire')],projectiles:[rune('homing'),rune('split')]}),
  late('guardian-ink','Guardian Ink','boss','A heavy bolt applies Ice and Lightning.',{infusions:[imbue('ice'),imbue('lightning')],modifiers:[add('damage',.51)]}),
  late('blackthorn-scepter','Blackthorn Scepter','miniboss','A Cursed Heart and a Poison ricochet.',{hooks:[gain('cursed',2)],infusions:[imbue('poison')],projectiles:[rune('bounce')]}),
  late('small-spear-haft','Small Spear Haft','miniboss','Pierce the first foe with stronger Spectral.',{infusions:[imbue('spectral',2)],projectiles:[rune('pierce')]}),
  late('norns-thistle','Norn’s Thistle','miniboss','Healing on combat clear and more room for long shots.',{hooks:[clear('heal',1)],modifiers:[scale('range',1.24)]}),
  late('sparrow-helmet','Sparrow Helmet','miniboss','Gain a Bone Heart and scatter Fire bolts.',{hooks:[gain('bone',2)],infusions:[imbue('fire')],projectiles:[rune('multishot')]}),
  late('echo-shackle','Echo Shackle','gauntlet','A charged shot returns and applies Bleed.',{infusions:[imbue('bleed')],projectiles:[rune('charge'),rune('return')]}),
  late('woven-horn','Woven Horn','gauntlet','A pair of ricochets builds Poison.',{infusions:[imbue('poison')],projectiles:[rune('bounce',2)]}),
  late('salt-lintel','Salt Lintel','gauntlet','Gain Spirit protection, and bolts pierce two enemies.',{hooks:[gain('spirit',2)],projectiles:[rune('pierce',2)]}),
  late('blood-urn','Blood Urn','gauntlet','Faster split shots build more Bleed.',{infusions:[imbue('bleed',2)],projectiles:[rune('split')],modifiers:[scale('speed',1.14)]}),

  late('spring-through-ice','Spring Through Ice','specialty','Faster Soulbolts apply Ice and Poison.',{infusions:[imbue('ice'),imbue('poison')],modifiers:[scale('cooldown',.93)]}),
  late('ram-thread','Ram Thread','specialty','Two extra silver from a pickup. Shots push harder.',{hooks:[silver(2)],modifiers:[scale('knockback',1.19)]}),
  late('burnt-receipt','Burnt Receipt','treasure','An additional silver after each clear. Bolts build Fire.',{hooks:[clear('bonus-silver',1)],infusions:[imbue('fire',2)]}),
  late('thornwatch-badge','Thornwatch Badge','treasure','Gain a Spirit Heart and a Poison spread.',{hooks:[gain('spirit',2)],infusions:[imbue('poison')],projectiles:[rune('multishot')]}),
  late('copper-daystar','Copper Daystar','treasure','A stronger seeking shot carries Lightning.',{infusions:[imbue('lightning')],projectiles:[rune('homing')],modifiers:[add('damage',.49)]}),
  late('threadbare-relic','Threadbare Relic','specialty','Gain Bone protection and a farther-reaching return.',{hooks:[gain('bone',1)],projectiles:[rune('return')],modifiers:[scale('range',1.2)]}),
  late('weld-in-ash','Weld in Ash','treasure','Piercing bolts split and apply Fire.',{infusions:[imbue('fire')],projectiles:[rune('pierce'),rune('split')]}),
  late('boiling-string','Boiling String','treasure','A wide shot applies both Fire and Bleed.',{infusions:[imbue('fire'),imbue('bleed')],projectiles:[rune('multishot')]}),

  trophy('twin-censers','paired-censer','Paired Censer','specialty','Poison beams split at the first enemy.',{infusions:[imbue('poison')],projectiles:[rune('beam'),rune('split')]}),
  trophy('thunder-road','scored-lightning','Scored Lightning','specialty','Lightning bolts pierce and travel faster.',{infusions:[imbue('lightning')],projectiles:[rune('pierce')],modifiers:[scale('speed',1.16)]}),
  trophy('silt-and-snow','salt-ferrule','Salt Ferrule','specialty','Returning Ice bolts apply Spectral.',{infusions:[imbue('ice'),imbue('spectral')],projectiles:[rune('return')]}),
  trophy('ash-provision','ashen-tin','Ashen Tin','specialty','Gain silver after each fight. Fire bolts bounce twice.',{hooks:[clear('bonus-silver',2)],infusions:[imbue('fire')],projectiles:[rune('bounce',2)]}),
  trophy('banked-sun','sun-spindle','Sun Spindle','specialty','Seeking shots apply Fire and Charm.',{infusions:[imbue('fire'),imbue('charm')],projectiles:[rune('homing')]}),
  trophy('crown-round','circle-of-ash','Circle of Ash','specialty','Charged Soulbolts apply greater Fire.',{infusions:[imbue('fire',2)],projectiles:[rune('charge')],modifiers:[add('damage',.51)]}),
  trophy('first-winter','winter-receipt','Winter Receipt','specialty','Piercing Ice bolts slow foes and grant an extra silver per pickup.',{infusions:[imbue('ice',2)],projectiles:[rune('pierce')],hooks:[silver(1)]})
];
