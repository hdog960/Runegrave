import { FIRST_SOUL_ROOMS } from './firstSoul.js';
import { ROOM_GEOMETRY_IDS } from './roomGeometry.js';
const ASHEN_LINES = [
    { title: 'HOUND’S WAKE', family: 'ASH', rune: 'ᚨ', accent: '#ebaa78', waves: [['ash-hound']] },
    { title: 'RIME ROOST', family: 'SPIRIT', rune: 'ᚹ', accent: '#aed6e8', waves: [['rime-moth', 'rime-moth']] },
    { title: 'SPEAR OATH', family: 'IRON', rune: 'ᛏ', accent: '#d8c098', waves: [['spear-wight']] },
    { title: 'EMBER FURNACE', family: 'ASH', rune: 'ᚨ', accent: '#eb996e', waves: [['ember-spitter', 'shard-husk']] },
    { title: 'HERALD’S REST', family: 'ROOT', rune: 'ᛉ', accent: '#aacba4', waves: [['grave-herald', 'spear-wight']] },
    { title: 'WOVEN BARROW', family: 'FATE', rune: 'ᛟ', accent: '#d5afe8', waves: [['knot-weaver', 'rime-moth']] },
    { title: 'FROZEN CARILLON', family: 'SPIRIT', rune: 'ᚹ', accent: '#b2c4e5', waves: [['rime-bell', 'rime-moth']] },
    { title: 'STALKER’S BONE YARD', family: 'IRON', rune: 'ᛏ', accent: '#d6c8a1', waves: [['bone-stalker', 'ash-hound']] },
    { title: 'SIPHON CHAMBER', family: 'ROOT', rune: 'ᛉ', accent: '#d4a1b3', waves: [['ash-siphon', 'grave-herald']] },
    { title: 'ASH MUSTER', family: 'ASH', rune: 'ᚨ', accent: '#eba47b', waves: [['ash-hound', 'rime-bell'], ['thread-seer', 'rime-moth']] }
];
export const ASHEN_ENCOUNTERS = ASHEN_LINES.map((line, i) => Object.freeze({
    ...line, id: `av-${String(i + 1).padStart(2, '0')}`, strength: 1,
    artBaseId: FIRST_SOUL_ROOMS.filter(room => room.family === line.family)[i % 5].id
}));
/** Authored encounter/geometry combinations for the Ashen Vault's second floor. */
export const ASHEN_ROOMS = Object.freeze(ROOM_GEOMETRY_IDS.flatMap(geometry => ASHEN_ENCOUNTERS.map(encounter => Object.freeze({ id: `${geometry}:${encounter.id}`, geometry, encounter }))));
