import type { CombatModifier, RelicDefinition, RelicHook, RelicInk, RelicSource } from './relicRegistry.js';

const add=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'add',value});
const scale=(stat:CombatModifier['stat'],value:number):CombatModifier=>({stat,operation:'multiply',value});
const acquire=(effect:Extract<RelicHook,{event:'acquire'}>['effect'],amount:number):RelicHook=>({event:'acquire',effect,amount});
const clear=(effect:Extract<RelicHook,{event:'room-clear'}>['effect'],amount:number):RelicHook=>({event:'room-clear',effect,amount});
const coin=(amount:number):RelicHook=>({event:'collect-silver',effect:'bonus-silver',amount});

function prize(source:RelicSource,id:string,name:string,rune:string,custom:RelicInk,quality:number,description:string,
  modifiers:readonly CombatModifier[],hooks:readonly RelicHook[],eligibility?:RelicDefinition['eligibility']):RelicDefinition {
  return {id,name,rune,description,quality,rarity:quality>3?'rare':quality===3?'uncommon':'common',pools:[source],
    visuals:{crest:'wyrd-fang',custom,pedestal:description},modifiers,hooks,eligibility};
}

export const SOURCE_RELICS:readonly RelicDefinition[] = [
  prize('treasure','linden-coffer','Linden Coffer','ᛒ',{form:'brooch',color:'#d0dc98'},2,'Silver now and one on each clear',
    [],[acquire('bonus-silver',5),clear('bonus-silver',1)]),
  prize('treasure','saga-circlet','Saga Circlet','ᛟ',{form:'crown',color:'#efd28f'},3,'Faster and longer shots with less force',
    [scale('speed',1.24),scale('range',1.23),scale('knockback',.74)],[]),
  prize('boss','guardian-torc','Guardian Torc','ᛏ',{form:'torque',color:'#dab494'},2,'Restore health and hit harder',
    [add('damage',1.4)],[acquire('heal',3)]),
  prize('boss','vow-shard','Vow Shard','ᚦ',{form:'knife',color:'#ffbc94'},4,'Heavy volleys and one Bone Heart',
    [add('damage',2.7),scale('cooldown',1.24)],[acquire('bone',2)],{minFloor:2}),
  prize('shop','obol-spindle','Obol Spindle','ᚠ',{form:'spindle',color:'#dec791'},2,'Earn three silver per fight and more on pickups',
    [],[clear('bonus-silver',3),coin(1)]),
  prize('shop','bright-skein','Bright Skein','ᛇ',{form:'skein',color:'#ecad96'},3,'Fire more often with shorter reach',
    [scale('cooldown',.74),scale('range',.81)],[acquire('spirit',1)]),
  prize('shop','hedge-bell','Hedge Bell','ᚱ',{form:'bell',color:'#edd7b6'},2,'One extra Mortal container and slower fire',
    [scale('cooldown',1.12)],[acquire('add-container',1)]),
  prize('shop','brazen-pin','Brazen Pin','ᛏ',{form:'pin',color:'#e3a97c'},3,'Longer shots and one Spirit shard after fights',
    [scale('range',1.19),scale('knockback',.77)],[clear('spirit',1)]),
  prize('shop','merchant-signet','Merchant Signet','ᚠ',{form:'torque',color:'#ebcf83'},2,'Earn a little more silver and push harder',
    [scale('knockback',1.21)],[coin(1),clear('bonus-silver',1)]),
  prize('shop','old-walking-stone','Old Walking Stone','ᚱ',{form:'compass',color:'#b5cdc0'},4,'A Bone Heart and fast, short shots',
    [scale('cooldown',.76),scale('range',.86)],[acquire('bone',2)]),
  prize('secret','hollow-lamp','Hollow Lamp','ᚲ',{form:'lantern',color:'#a4e2e4'},2,'A Spirit ward and forceful shots',
    [scale('knockback',1.55)],[acquire('spirit',2)]),
  prize('secret','shrouded-whetstone','Shrouded Whetstone','ᚢ',{form:'pin',color:'#bda6da'},3,'Hard close-range shots and Cursed protection',
    [add('damage',2.2),scale('range',.65)],[acquire('cursed',1)]),
  prize('divine','dawn-votive','Dawn Votive','ᛞ',{form:'pendant',color:'#f2e8b3'},2,'Spirit protection today and after fights',
    [],[acquire('spirit',1),clear('spirit',1)],{exclusiveGroup:'altar-oath'}),
  prize('divine','eir-palm','Eir’s Palm','ᛖ',{form:'brooch',color:'#b6e1bc'},3,'Mend two Hearts and extend your reach',
    [scale('range',1.2)],[acquire('heal',4)]),
  prize('covenant','iron-oblation','Iron Oblation','ᛏ',{form:'spindle',color:'#afc1d2'},2,'A Bone Heart and stronger push',
    [scale('knockback',1.65)],[acquire('bone',1)]),
  prize('covenant','mourner-vow','Mourner’s Vow','ᛈ',{form:'pendant',color:'#d39dcc'},4,'Cursed Hearts after each clear and slower shots',
    [scale('speed',.73)],[clear('cursed',2)],{minFloor:2,exclusiveGroup:'altar-oath'}),
  prize('specialty','glazier-pin','Glazier Pin','ᚾ',{form:'pin',color:'#a5e3e9'},2,'Shots fly faster and push harder',
    [scale('speed',1.35),scale('knockback',1.3)],[]),
  prize('specialty','hearth-ember','Hearth Ember','ᚲ',{form:'lantern',color:'#f2a874'},3,'Eira gains a Mortal container and ward',
    [],[acquire('add-container',1),acquire('spirit',2)],{character:'eira'}),
  prize('specialty','veterans-trinket','Veteran’s Trinket','ᛗ',{form:'compass',color:'#e8bb80'},4,'Gain a Cursed Heart and fire faster',
    [scale('cooldown',.78)],[acquire('cursed',2)],{veteran:true})
];
