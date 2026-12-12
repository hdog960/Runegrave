import type { FirstRoom } from './firstSoul.js';

export const FIRST_THREAD_GENERATION=35;
export const UNWRITTEN_LOOM_GENERATION=46;
export const THREAD_OBJECTS={
  'shuttle-pin':{name:'First Shuttle Pin',chapter:'halls-of-hel'},
  'broken-measure':{name:'Broken Measure',chapter:'serpent-heart'},
  'unbound-thread':{name:'Unbound Thread',chapter:'yggdrasil-crown'}
} as const;
export type ThreadObjectId=keyof typeof THREAD_OBJECTS;
export const THREAD_OBJECT_IDS=Object.keys(THREAD_OBJECTS) as ThreadObjectId[];
export const isThreadObject=(id:unknown):id is ThreadObjectId=>typeof id==='string'&&Object.hasOwn(THREAD_OBJECTS,id);
export const threadObjectIn=(chapter:string|undefined)=>THREAD_OBJECT_IDS.find(id=>THREAD_OBJECTS[id].chapter===chapter);

type Chamber=readonly [id:string,title:string,waves:FirstRoom['waves']];
const threadRooms=(source:readonly Chamber[],artBaseId:string,accent:string):FirstRoom[]=>
  source.map(([id,title,waves],index)=>({id,title,waves,artBaseId,accent,family:'FATE',rune:'ᛟ',strength:index<4?2:3}));
export const UNSPUN_CHAMBERS=threadRooms([
  ['the-empty-anvil','The Empty Anvil',[['minute-keeper','heatless-draugr']]],
  ['embers-without-heat','Embers Without Heat',[['seam-breaker','frost-wolf']]],
  ['an-old-workshop','An Old Workshop',[['slag-rack','heatless-draugr']]],
  ['iron-before-fire','Iron Before Fire',[['minute-keeper','slag-gull'],['seam-breaker']]],
  ['molten-rime','Molten Rime',[['tongs-construct','rime-moth'],['minute-keeper']]],
  ['a-name-in-metal','A Name in Metal',[['heatless-draugr','seam-breaker'],['crank-vessel']]],
  ['edge-of-an-age','Edge of an Age',[['forge-acolyte-shade','minute-keeper'],['heatless-draugr']]],
  ['why-the-world-holds','Why the World Holds',[['forge-acolyte-shade','seam-breaker'],['minute-keeper','frost-wolf']]]
],'fs-02','#b9d4d1');
export const FIRST_LIGHT_CHAMBERS=threadRooms([
  ['seed-before-soil','Seed Before Soil',[['bloom-before-dawn','slumbering-sap']]],
  ['a-silent-grove','A Silent Grove',[['sap-witch','glass-finch']]],
  ['private-sun','Private Sun',[['beforelight-wasp','choirless-seed']]],
  ['no-shadows-yet','No Shadows Yet',[['bloom-before-dawn','beforelight-wasp'],['glint-wasp']]],
  ['light-in-a-root','Light in a Root',[['slumbering-sap','glass-finch'],['choirless-seed']]],
  ['changing-branches','Changing Branches',[['bloom-before-dawn','choirless-seed'],['slumbering-sap']]],
  ['shadow-in-a-seed','Shadow in a Seed',[['beforelight-wasp','slumbering-sap'],['fern-buck','choirless-seed']]],
  ['the-empty-morning','The Empty Morning',[['bloom-before-dawn','slumbering-sap'],['beforelight-wasp','choirless-seed']]]
],'fs-14','#d7d699');

export const LOOM_CHAMBERS=threadRooms([
  ['loose-end','Loose End',[['beforelight-wasp','unwritten-dead']]],
  ['tangle-of-names','Tangle of Names',[['minute-keeper','root-water-moth']]],
  ['silent-shuttle','Silent Shuttle',[['first-root-guard','choirless-seed']]],
  ['bent-reed','Bent Reed',[['heatless-draugr','slumbering-sap'],['twig-oracle']]],
  ['strand-of-ember','Strand of Ember',[['ember-memory','beforelight-wasp'],['seam-breaker']]],
  ['hands-at-the-loom','Hands at the Loom',[['forge-acolyte-shade','choirless-seed'],['riven-hart']]],
  ['unused-strand','Unused Strand',[['bloom-before-dawn','root-water-moth'],['minute-keeper','unwritten-dead']]],
  ['the-first-knot','The First Knot',[['first-root-guard','choirless-seed'],['seam-breaker','twig-oracle']]]
],'fs-14','#c1becf');

export function threadMemory(chapter:string|undefined):string|undefined {
  if(chapter==='unspun-forge')return 'The first smiths hammered the roots into shape before the Sun warmed them. The tool marks are still here.';
  if(chapter==='green-before-light')return 'Urd kept one thread loose. A world could change its course if at least one choice remained unwritten.';
  if(chapter==='unwritten-loom')return 'The Norns left the first shuttle empty. Someone has been weaving the same life into its place ever since.';
}
