import type { ChallengeId } from './challenges.js';
import type { RelicDefinition } from './relicRegistry.js';

const CHALLENGE_REWARDS=[
  {challenge:'ember-watch',id:'watchers-wick',name:'Watcher’s Wick',rune:'ᚲ',form:'lantern',color:'#f4bc7d',
    description:'Soulbolts burn more fiercely, and clear rewards include one silver.',
    infusions:[{element:'fire',stacks:2}],hooks:[{event:'room-clear',effect:'bonus-silver',amount:1}],modifiers:[]},
  {challenge:'rime-hunt',id:'rime-hunters-horn',name:'Rime Hunter’s Horn',rune:'ᚾ',form:'spur',color:'#ade0ef',
    description:'Soulbolts slow enemies and can ricochet from one wall.',
    infusions:[{element:'ice',stacks:1}],projectiles:[{kind:'bounce',amount:1}],hooks:[],modifiers:[]},
  {challenge:'iron-fate',id:'iron-victory-knot',name:'Iron Victory Knot',rune:'ᛏ',form:'skein',color:'#e5cb98',
    description:'Gain two half-filled Bone Hearts and heavier, slower shots.',
    hooks:[{event:'acquire',effect:'bone',amount:1},{event:'acquire',effect:'bone',amount:1}],
    modifiers:[{stat:'damage',operation:'add',value:2},{stat:'cooldown',operation:'multiply',value:1.23}]},
  {challenge:'woven-dark',id:'weavers-lantern',name:'Weaver’s Lantern',rune:'ᛟ',form:'lantern',color:'#d8bbe8',
    description:'Soulbolts split and leave a Spectral mark on impact.',
    infusions:[{element:'spectral',stacks:1}],projectiles:[{kind:'split',amount:1}],hooks:[],modifiers:[]},
  {challenge:'last-vow',id:'last-vow-seal',name:'Last Vow Seal',rune:'ᛈ',form:'brooch',color:'#e3a7c4',
    description:'Recover one Heart and gain a Cursed shard after each combat clear.',
    hooks:[{event:'room-clear',effect:'heal',amount:2},{event:'room-clear',effect:'cursed',amount:1}],modifiers:[]},
  {challenge:'glacier-watch',id:'surveyors-rune',name:'Surveyor’s Rune',rune:'ᛁ',form:'compass',color:'#a9dfe9',
    description:'Longer shots Pierce and build two Ice stacks on impact.',
    infusions:[{element:'ice',stacks:2}],projectiles:[{kind:'pierce',amount:1}],hooks:[],modifiers:[{stat:'range',operation:'multiply',value:1.13}]},
  {challenge:'forge-debt',id:'paid-in-iron',name:'Paid in Iron',rune:'ᚠ',form:'pin',color:'#deb28b',
    description:'Take nine silver now. A returning bolt carries Burning.',
    infusions:[{element:'fire',stacks:1}],projectiles:[{kind:'return',amount:1}],hooks:[{event:'acquire',effect:'bonus-silver',amount:9}],modifiers:[]},
  {challenge:'prism-circuit',id:'prism-banner',name:'Prism Banner',rune:'ᛊ',form:'compass',color:'#e3d8a7',
    description:'Spread shorter Lightning shots and gain a Spirit Heart on binding.',
    infusions:[{element:'lightning',stacks:1}],projectiles:[{kind:'multishot',amount:1}],hooks:[{event:'acquire',effect:'spirit',amount:2}],
    modifiers:[{stat:'range',operation:'multiply',value:.88}]},
  {challenge:'bramble-oath',id:'fern-harness',name:'Fern Harness',rune:'ᛉ',form:'torque',color:'#b8d0a1',
    description:'Take a filled Bone Heart and fire a fast beam that inflicts Poison.',
    infusions:[{element:'poison',stacks:1}],projectiles:[{kind:'beam',amount:1}],hooks:[{event:'acquire',effect:'bone',amount:2}],
    modifiers:[{stat:'cooldown',operation:'multiply',value:.9}]},
  {challenge:'last-lantern',id:'garmrs-chain',name:'Garmr’s Chain',rune:'ᛞ',form:'brooch',color:'#c6aacb',
    description:'Take a Cursed Heart when bound. Your bolts split and leave Spectral marks and Bleed.',
    infusions:[{element:'spectral',stacks:1},{element:'bleed',stacks:1}],projectiles:[{kind:'split',amount:1}],
    hooks:[{event:'acquire',effect:'cursed',amount:2}],modifiers:[]},
  {challenge:'einherjar-gauntlet',id:'einherjar-brooch',name:'Einherjar Brooch',rune:'ᛏ',form:'brooch',color:'#e6c28f',
    description:'Bolt damage rises by 2. Gain half a Spirit Heart after clearing a chamber.',
    hooks:[{event:'room-clear',effect:'spirit',amount:1}],modifiers:[{stat:'damage',operation:'add',value:2}]}
] as const satisfies readonly (Pick<RelicDefinition,'id'|'name'|'rune'|'description'|'hooks'|'modifiers'|'infusions'|'projectiles'>&
  {challenge:ChallengeId;form:NonNullable<RelicDefinition['visuals']['custom']>['form'];color:string})[];

export const CHALLENGE_RELICS:readonly RelicDefinition[]=CHALLENGE_REWARDS.map(({challenge,form,color,...relic})=>({
  ...relic,quality:3,rarity:'uncommon',pools:['specialty'],visuals:{crest:'wyrd-fang',pedestal:relic.description,custom:{form,color}},
  eligibility:{challenge}
}));
