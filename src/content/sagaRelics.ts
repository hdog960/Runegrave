import type { Infusion } from '../combat/elements.js';
import type { ProjectileModifier } from '../combat/projectileRules.js';
import type { CombatModifier, RelicDefinition, RelicHook, RelicSource } from './relicRegistry.js';
import type { FamiliarId } from './familiars.js';
import type { TransformationId } from './transformations.js';

type Effects=Partial<Pick<RelicDefinition,'modifiers'|'hooks'|'infusions'|'projectiles'|'forms'|'familiar'|'economy'>>;
export const add=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'add',value});
export const scale=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'multiply',value});
export const rune=(kind:ProjectileModifier['kind'],amount=1):ProjectileModifier=>({kind,amount});
export const imbue=(element:Infusion['element'],stacks=1):Infusion=>({element,stacks});
export const gain=(effect:Extract<RelicHook,{event:'acquire'}>['effect'],amount:number):RelicHook=>({event:'acquire',effect,amount});
export const clear=(effect:Extract<RelicHook,{event:'room-clear'}>['effect'],amount:number):RelicHook=>({event:'room-clear',effect,amount});
export const silver=(amount:number):RelicHook=>({event:'collect-silver',effect:'bonus-silver',amount});

export function relic(id:string,name:string,source:RelicSource,description:string,effects:Effects,quality=3):RelicDefinition {
  const color=source==='shop'?'#d8ae78':source==='secret'?'#acd8d5':source==='covenant'?'#dfb4d8':source==='divine'?'#dacfa1':
    source==='miniboss'?'#e4ad87':source==='gauntlet'?'#d5a3a2':'#b3c6d6';
  const custom:RelicDefinition['visuals']['custom']=effects.familiar?{form:'lantern',color}:effects.forms?{form:'skein',color}:
    effects.projectiles?{form:'knife',color}:effects.hooks?{form:'brooch',color}:{form:'torque',color};
  const glyph=effects.familiar?'ᛟ':effects.forms?'ᛞ':effects.projectiles?'ᚲ':'ᛉ';
  return {id,name,pools:[source],description,rune:glyph,quality,rarity:quality>=4?'rare':quality===3?'uncommon':'common',
    visuals:{crest:'wyrd-fang',custom,pedestal:description},modifiers:[],hooks:[],...effects};
}

function missile(id:string,name:string,source:RelicSource,description:string,kind:ProjectileModifier['kind'],
  elements:readonly Infusion[],modifiers:readonly CombatModifier[]=[]):RelicDefinition {
  return relic(id,name,source,description,{projectiles:[rune(kind)],infusions:elements,modifiers});
}

function setPiece(id:string,name:string,source:RelicSource,description:string,form:TransformationId,effects:Effects):RelicDefinition {
  return relic(id,name,source,description,{...effects,forms:[form]});
}

function companion(id:string,name:string,source:RelicSource,description:string,familiar:FamiliarId,effects:Effects={}):RelicDefinition {
  return relic(id,name,source,description,{...effects,familiar},4);
}

export const SAGA_RELICS:readonly RelicDefinition[]=[
  missile('ember-fletch','Ember Fletch','secret','Returning Soulbolts leave enemies Burning.','return',[imbue('fire')]),
  missile('rime-needle','Rime Needle','shop','Faster Soulbolts Pierce and inflict Ice.','pierce',[imbue('ice')],[scale('speed',1.14)]),
  missile('tyrs-coin','Tyr’s Coin','miniboss','Heavy bolts Bounce and mark targets with Spectral energy.','bounce',[imbue('spectral')],[add('damage',.65)]),
  missile('night-pin','Night Pin','treasure','Splitting bolts briefly Charm enemies.','split',[imbue('charm')]),
  missile('green-clasp','Green Clasp','divine','Homing shots carry longer-reaching Poison.','homing',[imbue('poison')],[scale('range',1.19)]),
  missile('marrow-prism','Marrow Prism','gauntlet','Spread shots cause Bleeding.','multishot',[imbue('bleed')]),
  missile('sky-circlet','Sky Circlet','boss','Charge a Soulbolt that carries Lightning and Ice.','charge',[imbue('lightning'),imbue('ice')]),
  missile('mire-tassel','Mire Tassel','covenant','A short Beam applies Poison.','beam',[imbue('poison')],[scale('range',.85)]),
  missile('seer-fletch','Seer Fletch','shop','Homing bolts carry Spectral energy and deal extra damage.','homing',[imbue('spectral')],[add('damage',.42)]),
  missile('oath-lantern','Oath Lantern','covenant','Light a Fire and Poison burst on splitting impacts.','split',[imbue('fire'),imbue('poison')]),
  missile('frost-harp','Frost Harp','treasure','Spread icy shots and knock enemies back.','multishot',[imbue('ice')],[scale('knockback',1.35)]),
  missile('warm-barrow','Warm Barrow','secret','A returning projectile applies Fire and Bleed.','return',[imbue('fire'),imbue('bleed')]),
  missile('iron-eye','Iron Eye','miniboss','Piercing bolts apply Lightning and Bleed.','pierce',[imbue('lightning'),imbue('bleed')]),
  missile('coal-loop','Coal Loop','gauntlet','A ricochet carries Poison and forces enemies back.','bounce',[imbue('poison')],[scale('knockback',1.25)]),
  missile('deep-reed','Deep Reed','divine','Charge a longer Soulbolt to inflict Bleeding.','charge',[imbue('bleed')],[scale('range',1.23)]),
  missile('pale-needle','Pale Needle','specialty','A Beam briefly Charms enemies and reaches farther.','beam',[imbue('charm')],[scale('range',1.12)]),
  missile('bone-thunder','Bone Thunder','boss','Split a Lightning strike that knocks enemies back.','split',[imbue('lightning')],[scale('knockback',1.23)]),
  missile('hinge-flame','Hinge Flame','gauntlet','Homing shots carry Burning and Bleed.','homing',[imbue('fire'),imbue('bleed')]),

  relic('bone-tithe','Bone Tithe','shop','Take a filled Bone Heart. Gain extra silver when you collect coins.',{hooks:[gain('bone',2),silver(1)]},2),
  relic('eir-needle','Eir’s Needle','divine','Restore one Heart now and half a Heart on later clears.',{hooks:[gain('heal',2),clear('heal',1)]},2),
  relic('silent-wergild','Silent Wergild','covenant','Receive silver now. Gain one Cursed half-heart on each clear.',{hooks:[gain('bonus-silver',7),clear('cursed',1)]}),
  relic('quicksilver-vow','Quicksilver Vow','shop','Coins pay two extra silver and bolts travel faster.',{hooks:[silver(2)],modifiers:[scale('speed',1.16)]},2),
  relic('bone-wallet','Bone Wallet','secret','Add a Mortal Heart and take silver after combat clears.',{hooks:[gain('add-container',1),clear('bonus-silver',2)]}),
  relic('lamp-tax','Lamp Tax','boss','Take two Spirit Hearts and collect one extra silver after each fight.',{hooks:[gain('spirit',4),clear('bonus-silver',1)]}),
  relic('rootstore-seal','Rootstore Seal','treasure','Gain a Mortal Heart and fire faster with a shorter reach.',{hooks:[gain('add-container',1)],modifiers:[scale('cooldown',.89),scale('range',.88)]}),
  relic('half-moon-brooch','Half-Moon Brooch','shop','Gain a Spirit half-heart. Longer shots carry Ice.',{hooks:[gain('spirit',1)],infusions:[imbue('ice')],modifiers:[scale('range',1.17)]}),
  relic('ember-wick','Ember Wick','secret','Restore half a Heart after combat. Shots inflict Burning.',{hooks:[clear('heal',1)],infusions:[imbue('fire')]}),
  relic('charred-ledger','Charred Ledger','gauntlet','Gain three silver on each clear and make short Soulbolts hit harder.',{hooks:[clear('bonus-silver',3)],modifiers:[add('damage',1.15),scale('range',.76)]}),
  relic('skalds-salve','Skald’s Salve','divine','Restore Mortal health and take a Spirit half-heart on every clear.',{hooks:[gain('heal',4),clear('spirit',1)]}),
  relic('closed-coffer','Closed Coffer','treasure','Receive twelve silver and a filled Bone Heart when you bind it.',{hooks:[gain('bonus-silver',12),gain('bone',2)]},3),
  relic('barrow-sedge','Barrow Sedge','covenant','Gain one Cursed Heart and two extra silver from coins.',{hooks:[gain('cursed',2),silver(2)]}),
  relic('watch-fire','Watch Fire','miniboss','Gain a Spirit half-heart per clear and faster Burning bolts.',{hooks:[clear('spirit',1)],infusions:[imbue('fire')],modifiers:[scale('speed',1.1)]}),
  relic('loam-band','Loam Band','specialty','Take Bone protection. Coin pickups pay extra and bolts push harder.',{hooks:[gain('bone',1),silver(1)],modifiers:[scale('knockback',1.32)]}),

  setPiece('fate-reed','Fate Reed','divine','Norn set. Faster bolts Charm enemies.', 'norn',{modifiers:[scale('speed',1.18)],infusions:[imbue('charm')]}),
  setPiece('loom-weight','Loom Weight','treasure','Norn set. Charged shots hit harder but knock back less.', 'norn',{projectiles:[rune('charge')],modifiers:[add('damage',.75),scale('knockback',.82)]}),
  setPiece('word-spool','Word Spool','shop','Norn set. Gain silver on clears and fire more often.', 'norn',{hooks:[clear('bonus-silver',2)],modifiers:[scale('cooldown',.86)]}),
  setPiece('cinder-spindle','Cinder Spindle','specialty','Norn set. Piercing Soulbolts carry Fire and Ice.', 'norn',{infusions:[imbue('fire'),imbue('ice')],projectiles:[rune('pierce')]}),
  setPiece('gjoll-memorial','Gjöll Memorial','covenant','Helbound set. Gain a Cursed Heart and push enemies back farther.', 'helbound',{hooks:[gain('cursed',2)],modifiers:[scale('knockback',1.45)]}),
  setPiece('underworld-ribbon','Underworld Ribbon','secret','Helbound set. Split Spectral shots for extra reach.', 'helbound',{projectiles:[rune('split')],infusions:[imbue('spectral')],modifiers:[scale('range',1.2)]}),
  setPiece('bramble-cord','Bramble Cord','gauntlet','Helbound set. Gain Cursed protection on combat clears and inflict Bleeding.', 'helbound',{hooks:[clear('cursed',2)],infusions:[imbue('bleed')]}),
  setPiece('drowned-buckle','Drowned Buckle','miniboss','Helbound set. Gain a filled Bone Heart and return Poison shots.', 'helbound',{hooks:[gain('bone',2)],projectiles:[rune('return')],infusions:[imbue('poison')]}),
  setPiece('storm-silver','Storm Silver','shop','Storm Raven set. Take silver now and Bounce Lightning shots.', 'storm',{hooks:[gain('bonus-silver',6)],projectiles:[rune('bounce')],infusions:[imbue('lightning')]}),
  setPiece('gale-brooch','Gale Brooch','treasure','Storm Raven set. Spread Soulbolts that fly faster.', 'storm',{projectiles:[rune('multishot')],modifiers:[scale('speed',1.28)]}),
  setPiece('hugin-circlet','Hugin Circlet','secret','Storm Raven set. Take a Spirit Heart and fire fast, short Spectral bolts.', 'storm',{hooks:[gain('spirit',2)],infusions:[imbue('spectral')],modifiers:[scale('cooldown',.86),scale('range',.84)]}),
  setPiece('storm-veil','Storm Veil','divine','Storm Raven set. Homing Lightning shots have a wider reach.', 'storm',{projectiles:[rune('homing')],infusions:[imbue('lightning')],modifiers:[scale('range',1.11)]}),
  relic('oak-cup','Oak Cup','divine','Take a filled Bone Heart. Homing shots hit harder.',{hooks:[gain('bone',2)],projectiles:[rune('homing')],modifiers:[add('damage',.48)]},3),
  relic('ember-key','Ember Key','boss','Short-range Soulbolts Pierce up to two foes and inflict Burning.',{projectiles:[rune('pierce',2)],infusions:[imbue('fire')],modifiers:[scale('range',.75)]},4),
  relic('cold-hammer','Cold Hammer','miniboss','A slower volley knocks enemies farther back and builds two Ice stacks per hit.',{infusions:[imbue('ice',2)],modifiers:[scale('cooldown',1.13),scale('knockback',1.6)]},4),
  relic('oath-shear','Oath Shear','gauntlet','Deal more damage and Bounce twice at the cost of slower shots.',{projectiles:[rune('bounce',2)],modifiers:[add('damage',1.2),scale('speed',.84)]},4),
  relic('carrion-fang','Carrion Fang','covenant','Take a Cursed Heart and fire a wide spread of Bleeding bolts.',{hooks:[gain('cursed',2)],projectiles:[rune('multishot',2)],infusions:[imbue('bleed')],modifiers:[scale('cooldown',1.24)]},4),
  relic('wedding-knot','Wedding Knot','specialty','Charm briefly, deal extra damage, and gain a Spirit half-heart each clear.',{infusions:[imbue('charm')],modifiers:[add('damage',.8)],hooks:[clear('spirit',1)]}),

  companion('raven-perch','Raven Perch','divine','Call a Knot Raven. Its strikes apply Spectral energy.','raven'),
  companion('inkwing-charm','Inkwing Charm','shop','Call a Knot Raven and make your own shots faster.','raven',{modifiers:[scale('speed',1.16)]}),
  companion('crow-road','Crow Road','treasure','Call a Knot Raven and send your Soulbolts farther.','raven',{modifiers:[scale('range',1.17)]}),
  companion('seer-perch','Seer Perch','secret','Call a Knot Raven and collect two extra silver per coin pickup.','raven',{hooks:[silver(2)]}),
  companion('grave-leash','Grave Leash','gauntlet','Call a Grave Hound. Its bites apply Bleed.','hound'),
  companion('ferrymans-hound','Ferryman’s Hound','miniboss','Call a Grave Hound and receive a filled Bone Heart.','hound',{hooks:[gain('bone',2)]}),
  companion('watchdog-tooth','Watchdog Tooth','covenant','Call a Grave Hound. Your own Soulbolts knock foes back farther.','hound',{modifiers:[scale('knockback',1.47)]}),
  companion('hearth-hound','Hearth Hound','specialty','Call a Grave Hound and heal half a Heart per combat clear.','hound',{hooks:[clear('heal',1)]})
];
