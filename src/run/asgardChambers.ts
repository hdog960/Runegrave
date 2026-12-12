import type { FirstRoom } from './firstSoul.js';

type Chamber = Pick<FirstRoom, 'title' | 'rune' | 'strength' | 'waves'>;

function chambers(prefix: string, family: FirstRoom['family'], accent: string, rooms: readonly Chamber[]): readonly FirstRoom[] {
  return rooms.map((room, index) => ({ ...room, id: `${prefix}-${index + 1}`, family, accent }));
}

export const CAUSEWAY_CHAMBERS = chambers('causeway', 'FATE', '#d0b585', [
  { title: 'THE LAST SPAN', rune: 'ᚱ', strength: 1, waves: [['golden-vigil', 'glass-finch']] },
  { title: 'SHATTERED BALUSTRADE', rune: 'ᚺ', strength: 1, waves: [['broken-valkyrie', 'cairn-crow']] },
  { title: 'THE FALLEN ARCH', rune: 'ᛏ', strength: 2, waves: [['seat-scribe', 'dawn-spear'], ['golden-vigil']] },
  { title: 'WATCH PLATFORM', rune: 'ᛉ', strength: 2, waves: [['seat-scribe', 'golden-vigil'], ['glass-finch']] },
  { title: 'THE SUNWARD STAIR', rune: 'ᛊ', strength: 2, waves: [['broken-valkyrie', 'seat-scribe'], ['dawn-spear']] },
  { title: 'OATH ON THE SPAN', rune: 'ᚾ', strength: 3, waves: [['golden-vigil', 'broken-valkyrie'], ['seat-scribe']] },
  { title: 'GILT AND ASH', rune: 'ᚲ', strength: 2, waves: [['golden-vigil', 'ash-hound'], ['broken-valkyrie']] },
  { title: 'RAVEN PERCH', rune: 'ᚨ', strength: 2, waves: [['cairn-crow', 'cairn-crow', 'seat-scribe'], ['golden-vigil']] },
  { title: 'THE CLIMBING WIND', rune: 'ᚢ', strength: 3, waves: [['broken-valkyrie', 'glass-finch'], ['broken-valkyrie', 'cairn-crow']] },
  { title: 'THE MISSING RUNG', rune: 'ᛇ', strength: 3, waves: [['dawn-spear', 'seat-scribe'], ['golden-vigil', 'glass-finch']] }
]);

export const THRONE_CHAMBERS = chambers('throne', 'IRON', '#b7a8c2', [
  { title: 'THE EMPTY AUDIENCE', rune: 'ᛟ', strength: 1, waves: [['seat-scribe', 'river-wight']] },
  { title: 'HUGINN’S WINDOW', rune: 'ᚨ', strength: 1, waves: [['cairn-crow', 'golden-vigil'], ['cairn-crow']] },
  { title: 'MUNINN’S WINDOW', rune: 'ᛗ', strength: 2, waves: [['cairn-crow', 'broken-valkyrie'], ['seat-scribe']] },
  { title: 'THE SILENCED TABLE', rune: 'ᚦ', strength: 2, waves: [['seat-scribe', 'seat-scribe'], ['golden-vigil']] },
  { title: 'SPEAR RACKS', rune: 'ᛏ', strength: 2, waves: [['dawn-spear', 'golden-vigil'], ['broken-valkyrie']] },
  { title: 'THE COUNCIL OF ONE', rune: 'ᛁ', strength: 3, waves: [['golden-vigil', 'seat-scribe'], ['broken-valkyrie', 'glass-finch']] },
  { title: 'HALL OF BROKEN OATHS', rune: 'ᚾ', strength: 2, waves: [['broken-valkyrie', 'oath-collector'], ['golden-vigil']] },
  { title: 'THE VEILED PILLAR', rune: 'ᛇ', strength: 3, waves: [['seat-scribe', 'mourning-shade'], ['broken-valkyrie', 'golden-vigil']] },
  { title: 'THE ROOT’S SHADOW', rune: 'ᛃ', strength: 2, waves: [['golden-vigil', 'lament-weaver'], ['seat-scribe', 'seat-scribe']] },
  { title: 'THE LAST STEPS TO THE SEAT', rune: 'ᛞ', strength: 3, waves: [['broken-valkyrie', 'golden-vigil'], ['seat-scribe', 'glass-finch']] }
]);

export const CELESTIAL_CAUSEWAY=chambers('meridian','FATE','#eed9a0',[
  {title:'THE GLASS MERIDIAN',rune:'ᛊ',strength:2,waves:[['sun-disc','gilt-javelin']]},
  {title:'SOLSTICE MEASURE',rune:'ᛃ',strength:3,waves:[['bridge-engine','sun-disc'],['gilt-javelin']]},
  {title:'STAIR OF THE WHEEL',rune:'ᚱ',strength:3,waves:[['meridian-steed','dawn-spear'],['bridge-engine']]},
  {title:'NOON WATCH',rune:'ᛟ',strength:3,waves:[['constellation-keeper','gilt-javelin'],['sun-disc','meridian-steed']]}
]);

export const CELESTIAL_THRONE=chambers('celestial-vault','IRON','#dec9e1',[
  {title:'THE INSCRIBED DOME',rune:'ᚨ',strength:2,waves:[['constellation-keeper','sun-disc']]},
  {title:'HALL OF MEASURES',rune:'ᛇ',strength:2,waves:[['bridge-engine','seat-scribe'],['gilt-javelin']]},
  {title:'CONSTELLATION FORGE',rune:'ᛏ',strength:3,waves:[['sun-disc','meridian-steed'],['constellation-keeper']]},
  {title:'THE SECOND AUDIENCE',rune:'ᛗ',strength:3,waves:[['gilt-javelin','constellation-keeper'],['bridge-engine','meridian-steed']]}
]);
