import type { FirstRoom } from './firstSoul.js';

type Encounter=readonly [string,string,FirstRoom['waves']];
const chambers:readonly Encounter[]=[
  ['ember-awning','Ember Awning',[['ash-phoenix']]],
  ['pitch-lane','Pitch Lane',[['firebrand-archer','wisp']]],
  ['basalt-porch','Basalt Porch',[['basalt-brute','draugr']]],
  ['magma-bellows','Magma Bellows',[['magma-tender','ash-phoenix']]],
  ['cinder-choir','Cinder Choir',[['cinder-witch','firebrand-archer']]],
  ['burning-byre','Burning Byre',[['slag-boar','ash-phoenix']]],
  ['molten-warrens','Molten Warrens',[['ash-phoenix','cinder-witch'],['firebrand-archer']]],
  ['spear-in-flame','Spear in Flame',[['firebrand-archer','magma-tender'],['basalt-brute']]],
  ['heap-of-coals','Heap of Coals',[['ash-phoenix','firebrand-archer'],['magma-tender','slag-boar']]],
  ['forge-in-the-deep','Forge in the Deep',[['basalt-brute','cinder-witch'],['slag-boar','ash-phoenix']]]
];

export const MUSPEL_CHAMBERS:readonly FirstRoom[]=chambers.map(([id,title,waves],index)=>({
  id,title,waves,family:'ASH',rune:'ᚲ',accent:'#efb487',strength:index<7?1:2,artBaseId:'fs-12'
}));
