import { rngStream } from '../core/rng.js';
import { FIRST_SOUL_ROOMS } from './firstSoul.js';
import { encounterCost, pickWeighted } from './encounterSelection.js';
import { materialPools, isSimpleRelic } from './relicEffects.js';
import { eligibleRelics, relicPoolWeight } from './relicPools.js';
export const REALITY_GENERATION = 19;
export const REALITY_STATIONS = {
    'recast-relic': { label: 'RECAST RELIC', rune: 'ᚱ', ink: '#d8bbdf', price: 7, currency: 'silver', limit: 1,
        hint: '7 SILVER · REPLACE A SIMPLE RELIC WITH A WEIGHTED DRAW' },
    'reflect-relic': { label: 'REFLECT RELIC', rune: 'ᛗ', ink: '#c2c9e0', price: 9, currency: 'silver', limit: 1,
        hint: '9 SILVER · REPEAT A SIMPLE RELIC’S STATS ONCE PER DESCENT' },
    'rewrite-chamber': { label: 'REWRITE CHAMBER', rune: 'ᛞ', ink: '#d9c48f', price: 11, currency: 'silver', limit: 1,
        hint: '11 SILVER · CHANGE ONE UNVISITED BATTLE AND ITS REWARD' }
};
export const isRealityAction = (value) => typeof value === 'string' && Object.hasOwn(REALITY_STATIONS, value);
export function recastRelic(previous, eligibility, rng) {
    if (!isSimpleRelic(previous))
        return;
    const pool = previous.pools.find(source => materialPools.includes(source));
    if (!pool)
        return;
    const eligible = eligibleRelics(pool, eligibility).filter(isSimpleRelic);
    const candidates = eligible.filter(item => item.id !== previous.id);
    return candidates.length ? pickWeighted(candidates, item => relicPoolWeight(item) * (1 + item.quality), rng) : undefined;
}
export function rewriteableRooms(floor, loom, visited) {
    return Object.values(floor.rooms).filter(room => room.kind === 'combat' && room.depth > loom.depth &&
        !visited.has(room.id) && !!room.encounter).sort((left, right) => left.depth - right.depth);
}
export function applyRealityRewrite(floor, rewrite, reward) {
    const room = floor.rooms[rewrite.room];
    const loom = Object.values(floor.rooms).find(candidate => candidate.kind === 'reality-loom');
    if (!loom || !room || room.kind !== 'combat' || room.depth <= loom.depth || !room.encounter || reward.id !== rewrite.reward)
        return;
    const encounter = room.encounter;
    const matches = FIRST_SOUL_ROOMS.filter(candidate => candidate.id !== encounter.id && encounterCost(candidate) <= encounterCost(encounter));
    if (!matches.length)
        return;
    const stream = rngStream(floor.seed, `reality-chamber:${floor.number}:${room.id}`);
    const next = matches[stream.int(matches.length)];
    return { ...floor, rooms: { ...floor.rooms, [room.id]: { ...room, encounter: next, relic: reward, configuration: undefined, rank: undefined,
                relicSource: undefined, offerPool: undefined } } };
}
