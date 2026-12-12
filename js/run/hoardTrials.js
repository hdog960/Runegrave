import { FORSAKEN_HOARD, challengeDefinition } from '../content/challenges.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
export const HOARD_GENERATION = 27;
export const FORSAKEN_GENERATION = 28;
export const HOARD_START_DELAY = 1.4;
const circuit = [
    { title: 'The Coal Ring', rune: 'ᚲ', accent: '#ebb18c', family: 'ASH', artBaseId: 'fs-12', geometry: 'ring-of-witnesses',
        waves: [['draugr', 'ember-spitter'], ['forge-midge', 'ash-hound'], ['coal-galloper']] },
    { title: 'The Silver Steps', rune: 'ᛁ', accent: '#d1e5e9', family: 'SPIRIT', artBaseId: 'fs-16', geometry: 'ice-cloister',
        waves: [['rime-moth', 'white-shear'], ['rime-rider', 'rime-moth'], ['rime-sarcophagus', 'winter-vesper']] },
    { title: 'The Iron Claim', rune: 'ᛏ', accent: '#dfc5a2', family: 'IRON', artBaseId: 'fs-02', geometry: 'quench-yard',
        waves: [['slag-sprite', 'copper-forgeman'], ['iron-cricket', 'slag-rack'], ['hammer-dog', 'stamp-guard', 'smoke-clerk']] }
];
const toll = { id: 'hoard-toll', title: 'The High Toll', rune: 'ᚾ', accent: '#e5a086', family: 'ASH', artBaseId: 'fs-12',
    strength: 2, waves: [['red-flue', 'grate-confessor'], ['coal-galloper', 'sparkscribe'], ['cinder-parson', 'slag-boar', 'ember-spitter']] };
export function createHoardFloor(id, generation) {
    const forsaken = id === FORSAKEN_HOARD;
    const definition = challengeDefinition(id);
    const rooms = {
        '0,0': { id: '0,0', x: 0, y: 0, kind: 'start', depth: 0, doors: { east: '1,0' }, forward: 'east' }
    };
    const reward = (id) => RELIC_REGISTRY.require(id);
    for (const [index, arena] of circuit.entries()) {
        const depth = index + 1, x = depth * 2 - 1, id = `${x},0`, stall = `${x + 1},0`;
        const encounter = { id: `hoard-wave-${depth}`, title: arena.title, rune: arena.rune, family: arena.family,
            accent: arena.accent, artBaseId: arena.artBaseId, waves: arena.waves, strength: forsaken ? 2 : 1 };
        rooms[id] = { id, x, y: 0, kind: 'combat', depth, doors: { west: `${x - 1},0`, east: stall }, forward: 'east', geometry: arena.geometry,
            encounter, rank: forsaken ? 'quickened' : undefined, hoardWave: depth, hoardSilver: forsaken ? 6 + depth * 4 : 8 + depth * 5, relic: depth === 2 ? reward('wyrd-bracer') : undefined };
        rooms[stall] = { id: stall, x: x + 1, y: 0, kind: 'shop', depth, doors: { west: id, east: `${x + 2},0`, ...(depth === 2 ? { north: '4,-1' } : {}) },
            forward: 'east', relicSource: 'shop', offerPool: 'hoard-trade', geometry: 'veiled-market', shopAdjustment: forsaken ? -8 : -14, ...(generation >= FORSAKEN_GENERATION && depth === 3 ? { wyrdWell: true } : {}) };
    }
    rooms['4,-1'] = { id: '4,-1', x: 4, y: -1, kind: 'gauntlet', depth: 2, doors: { south: '4,0' }, geometry: 'ember-chapel',
        encounter: toll, rank: 'ironclad', hoardSilver: 24, relic: reward('high-toll-link') };
    rooms['7,0'] = { id: '7,0', x: 7, y: 0, kind: 'boss', depth: 4, doors: { west: '6,0' }, boss: forsaken ? 'forsaken-fafnir' : 'fafnir', geometry: 'heart-lattice' };
    return { seed: definition.seed, number: 1, biome: 'midgard', condition: 'calm', start: '0,0', boss: '7,0', rooms, challenge: id };
}
