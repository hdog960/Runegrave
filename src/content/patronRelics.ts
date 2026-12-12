import type { RelicDefinition } from './relicRegistry.js';

export const PATRON_RELICS:readonly RelicDefinition[]=[
  {id:'eir-votive',name:'Eir’s Votive',rune:'ᛒ',description:'Bind a filled Bone Heart and restore half a Heart after battle.',
    quality:3,rarity:'uncommon',pools:['divine-favor'],visuals:{crest:'eir-thread',pedestal:'BONE HEART · ROOM HEAL',custom:{form:'pendant',color:'#cbe6ad'}},
    modifiers:[],hooks:[{event:'acquire',effect:'bone',amount:2},{event:'room-clear',effect:'heal',amount:1}]},
  {id:'sunlit-guard',name:'Sunlit Guard',rune:'ᛊ',description:'Bind two Spirit Hearts. Bolts reach 16% farther.',
    quality:3,rarity:'uncommon',pools:['divine-favor'],visuals:{crest:'shieldroot',pedestal:'TWO SPIRIT HEARTS · REACH',custom:{form:'brooch',color:'#efd5a6'}},
    modifiers:[{stat:'range',operation:'multiply',value:1.16}],hooks:[{event:'acquire',effect:'spirit',amount:4}]},
  {id:'aegis-of-dawn',name:'Aegis of Dawn',rune:'ᛉ',description:'Gain a Spirit shard after combat. Bolts ward off foes with Charm and stronger knockback.',
    quality:4,rarity:'rare',pools:['divine-favor'],visuals:{crest:'ash-anchor',pedestal:'ROOM SPIRIT · CHARM · KNOCKBACK',custom:{form:'torque',color:'#e4cf9d'}},
    modifiers:[{stat:'knockback',operation:'multiply',value:1.25}],hooks:[{event:'room-clear',effect:'spirit',amount:1}],infusions:[{element:'charm',stacks:1}]},
  {id:'rime-giant-splinter',name:'Rime Giant Splinter',rune:'ᛁ',description:'Piercing bolts chill foes and deal two extra damage.',
    quality:3,rarity:'uncommon',pools:['jotunn-covenant'],visuals:{crest:'wyrd-fang',pedestal:'PIERCE · ICE · DMG +2',custom:{form:'knife',color:'#aad1de'}},
    modifiers:[{stat:'damage',operation:'add',value:2}],hooks:[],projectiles:[{kind:'pierce',amount:1}],infusions:[{element:'ice',stacks:1}]},
  {id:'hewn-hammer',name:'Hewn Hammer',rune:'ᚦ',description:'Charge heavier bolts that split on impact. Shots take longer to ready.',
    quality:3,rarity:'uncommon',pools:['jotunn-covenant'],visuals:{crest:'ash-anchor',pedestal:'CHARGE · SPLIT · HEAVY BOLTS',custom:{form:'pin',color:'#d3a492'}},
    modifiers:[{stat:'damage',operation:'multiply',value:1.22},{stat:'cooldown',operation:'multiply',value:1.2}],hooks:[],projectiles:[{kind:'charge',amount:1},{kind:'split',amount:1}]},
  {id:'mountain-oath',name:'Mountain Oath',rune:'ᚢ',description:'Lightning bolts ricochet twice and push foes substantially farther.',
    quality:4,rarity:'rare',pools:['jotunn-covenant'],visuals:{crest:'storm-feather',pedestal:'TWO RICOCHETS · LIGHTNING · KNOCKBACK',custom:{form:'crown',color:'#dbc4eb'}},
    modifiers:[{stat:'knockback',operation:'multiply',value:1.42}],hooks:[],projectiles:[{kind:'bounce',amount:2}],infusions:[{element:'lightning',stacks:1}]}
];
