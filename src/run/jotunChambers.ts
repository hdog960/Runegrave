import type { FirstRoom } from './firstSoul.js';

const chambers:readonly (readonly [string,string,FirstRoom['waves']])[]=[
  ['ridge-offering','Ridge Offering',[['scree-hound','slope-wraith']]],
  ['high-balcony','High Balcony',[['ridge-tosser','scree-hound']]],
  ['the-burden','The Burden',[['rune-hauler']]],
  ['trolls-causeway','Troll’s Causeway',[['barrow-troll','slope-wraith']]],
  ['cairn-shelter','Cairn Shelter',[['cairn-crone','slope-wraith']]],
  ['the-unlaid-stone','The Unlaid Stone',[['rune-hauler','ridge-tosser']]],
  ['crag-pens','Crag Pens',[['barrow-troll','scree-hound'],['ridge-tosser']]],
  ['last-mile','Last Mile',[['slope-wraith','cairn-crone'],['rune-hauler']]],
  ['summerless-court','Summerless Court',[['ridge-tosser','slope-wraith'],['barrow-troll']]],
  ['three-cairns','Three Cairns',[['cairn-crone','scree-hound'],['rune-hauler','slope-wraith']]]
];

export const JOTUN_CHAMBERS:readonly FirstRoom[]=chambers.map(([id,title,waves],index)=>({
  id,title,waves,family:'ASH',rune:'ᚦ',accent:'#ded5c3',strength:index<7?1:2,artBaseId:'fs-12'
}));
