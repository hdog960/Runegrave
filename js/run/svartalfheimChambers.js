import { FIRST_SOUL_ROOMS } from './firstSoul.js';
const MINE_ROOMS = [
    { title: 'IRON SPUR', family: 'IRON', rune: 'ᛏ', accent: '#d2cbaf', waves: [['iron-hound']] },
    { title: 'TONGS GATE', family: 'IRON', rune: 'ᚪ', accent: '#d5bb96', waves: [['tongs-construct']] },
    { title: 'SLAG RESERVOIR', family: 'ASH', rune: 'ᚲ', accent: '#db9e79', waves: [['slag-sprite', 'slag-sprite']] },
    { title: 'ANVIL TRANSFER', family: 'IRON', rune: 'ᚷ', accent: '#bbc8bc', waves: [['anvil-hauler']] },
    { title: 'HAULER’S SEAM', family: 'IRON', rune: 'ᚠ', accent: '#c6be9d', waves: [['anvil-hauler', 'slag-sprite']] },
    { title: 'ORE SHUNT', family: 'FATE', rune: 'ᛟ', accent: '#d7bab0', waves: [['tongs-construct', 'iron-hound']] },
    { title: 'CINDER DUCT', family: 'ASH', rune: 'ᚨ', accent: '#ebac82', waves: [['coal-wyrm', 'slag-sprite']] },
    { title: 'RIVET GALLERY', family: 'FATE', rune: 'ᛇ', accent: '#cbacb9', waves: [['tarn-warden', 'iron-hound']] },
    { title: 'BELL HAMMER', family: 'SPIRIT', rune: 'ᚹ', accent: '#c4c0b0', waves: [['rime-bell', 'anvil-hauler']] },
    { title: 'CUPOLA PRESS', family: 'ASH', rune: 'ᚾ', accent: '#e0af83', waves: [['tongs-construct', 'slag-sprite'], ['iron-hound']] },
    { title: 'COUNTERWEIGHT', family: 'IRON', rune: 'ᛝ', accent: '#cbc6b6', waves: [['iron-hound', 'anvil-hauler'], ['tongs-construct']] },
    { title: 'THE SUMP GUARD', family: 'ROOT', rune: 'ᛒ', accent: '#b3bd96', waves: [['rift-crab', 'tongs-construct'], ['slag-sprite', 'iron-hound']] }
];
export const SVARTALFHEIM_ENCOUNTERS = MINE_ROOMS.map((line, index) => Object.freeze({
    ...line, id: `sf-${index + 1}`, strength: 1,
    artBaseId: FIRST_SOUL_ROOMS.filter(room => room.family === line.family)[index % 5].id
}));
