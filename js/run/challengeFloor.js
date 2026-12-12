import { challengeDefinition, isHoardTrial } from '../content/challenges.js';
import { LAST_TRIAL_GENERATION } from '../content/lastTrials.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { FIRST_SOUL_ROOMS } from './firstSoul.js';
import { createHoardFloor } from './hoardTrials.js';
import { EINHERJAR_ARENAS, EINHERJAR_CHALLENGE } from './einherjar.js';
const landing = { id: '0,0', x: 0, y: 0, kind: 'start', depth: 0, forward: 'east', doors: { east: '1,0' } };
export function createChallengeFloor(id, generation = Number.MAX_SAFE_INTEGER) {
    if (isHoardTrial(id))
        return createHoardFloor(id, generation);
    const challenge = challengeDefinition(id);
    if (challenge.requires && generation < LAST_TRIAL_GENERATION)
        throw new RangeError('This trial is unavailable in this floor generation');
    if (id === EINHERJAR_CHALLENGE) {
        const rooms = { '0,0': landing };
        for (const [index, arena] of EINHERJAR_ARENAS.entries()) {
            const depth = index + 1;
            const id = `${depth},0`;
            const final = depth === EINHERJAR_ARENAS.length;
            rooms[id] = { id, x: depth, y: 0, kind: final ? 'boss' : 'miniboss', depth, geometry: arena.geometry, boss: arena.boss,
                forward: final ? undefined : 'east', doors: { west: `${index},0`, ...(final ? {} : { east: `${depth + 1},0` }) },
                relic: 'relic' in arena ? RELIC_REGISTRY.require(arena.relic) : undefined };
        }
        return { seed: challenge.seed, number: 1, biome: 'midgard', condition: challenge.condition,
            start: '0,0', boss: `${EINHERJAR_ARENAS.length},0`, rooms, challenge: id };
    }
    const art = FIRST_SOUL_ROOMS.find(room => room.id === challenge.art);
    const encounter = { ...art, id: `arena-${id}`, title: challenge.name, artBaseId: art.id, waves: challenge.waves, strength: 1 };
    const rooms = {
        '0,0': landing,
        '1,0': { id: '1,0', x: 1, y: 0, kind: 'combat', depth: 1, forward: 'east', doors: { west: '0,0', east: '2,0' }, encounter,
            rank: challenge.rank, geometry: challenge.geometry, relic: RELIC_REGISTRY.require(challenge.arenaRelic) },
        '2,0': { id: '2,0', x: 2, y: 0, kind: 'boss', depth: 2, doors: { west: '1,0' }, boss: challenge.boss }
    };
    return { seed: challenge.seed, number: 1, biome: challenge.theme ?? 'midgard', condition: challenge.condition, start: '0,0', boss: '2,0', rooms, challenge: id };
}
