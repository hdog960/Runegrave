import { ROOM_LIBRARY_GENERATION } from './chamberLibrary.js';
import { rngStream } from '../core/rng.js';
export const RARE_ROOM_IDS = ['wyrd', 'reversal', 'crawlspace', 'veiled-trader', 'cistern', 'taxed-cache'];
export const RARE_ROOM_GENERATION = 11;
export const RARE_ROOMS = {
    wyrd: { name: 'Wyrd Chamber', door: 'WYRD', geometry: 'wyrd-knot', source: 'wyrd', pool: 'wyrd-stock' },
    reversal: { name: 'Rune Reversal', door: 'RUNES', geometry: 'twin-rune-steps' },
    crawlspace: { name: 'Buried Crawlspace', door: 'CRAWLSPACE', concealed: true, geometry: 'buried-crawlspace' },
    'veiled-trader': { name: 'Veiled Trader', door: 'TRADER', concealed: true, geometry: 'veiled-market', source: 'shop', pool: 'veiled-stock' },
    cistern: { name: 'Ancient Cistern', door: 'CISTERN', geometry: 'ancient-cistern' },
    'taxed-cache': { name: 'Taxed Cache', door: 'TAXED CACHE', concealed: true, geometry: 'taxed-cache' }
};
export function drawRareRoom(floorSeed, generation = RARE_ROOM_GENERATION) {
    const roll = rngStream(floorSeed, 'rare-room:appearance').int(16);
    if (roll < 4 || roll < 6 && generation >= ROOM_LIBRARY_GENERATION)
        return RARE_ROOM_IDS[roll];
}
export const REVERSAL_PLATES = ['sun-plate', 'moon-plate'];
export const isReversalPlate = (action) => action === 'sun-plate' || action === 'moon-plate';
export const reversedRunes = (floorSeed) => rngStream(floorSeed, 'rare-room:plate-order').int(2) === 0;
export const runeOrder = (reverse) => reverse ? [...REVERSAL_PLATES].reverse() : REVERSAL_PLATES;
