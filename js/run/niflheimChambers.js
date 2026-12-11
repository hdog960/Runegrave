import { FIRST_SOUL_ROOMS } from './firstSoul.js';
const FROST_LINES = [
    { title: 'RIME WATCH', family: 'SPIRIT', rune: 'ᛁ', accent: '#b9e4ed', waves: [['rime-moth', 'rime-moth']] },
    { title: 'WOLF’S LEDGE', family: 'ASH', rune: 'ᚾ', accent: '#a7cbd3', waves: [['frost-wolf']] },
    { title: 'ICE NEEDLES', family: 'IRON', rune: 'ᛏ', accent: '#bbd9ec', waves: [['icicle-sower']] },
    { title: 'WINTER TOLL', family: 'SPIRIT', rune: 'ᚹ', accent: '#b4c6e3', waves: [['rime-bell', 'rime-moth']] },
    { title: 'FROST TRAP HALL', family: 'IRON', rune: 'ᚦ', accent: '#b8d5dd', waves: [['cold-watcher', 'rift-crab']] },
    { title: 'VEIL OF NEEDLES', family: 'FATE', rune: 'ᛟ', accent: '#c9c4ec', waves: [['mist-binder', 'icicle-sower']] },
    { title: 'HOUND’S CROSSING', family: 'ASH', rune: 'ᛉ', accent: '#b6d4d4', waves: [['frost-wolf', 'cairn-crow']] },
    { title: 'RIVEN GLACIER', family: 'ROOT', rune: 'ᛒ', accent: '#b2d8e0', waves: [['shard-husk', 'rime-bell']] },
    { title: 'BENEATH THE ICE', family: 'FATE', rune: 'ᚸ', accent: '#cdc4e5', waves: [['mist-binder', 'bone-stalker']] },
    { title: 'BLACK ICE FORD', family: 'ROOT', rune: 'ᚾ', accent: '#a7c0d5', waves: [['frost-wolf', 'rift-crab'], ['icicle-sower']] },
    { title: 'RIMEWARD MUSTER', family: 'IRON', rune: 'ᛏ', accent: '#bfd6e4', waves: [['cold-watcher', 'rime-bell'], ['mist-binder']] },
    { title: 'FROZEN CRYPT', family: 'SPIRIT', rune: 'ᛁ', accent: '#b9e1ec', waves: [['icicle-sower', 'mourning-shade'], ['frost-wolf']] }
];
export const NIFLHEIM_ENCOUNTERS = FROST_LINES.map((line, index) => Object.freeze({
    ...line, id: `nf-${index + 1}`, strength: 1,
    artBaseId: FIRST_SOUL_ROOMS.filter(room => room.family === line.family)[index % 5].id
}));
