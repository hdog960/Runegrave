import type { CharacterId } from '../content/characters.js';
import type { FirstRoom } from './firstSoul.js';
import type { CampaignChapter } from './routeGraph.js';

type CrownRoom=readonly [id:string,title:string,waves:FirstRoom['waves']];
const rooms=(source:readonly CrownRoom[],artBaseId:string,accent:string):FirstRoom[]=>source.map(([id,title,waves],index)=>(
  {id,title,waves,artBaseId,accent,family:'ROOT',rune:'ᛉ',strength:index<4?2:3}
));
export const CROWN_HALLS=rooms([
  ['lower-sill','The Lower Sill',[['root-water-moth','drowned-root']]],
  ['swollen-platform','The Swollen Platform',[['ferry-stump','river-wight']]],
  ['bog-writing','Bog Writing',[['unwritten-dead','root-water-moth']]],
  ['returning-sails','Returning Sails',[['drowned-root','mourning-shade'],['ferry-stump']]],
  ['soaked-roots','Soaked Roots',[['unwritten-dead','drowned-root'],['root-water-moth']]],
  ['the-open-landing','The Open Landing',[['ferry-stump','root-water-moth'],['unwritten-dead']]],
  ['silt-choir','Silt Choir',[['unwritten-dead','ferry-stump'],['drowned-root','river-wight']]],
  ['no-more-fares','No More Fares',[['drowned-root','root-water-moth'],['unwritten-dead','ferry-stump']]]
],'fs-25','#aecbb7');
export const CROWN_ASH=rooms([
  ['banked-hall','The Banked Hall',[['ember-memory','unfired-hound']]],
  ['forward-ash','The Further Ash',[['banked-idol','ember-memory']]],
  ['ash-archive','Ash Archive',[['ashes-collector','ash-siphon']]],
  ['undying-coals','Undying Coals',[['unfired-hound','ember-memory'],['banked-idol']]],
  ['forge-unstitched','Forge Unstitched',[['ashes-collector','banked-idol'],['ember-memory']]],
  ['scattered-fuel','Scattered Fuel',[['ember-memory','ember-spitter'],['unfired-hound','ashes-collector']]],
  ['the-closed-forge','The Closed Forge',[['banked-idol','unfired-hound'],['ashes-collector']]],
  ['after-the-flame','After the Flame',[['ember-memory','ashes-collector'],['banked-idol','unfired-hound']]]
],'fs-03','#e0ae85');
export const CROWN_ROOT=rooms([
  ['white-bough','The White Bough',[['crown-hornet','twig-oracle']]],
  ['unmoored-pier','The Unmoored Pier',[['riven-hart','first-root-guard']]],
  ['root-among-roots','Root Among Roots',[['twig-oracle','riven-hart']]],
  ['first-ringing','First Ringing',[['first-root-guard','crown-hornet'],['twig-oracle']]],
  ['new-bark','New Bark',[['riven-hart','crown-hornet'],['first-root-guard']]],
  ['split-sap','Split Sap',[['twig-oracle','first-root-guard'],['riven-hart']]],
  ['eyes-under-boughs','Eyes Under Boughs',[['crown-hornet','twig-oracle'],['riven-hart','vault-hammer']]],
  ['over-the-world','Over the World',[['first-root-guard','riven-hart'],['crown-hornet','twig-oracle']]]
],'fs-14','#d7d997');

const memories={
  wayfarer:'Vargr remembers the last footprint on the road home. He had left it facing the door.',
  eira:'Eira remembers setting a bowl by the cold hearth for her brother. In the morning it was empty.',
  skadi:'Skadi’s Disciple remembers a trail that ended at a frozen river. The tracks returned on the far shore.',
  brynja:'Brynja remembers the shield she broke over a friend’s body. The friend woke and asked her to stop.',
  hrafn:'Hrafn remembers the first prophecy he refused to tell. The people it named lived.',
  sigrun:'Sigrun remembers leaving one fallen warrior where his children could find him.',
  ulf:'Ulf remembers laying down his axe before he knew whether the other man would follow.',
  nott:'Nótt remembers the day her shadow arrived home before she did. Someone had lit the stove for both.',
  brokkr:'Brokkr remembers the small bell he made for the river ferry. He hears it again in the roots.',
  mimir:'Mimir remembers the question he answered before Odin asked it. He wishes he had waited.',
  lokk:'Lokk remembers meeting his own gaze in a stolen mirror and looking away first.',
  asta:'Asta remembers watching the forge go dark at dawn. The ember she saved kindled another hearth.',
  fen:'Fen remembers the night his wolves chose to follow him. He had stopped calling.',
  ivar:'Ivar remembers the last oath he broke. The people he swore it to came to carry him anyway.',
  dagr:'Dagr remembers handing Dusk the lamp. For once neither of them was left in the dark.',
  runa:'Runa remembers a grave with her name on it and new grass at the foot.',
  hroth:'Hroth remembers hearing thunder from below the soil, before he ever saw the sky.'
} as const;
const crownChapters=['unwoven-halls','fading-vault','yggdrasil-crown'] as const;
export const isCrownChapter=(chapter:CampaignChapter|undefined):boolean=>crownChapters.some(id=>id===chapter);
export function crownMemory(chapter:CampaignChapter|undefined,hero:CharacterId):string|undefined {
  if(chapter==='unwoven-halls')return 'The toll has stopped. Unclaimed memories float back up the roots.';
  if(chapter==='fading-vault'){
    const standard=hero==='fractured-vargr'?'wayfarer':hero.replace(/^fractured-/,'') as keyof typeof memories;
    return memories[standard];
  }
  if(chapter==='yggdrasil-crown')return 'Odin tore the first root free to see whether the worlds could live past their last prophecy. He stayed to hold the break.';
}
