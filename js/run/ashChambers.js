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
    { title: 'ASH MUSTER', family: 'ASH', rune: 'ᚨ', accent: '#eba47b', waves: [['ash-hound', 'rime-bell'], ['thread-seer', 'rime-moth']] },
    { title: 'MIRE CORDON', family: 'ROOT', rune: 'ᛒ', accent: '#bad4a1', waves: [['mire-slinger', 'rime-moth']] },
    { title: 'LANCER’S OATH', family: 'IRON', rune: 'ᛏ', accent: '#d7c39d', waves: [['grave-lancer']] },
    { title: 'KNUCKLE BARROW', family: 'IRON', rune: 'ᛏ', accent: '#d2a988', waves: [['troll-knuckler', 'cairn-crow']] },
    { title: 'WATCHER’S PERCH', family: 'SPIRIT', rune: 'ᚹ', accent: '#a7dcee', waves: [['cold-watcher']] },
    { title: 'PASSAGE OF MOURNING', family: 'FATE', rune: 'ᛟ', accent: '#d7b4e1', waves: [['mourning-shade', 'cold-watcher']] },
    { title: 'CAIRN ROOST', family: 'SPIRIT', rune: 'ᚹ', accent: '#adc6e0', waves: [['cairn-crow', 'cairn-crow']] },
    { title: 'RIFT POOL', family: 'ASH', rune: 'ᚨ', accent: '#deb194', waves: [['rift-crab', 'mire-slinger']] },
    { title: 'COAL NEST', family: 'ASH', rune: 'ᚨ', accent: '#ea9e77', waves: [['coal-wyrm', 'ash-hound']] },
    { title: 'THE TARN GATE', family: 'ROOT', rune: 'ᛉ', accent: '#b3c79e', waves: [['tarn-warden', 'cairn-crow']] },
    { title: 'SABLE FRAME', family: 'FATE', rune: 'ᛟ', accent: '#d7b8e8', waves: [['sable-loom', 'mourning-shade']] },
    { title: 'ROOT INFIRMARY', family: 'ROOT', rune: 'ᛒ', accent: '#bed8b4', waves: [['root-mender', 'tarn-warden']] },
    { title: 'LEECH’S PLEDGE', family: 'IRON', rune: 'ᛏ', accent: '#de9db2', waves: [['oath-leech', 'troll-knuckler']] },
    { title: 'THE MIREFIRE', family: 'ASH', rune: 'ᚨ', accent: '#b8c39a', waves: [['mire-slinger', 'coal-wyrm'], ['rift-crab']] },
    { title: 'SABLE RETINUE', family: 'FATE', rune: 'ᛟ', accent: '#d9a5d8', waves: [['sable-loom'], ['mire-slinger', 'cairn-crow']] },
    { title: 'THE WINTER GATE', family: 'SPIRIT', rune: 'ᚹ', accent: '#a9dce3', waves: [['cold-watcher', 'rime-bell'], ['grave-lancer']] },
    { title: 'GATHERING AT THE TARN', family: 'ROOT', rune: 'ᛉ', accent: '#b6be9f', waves: [['tarn-warden', 'root-mender'], ['oath-leech']] },
    { title: 'CROWS’ RECKONING', family: 'FATE', rune: 'ᛟ', accent: '#a5c3d6', waves: [['cairn-crow', 'mourning-shade'], ['cairn-crow', 'grave-lancer']] },
    { title: 'FORGE ENTRENCHMENT', family: 'ASH', rune: 'ᚨ', accent: '#efa47e', waves: [['coal-wyrm', 'ember-spitter'], ['troll-knuckler']] },
    { title: 'COLD COVENANT', family: 'SPIRIT', rune: 'ᚹ', accent: '#a1c3dc', waves: [['rift-crab', 'cold-watcher'], ['bone-stalker', 'oath-leech']] },
    { title: 'THE TWIN VOWS', family: 'IRON', rune: 'ᛏ', accent: '#d7c098', waves: [['grave-lancer', 'spear-wight'], ['tarn-warden']] }
];
export const ASHEN_ENCOUNTERS = ASHEN_LINES.map((line, i) => Object.freeze({
    ...line, id: `av-${String(i + 1).padStart(2, '0')}`, strength: 1,
    artBaseId: FIRST_SOUL_ROOMS.filter(room => room.family === line.family)[i % 5].id
}));
/** Authored encounter/geometry combinations for the Ashen Vault's second floor. */
export const ASHEN_ROOMS = Object.freeze(ROOM_GEOMETRY_IDS.flatMap(geometry => ASHEN_ENCOUNTERS.map(encounter => Object.freeze({ id: `${geometry}:${encounter.id}`, geometry, encounter }))));
