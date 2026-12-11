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
    hooks:[{event:'room-clear',effect:'heal',amount:2},{event:'room-clear',effect:'cursed',amount:1}],modifiers:[]}
] as const satisfies readonly (Pick<RelicDefinition,'id'|'name'|'rune'|'description'|'hooks'|'modifiers'|'infusions'|'projectiles'>&
  {challenge:ChallengeId;form:NonNullable<RelicDefinition['visuals']['custom']>['form'];color:string})[];

export const CHALLENGE_RELICS:readonly RelicDefinition[]=CHALLENGE_REWARDS.map(({challenge,form,color,...relic})=>({
  ...relic,quality:3,rarity:'uncommon',pools:['specialty'],visuals:{crest:'wyrd-fang',pedestal:relic.description,custom:{form,color}},
  eligibility:{challenge}
}));
