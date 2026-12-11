import { FIRST_SOUL_ROOMS } from './firstSoul.js';
const LIGHT = [
    { title: 'DAWN GLADE', family: 'SPIRIT', rune: 'ᛊ', accent: '#ead793', waves: [['sun-moth', 'sun-moth']] },
    { title: 'PRISM HOLLOW', family: 'FATE', rune: 'ᛟ', accent: '#e7cde6', waves: [['prism-spirit']] },
    { title: 'LUMINOUS PATH', family: 'SPIRIT', rune: 'ᚹ', accent: '#e8d9a3', waves: [['lantern-deer']] },
    { title: 'LIGHT BETWEEN TREES', family: 'ROOT', rune: 'ᛒ', accent: '#c8e1ac', waves: [['sun-moth', 'prism-spirit']] },
    { title: 'GOLDEN WINDOW', family: 'ASH', rune: 'ᚲ', accent: '#e7bf8e', waves: [['lantern-deer', 'rime-moth']] },
    { title: 'VEIL OF PRISMS', family: 'FATE', rune: 'ᚷ', accent: '#dfc8ec', waves: [['prism-spirit', 'bone-stalker']] },
    { title: 'DEER’S CROSSING', family: 'ROOT', rune: 'ᛉ', accent: '#ccdba9', waves: [['lantern-deer', 'sun-moth']] },
    { title: 'HEARTWOOD GLEAM', family: 'IRON', rune: 'ᛏ', accent: '#dfd3a5', waves: [['sun-moth', 'tarn-warden']] },
    { title: 'BROKEN RAINBOW', family: 'FATE', rune: 'ᛇ', accent: '#e8d4d1', waves: [['prism-spirit', 'rime-bell'], ['sun-moth']] },
    { title: 'SUNWARD MUSTER', family: 'SPIRIT', rune: 'ᛊ', accent: '#edde98', waves: [['lantern-deer', 'prism-spirit'], ['sun-moth']] }
];
const GREEN = [
    { title: 'SPORE THICKET', family: 'ROOT', rune: 'ᛒ', accent: '#b9d3a0', waves: [['spore-satyr']] },
    { title: 'ROOT’S GRASP', family: 'ROOT', rune: 'ᛉ', accent: '#9abf95', waves: [['root-tangler']] },
    { title: 'THE BRIAR SEAM', family: 'IRON', rune: 'ᛏ', accent: '#c6bf8a', waves: [['briar-boar']] },
    { title: 'VERDANT PURSUIT', family: 'ROOT', rune: 'ᚾ', accent: '#97bb97', waves: [['spore-satyr', 'root-mender']] },
    { title: 'THE BRIAR GROVE', family: 'FATE', rune: 'ᛟ', accent: '#c5b19d', waves: [['briar-boar', 'root-tangler']] },
    { title: 'THE TANGLE', family: 'ROOT', rune: 'ᚦ', accent: '#adc692', waves: [['root-tangler', 'tarn-warden']] },
    { title: 'FERNED CHAPEL', family: 'SPIRIT', rune: 'ᚹ', accent: '#b2cfac', waves: [['spore-satyr', 'cairn-crow']] },
    { title: 'WILD GARDEN', family: 'ROOT', rune: 'ᛒ', accent: '#bed59b', waves: [['briar-boar', 'ash-hound']] },
    { title: 'FERN SOVEREIGN', family: 'FATE', rune: 'ᛟ', accent: '#c0bd91', waves: [['root-tangler', 'spore-satyr'], ['briar-boar']] },
    { title: 'TWIN BRIAR', family: 'IRON', rune: 'ᛏ', accent: '#bcb58f', waves: [['briar-boar', 'root-mender'], ['briar-boar']] }
];
function forestEncounters(prefix, clearings) {
    return clearings.map((room, index) => ({
        ...room, id: `${prefix}-${index + 1}`, strength: 1,
        artBaseId: FIRST_SOUL_ROOMS.filter(template => template.family === room.family)[index % 5].id
    }));
}
export const ALFHEIM_ENCOUNTERS = forestEncounters('al', LIGHT);
export const VANAHEIM_ENCOUNTERS = forestEncounters('va', GREEN);
