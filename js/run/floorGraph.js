import { BOSS_IDS } from '../content/bossCatalog.js';
import { rngStream } from '../core/rng.js';
import { FIRST_SOUL_ROOMS } from './firstSoul.js';
import { RARITY_WEIGHTS, RELIC_REGISTRY } from '../content/relicRegistry.js';
import { pickWeighted, selectEncounter } from './encounterSelection.js';
import { ROOM_GEOMETRY_IDS, ROOM_VARIANTS } from './roomGeometry.js';
import { campaignFloorSeed } from './campaign.js';
import { EXIT_DIRECTIONS } from './wayfinding.js';
export const OPPOSITE_DOOR = {
    north: 'south', south: 'north', east: 'west', west: 'east'
};
export const DOOR_OFFSET = {
    north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0]
};
const COMBAT_ROOMS = 8;
const MAX_SEED_LENGTH = 160;
export function readFloorSeed(parameters) {
    const seed = parameters.get('seed')?.trim();
    return seed && seed.length <= MAX_SEED_LENGTH ? seed : undefined;
}
function shuffle(values, rng) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
export function createFloorGraph(seed, number = 1) {
    if (!seed.trim() || seed.length > MAX_SEED_LENGTH)
        throw new RangeError('Expected a seed of 1–160 characters');
    const floorSeed = campaignFloorSeed(seed, number);
    const layout = rngStream(floorSeed, 'descent:layout');
    const encounters = [...FIRST_SOUL_ROOMS];
    const encounterStream = rngStream(floorSeed, 'descent:encounters');
    const geometryStream = rngStream(floorSeed, 'descent:chambers');
    const geometries = [...ROOM_GEOMETRY_IDS];
    const rewards = rngStream(floorSeed, 'descent:rewards');
    const hoard = pickWeighted(RELIC_REGISTRY.forPool('hoard'), item => RARITY_WEIGHTS[item.rarity], rngStream(floorSeed, 'descent:hoard-reward'));
    const relics = shuffle(RELIC_REGISTRY.forPool('rootvault').filter(item => item.id !== hoard.id), rewards);
    const coordinate = (x, y) => `${x},${y}`;
    const start = { id: coordinate(0, 0), x: 0, y: 0, kind: 'start', depth: 0, doors: {} };
    const occupied = new Map([[start.id, start]]);
    const adjacent = (room, direction) => {
        const [dx, dy] = DOOR_OFFSET[direction];
        return [room.x + dx, room.y + dy];
    };
    const available = (room, direction) => !occupied.has(coordinate(...adjacent(room, direction)));
    function addRoom(from, direction, kind, depth) {
        const [x, y] = adjacent(from, direction);
        const room = { id: coordinate(x, y), x, y, kind, depth, doors: { [OPPOSITE_DOOR[direction]]: from.id } };
        from.doors[direction] = room.id;
        occupied.set(room.id, room);
        return room;
    }
    // The trunk can turn north or south. East is always free at the frontier,
    // so construction has a fixed bound and never depends on retrying a seed.
    const trunk = [];
    let previous = start;
    for (let depth = 1; depth <= COMBAT_ROOMS + 1; depth++) {
        const choices = depth === 1 ? ['east'] : ['north', 'south', 'east'].filter(d => available(previous, d));
        const next = choices[layout.int(choices.length)];
        previous.forward = next;
        previous = addRoom(previous, next, depth <= COMBAT_ROOMS ? 'combat' : 'boss', depth);
        if (previous.kind === 'combat')
            trunk.push(previous);
    }
    const boss = previous;
    const rootvaultBosses = BOSS_IDS.filter(id => id !== 'ash-vowguard');
    const bossId = number === 1 ? rootvaultBosses[rngStream(floorSeed, 'descent:boss').int(rootvaultBosses.length)] : 'ash-vowguard';
    // At least the topmost or bottommost combat room has a free outer edge.
    const branches = trunk.flatMap(room => EXIT_DIRECTIONS.filter(d => available(room, d)).map(direction => ({ room, direction })));
    const branch = branches[layout.int(branches.length)];
    const treasure = addRoom(branch.room, branch.direction, 'treasure', branch.room.depth);
    const secretStream = rngStream(floorSeed, 'descent:secret');
    const secretBranches = trunk.filter(room => room.depth >= 2 && room.depth <= 7)
        .flatMap(room => EXIT_DIRECTIONS.filter(direction => available(room, direction)).map(direction => ({ room, direction })));
    const conceal = secretBranches[secretStream.int(secretBranches.length)];
    addRoom(conceal.room, conceal.direction, 'secret', conceal.room.depth);
    const roomWithoutRelic = rewards.int(COMBAT_ROOMS);
    const rooms = {};
    for (const room of occupied.values()) {
        const combatIndex = room.depth - 1;
        let encounter;
        let geometry;
        if (room.kind === 'combat') {
            encounter = selectEncounter(encounters, room.depth, encounterStream);
            const choices = room.depth <= 2 ? geometries.filter(id => !ROOM_VARIANTS[id].sockets.length) : geometries;
            geometry = pickWeighted(choices, id => ROOM_VARIANTS[id].weight, geometryStream);
            geometries.splice(geometries.indexOf(geometry), 1);
        }
        let relic;
        if (room === treasure)
            relic = hoard;
        else if (room.kind === 'combat' && combatIndex !== roomWithoutRelic) {
            relic = relics[combatIndex - Number(combatIndex > roomWithoutRelic)];
        }
        rooms[room.id] = Object.freeze({ ...room, doors: Object.freeze(room.doors), encounter, geometry, relic, boss: room === boss ? bossId : undefined });
    }
    return Object.freeze({ seed, number, start: start.id, boss: boss.id, rooms: Object.freeze(rooms) });
}
