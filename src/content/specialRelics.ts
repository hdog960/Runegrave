import type { RelicDefinition } from './relicRegistry.js';

export const SPECIAL_RELICS:readonly RelicDefinition[]=[
  {id:'bronze-scales',name:'Bronze Scales',rune:'ᚠ',quality:3,rarity:'uncommon',pools:['miniboss'],
    description:'Take six silver now and deal more damage with each Soulbolt.',
    visuals:{crest:'raven-hoard',mark:'hoard',pedestal:'SILVER +6 · DAMAGE'},
    modifiers:[{stat:'damage',operation:'add',value:1.1}],hooks:[{event:'acquire',effect:'bonus-silver',amount:6}]},
  {id:'hearth-talon',name:'Hearth Talon',rune:'ᚲ',quality:3,rarity:'uncommon',pools:['miniboss'],
    description:'Piercing Soulbolts inflict Burning.',
    visuals:{crest:'wyrd-fang',mark:'fang',pedestal:'PIERCE · FIRE'},modifiers:[],
    hooks:[],projectiles:[{kind:'pierce',amount:1}],infusions:[{element:'fire',stacks:1}]},
  {id:'jarless-crown',name:'Jarless Crown',rune:'ᛟ',quality:4,rarity:'rare',pools:['miniboss'],
    description:'Gain a Mortal Heart and fire returning Soulbolts that carry Spectral energy.',
    visuals:{crest:'wyrd-fang',custom:{form:'crown',color:'#e2bfdc'},pedestal:'HEART · RETURN · SPECTRAL'},modifiers:[],
    hooks:[{event:'acquire',effect:'add-container',amount:1}],projectiles:[{kind:'return',amount:1}],infusions:[{element:'spectral',stacks:1}]},
  {id:'trial-brace',name:'Trial Brace',rune:'ᛏ',quality:2,rarity:'uncommon',pools:['gauntlet'],
    description:'Take a filled Bone Heart and fire faster.',
    visuals:{crest:'shieldroot',mark:'shield',pedestal:'BONE · FIRE RATE'},
    modifiers:[{stat:'cooldown',operation:'multiply',value:.88}],hooks:[{event:'acquire',effect:'bone',amount:2}]},
  {id:'chamber-knot',name:'Chamber Knot',rune:'ᛒ',quality:3,rarity:'uncommon',pools:['gauntlet'],
    description:'Your Spirit recovers after each clear. Soulbolts bounce off stone.',
    visuals:{crest:'eir-thread',mark:'thread',pedestal:'CLEAR WARD · BOUNCE'},modifiers:[],
    hooks:[{event:'room-clear',effect:'spirit',amount:1}],projectiles:[{kind:'bounce',amount:1}]},
  {id:'thorn-iron',name:'Thorn Iron',rune:'ᚦ',quality:3,rarity:'rare',pools:['gauntlet'],
    description:'Splitting shots Poison enemies and cause Bleeding.',
    visuals:{crest:'ash-anchor',mark:'anchor',pedestal:'SPLIT · POISON · BLEED'},modifiers:[],hooks:[],
    projectiles:[{kind:'split',amount:1}],infusions:[{element:'poison',stacks:1},{element:'bleed',stacks:1}]}
];
