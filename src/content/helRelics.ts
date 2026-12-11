import type { RelicDefinition } from './relicRegistry.js';

export const HEL_RELICS:readonly RelicDefinition[]=[
  {id:'river-toll',name:'River Toll',rune:'ᛚ',quality:2,rarity:'common',pools:['hel-chambers'],description:'Earn one extra silver per pickup and one Spirit Heart on binding.',
    visuals:{crest:'raven-hoard',mark:'hoard',pedestal:'SILVER +1 · SPIRIT'},modifiers:[],hooks:[{event:'collect-silver',effect:'bonus-silver',amount:1},{event:'acquire',effect:'spirit',amount:2}]},
  {id:'deadwoven-sash',name:'Deadwoven Sash',rune:'ᛇ',quality:2,rarity:'common',pools:['hel-chambers'],description:'Shoot 8% more often and gain one Cursed Heart.',
    visuals:{crest:'eir-thread',mark:'thread',pedestal:'SPEED · CURSED'},modifiers:[{stat:'cooldown',operation:'multiply',value:.92}],hooks:[{event:'acquire',effect:'cursed',amount:2}]},
  {id:'lament-bone',name:'Lament Bone',rune:'ᛒ',quality:2,rarity:'uncommon',pools:['hel-chambers'],description:'Gain one filled Bone Heart. Ice on your Soulbolts slows foes.',
    visuals:{crest:'shieldroot',mark:'shield',pedestal:'BONE · ICE'},modifiers:[],infusions:[{element:'ice',stacks:1}],hooks:[{event:'acquire',effect:'bone',amount:2}]},
  {id:'seam-shears',name:'Seam Shears',rune:'ᚲ',quality:3,rarity:'uncommon',pools:['hel-chambers'],description:'Raise Soulbolt damage and split on hit into a second path.',
    visuals:{crest:'wyrd-fang',mark:'fang',pedestal:'DMG +1 · SPLIT'},modifiers:[{stat:'damage',operation:'add',value:1}],projectiles:[{kind:'split',amount:1}],hooks:[]},
  {id:'silt-mantle',name:'Silt Mantle',rune:'ᛊ',quality:2,rarity:'common',pools:['hel-chambers'],description:'Poison your targets and heal half a Heart on chamber clears.',
    visuals:{crest:'eir-thread',mark:'thread',pedestal:'POISON · ROOM HEAL'},modifiers:[],infusions:[{element:'poison',stacks:1}],hooks:[{event:'room-clear',effect:'heal',amount:1}]},
  {id:'ferry-needle',name:'Ferry Needle',rune:'ᚾ',quality:3,rarity:'uncommon',pools:['hel-chambers'],description:'Your Soulbolts pierce an additional foe and travel 12% farther.',
    visuals:{crest:'hugin-lens',mark:'lens',pedestal:'PIERCE · REACH'},modifiers:[{stat:'range',operation:'multiply',value:1.12}],projectiles:[{kind:'pierce',amount:1}],hooks:[]},
  {id:'lantern-brim',name:'Lantern Brim',rune:'ᚨ',quality:3,rarity:'uncommon',pools:['hel-chambers'],description:'Spectral marks ride faster Soulbolts.',
    visuals:{crest:'storm-feather',mark:'feather',pedestal:'SPECTRAL · FAST BOLTS'},modifiers:[{stat:'speed',operation:'multiply',value:1.11}],infusions:[{element:'spectral',stacks:1}],hooks:[]},
  {id:'salt-ring',name:'Salt Ring',rune:'ᛉ',quality:2,rarity:'common',pools:['hel-chambers'],description:'Bolts knock foes farther back. Binding grants a Mortal Heart container.',
    visuals:{crest:'ash-anchor',mark:'anchor',pedestal:'KNOCKBACK · HEART'},modifiers:[{stat:'knockback',operation:'multiply',value:1.2}],hooks:[{event:'acquire',effect:'add-container',amount:1}]},
  {id:'gjoll-skiff',name:'Gjöll Skiff',rune:'ᚱ',quality:4,rarity:'rare',pools:['hel-hoard'],description:'Soulbolts carry Ice and Bleed on the way out and back.',
    visuals:{crest:'wyrd-fang',mark:'fang',pedestal:'RETURN · ICE · BLOOD',custom:{form:'brooch',color:'#c6d9dc'}},modifiers:[],projectiles:[{kind:'return',amount:1}],infusions:[{element:'ice',stacks:1},{element:'bleed',stacks:1}],hooks:[]},
  {id:'grief-keystone',name:'Grief Keystone',rune:'ᛟ',quality:4,rarity:'rare',pools:['hel-hoard'],description:'One bouncing Soulbolt carries Lightning. Binding grants two Spirit Hearts.',
    visuals:{crest:'shieldroot',mark:'shield',pedestal:'BOUNCE · SPIRIT'},modifiers:[],projectiles:[{kind:'bounce',amount:1}],infusions:[{element:'lightning',stacks:1}],hooks:[{event:'acquire',effect:'spirit',amount:4}]},
  {id:'hel-thread',name:'The Loose Thread',rune:'ᛞ',quality:4,rarity:'rare',pools:['ending'],description:'The thread saved from Hel grants a Spirit Heart and marks foes with Spectral energy.',
    visuals:{crest:'eir-thread',mark:'thread',pedestal:'SPIRIT · SPECTRAL',custom:{form:'pendant',color:'#d3bbdf'}},modifiers:[],infusions:[{element:'spectral',stacks:1}],hooks:[{event:'acquire',effect:'spirit',amount:2}]}
];
