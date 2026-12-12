import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DOOR_OFFSET, OPPOSITE_DOOR, createFloorGraph, readFloorSeed } from '../dist/js/run/floorGraph.js';
import { FLOOR_DOOR_RADIUS, placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld, isPositionFree, safeSpawn } from '../dist/js/physics/world.js';
import { EXIT_DIRECTIONS } from '../dist/js/run/wayfinding.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';

function reachable(graph, blocked) {
  const seen = new Set([graph.start]);
  const queue = [graph.start];
  for (const id of queue) {
    for (const next of Object.values(graph.rooms[id].doors)) {
      if (seen.has(next) || next === blocked) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
}

test('5,000 seeds give reproducible, connected floors with real reciprocal cardinal doors and optional treasure', () => {
  const layouts = new Set();
  for (let i = 0; i < 5_000; i++) {
    const seed = `floor-check-${i}`;
    const graph = createFloorGraph(seed);
    const rooms = Object.values(graph.rooms);
    const treasure = rooms.filter(room => room.kind === 'treasure');
    assert.deepEqual(createFloorGraph(seed), graph, seed);
    assert.equal(graph.rooms[graph.start].kind, 'start', seed);
    assert.equal(graph.rooms[graph.boss].kind, 'boss', seed);
    assert.equal(treasure.length, 1, seed);
    assert.equal(Object.keys(treasure[0].doors).length, 1, seed);
    assert.ok(treasure[0].relic, seed);
    assert.equal(reachable(graph).size, rooms.length, seed);
    assert.ok(reachable(graph, treasure[0].id).has(graph.boss), seed);
    assert.equal(new Set(rooms.filter(room => room.kind === 'combat').map(room => room.encounter.id)).size, 8, seed);
    assert.equal(new Set(rooms.filter(room => room.relic&&!room.rare).map(room => room.relic.id)).size, 8, seed);
    for (const room of rooms) {
      for (const [direction, id] of Object.entries(room.doors)) {
        const neighbor = graph.rooms[id];
        assert.ok(neighbor, seed);
        assert.equal(neighbor.doors[OPPOSITE_DOOR[direction]], room.id, seed);
        assert.deepEqual([neighbor.x - room.x, neighbor.y - room.y], DOOR_OFFSET[direction], seed);
      }
    }
    layouts.add(JSON.stringify(rooms.map(room => [room.id, room.doors])));
  }
  assert.ok(layouts.size > 1_000, `Only ${layouts.size} distinct floor layouts`);
});

test('all graph door sets leave enough clearance for entry, backtracking and reachable exits', () => {
  for (const height of [148, 174, 210, 265]) {
    const world = makeRootvaultWorld(420, height);
    const start = safeSpawn(world);
    for (let mask = 1; mask < 1 << EXIT_DIRECTIONS.length; mask++) {
      const directions = EXIT_DIRECTIONS.filter((_, index) => mask & (1 << index));
      const doors = placeFloorDoors(world, directions);
      for (const door of doors) {
        assert.ok(isPositionFree(world, door.point));
        assert.ok(isPositionFree(world, door.arrival));
        assert.ok(walkableRoute(world, start, door.point).length > 1);
        for (const other of doors) {
          assert.ok(Math.hypot(door.arrival.x - other.point.x, door.arrival.y - other.point.y) > FLOOR_DOOR_RADIUS);
          assert.ok(walkableRoute(world, door.arrival, other.point).length > 1);
          if (other !== door) assert.ok(Math.hypot(door.point.x - other.point.x, door.point.y - other.point.y) > 2 * FLOOR_DOOR_RADIUS);
        }
      }
    }
  }
});

test('combat and boss rooms can spawn from their reciprocal doorway at minimum camera height', () => {
  const world = makeRootvaultWorld(420, 148);
  const tested = new Set();
  for (let seed = 0; seed < 100; seed++) {
    const graph = createFloorGraph(String(seed));
    for (const room of Object.values(graph.rooms)) {
      if (room.kind !== 'combat' && room.kind !== 'boss') continue;
      const finish = room.kind === 'boss' ? (room.doors.north ? 'south' : 'north') : undefined;
      const directions = EXIT_DIRECTIONS.filter(direction => room.doors[direction] || direction === finish);
      const key = `${room.encounter?.id ?? 'boss'}:${directions.join(',')}:${room.forward ?? finish}`;
      if (tested.has(key)) continue;
      tested.add(key);
      for (const { direction, arrival } of placeFloorDoors(world, directions)) {
        if (direction === finish) continue;
        const encounter = new HostileEncounter(world, room.kind === 'boss' ? 'warden' : 'crypt', arrival,
          room.encounter && encounterPlan(room.encounter), room.forward ?? finish);
        assert.ok(encounter.snapshot.enemies.every(enemy => isPositionFree(world, enemy, enemy.radius)), key);
      }
    }
  }
  assert.ok(tested.size > 100);
});

test('shareable seeds are readable and the graph and door modules ship in the offline cache', () => {
  assert.equal(readFloorSeed(new URLSearchParams('seed=%20Yggdrasil%20%26%20ᚠ%20')), 'Yggdrasil & ᚠ');
  const linked=new URLSearchParams({seed:'side-descent','return-seed':' Yggdrasil & ᚠ '});
  assert.equal(readFloorSeed(linked,'return-seed'),'Yggdrasil & ᚠ');
  assert.equal(readFloorSeed(linked),'side-descent');
  assert.equal(readFloorSeed(new URLSearchParams(`seed=${'x'.repeat(161)}`)), undefined);
  assert.throws(() => createFloorGraph(' '), RangeError);
  const sw = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
  for (const module of ['floorGraph', 'floorDoors']) {
    const root = readFileSync(new URL(`../js/run/${module}.js`, import.meta.url), 'utf8');
    assert.equal(root, readFileSync(new URL(`../dist/js/run/${module}.js`, import.meta.url), 'utf8'));
    assert.ok(sw.includes(`./js/run/${module}.js`));
  }
});
