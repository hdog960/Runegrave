import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ASGARD_RELICS } from '../dist/js/content/asgardRelics.js';
import { ASGARD_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { placeSkySeals, skySealFlags } from '../dist/js/health/asgardHazards.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { CAUSEWAY_CHAMBERS, THRONE_CHAMBERS } from '../dist/js/run/asgardChambers.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { availableCampaignExitDoors, campaignEdges, campaignExitDoors } from '../dist/js/run/routeGraph.js';
import { ASGARD_GEOMETRY_IDS, makeChamberWorld } from '../dist/js/run/roomGeometry.js';

const seed = 'asgard-journey';

test('a saved Helheim ending opens the Sky Stair in generation six and older layouts remain playable', () => {
  const exits = campaignExitDoors({ south: 'entry' }, campaignEdges('ashen-vault', FLOOR_GENERATION));
  assert.deepEqual(availableCampaignExitDoors(exits, {}).map(door => door.edge.to), ['halls-of-hel']);
  const progress = { endingVictories: { 'hels-dominion': 'prior-helheim' } };
  assert.deepEqual(availableCampaignExitDoors(exits, progress).map(door => door.edge.to), ['halls-of-hel', 'shattered-causeway']);
  assert.equal(campaignEdges('ashen-vault', 5).length, 1);
  assert.throws(() => createFloorGraph(seed, 3, undefined, 5, 'asgard'), /branch/);
  for (const floor of [1, 2, 3]) {
    assert.deepEqual(createFloorGraph(seed, floor), createFloorGraph(seed, floor, undefined, 5));
  }
  assert.deepEqual(createFloorGraph(seed, 2, undefined, FLOOR_GENERATION, 'frost-crossing'),
    createFloorGraph(seed, 2, undefined, 5, 'frost-crossing'));
  const ending = { outcome: 'complete', floorNumber: 4, generation: FLOOR_GENERATION, branch: 'asgard', boss: 'odins-echo' };
  assert.equal(campaignEndingFor(ending), 'throne-of-asgard');
  assert.equal(campaignEndingFor({ ...ending, boss: 'hel' }), undefined);
});

test('both seeded Asgard chapters reach their exclusive encounters and reward pools', () => {
  const encounters = new Set();
  const foes = new Set();
  const layouts = new Set();
  const treasures = new Set();
  for (let index = 0; index < 240; index++) {
    for (const [number, chapter, boss, chamberPool, treasurePool] of [
      [3, 'shattered-causeway', 'sky-stair-keeper', 'causeway-chambers', 'asgard-hoard'],
      [4, 'valaskjalf', 'odins-echo', 'throne-chambers', 'asgard-throne-hoard']
    ]) {
      const floor = createFloorGraph(`${seed}-${index}`, number, undefined, FLOOR_GENERATION, 'asgard');
      assert.equal(floor.chapter, chapter);
      assert.equal(floor.biome, 'asgard');
      assert.equal(floor.condition, 'sky-seals');
      assert.equal(floor.rooms[floor.boss].boss, boss);
      const rooms = Object.values(floor.rooms);
      const treasure = rooms.find(room => room.kind === 'treasure');
      assert.deepEqual(treasure.relic.pools, [treasurePool]);
      treasures.add(treasure.relic.id);
      const shrine = rooms.find(room => room.kind === 'shrine');
      assert.equal(shrine.relicSource, 'divine');
      assert.equal(shrine.offerPool, 'asgard-shrine');
      const combat = rooms.filter(room => room.kind === 'combat');
      assert.equal(combat.filter(room => room.relic).length, 7);
      for (const room of combat) {
        if (room.relic) assert.deepEqual(room.relic.pools, [chamberPool]);
        encounters.add(room.encounter.id);
        for (const foe of room.encounter.waves.flat()) foes.add(foe);
        layouts.add(room.geometry);
      }
    }
  }
  assert.deepEqual(encounters, new Set([...CAUSEWAY_CHAMBERS, ...THRONE_CHAMBERS].map(room => room.id)));
  assert.ok(ASGARD_ENEMY_IDS.every(id => foes.has(id)));
  assert.ok(ASGARD_GEOMETRY_IDS.every(id => layouts.has(id)));
  assert.deepEqual(treasures, new Set(ASGARD_RELICS.filter(relic => relic.pools[0].endsWith('hoard')).map(relic => relic.id)));
});

test('sky seals warn before both strikes and leave room to move from every arrival', () => {
  assert.deepEqual(skySealFlags(.2, 0), { warning: false, active: false });
  assert.deepEqual(skySealFlags(.9, 0), { warning: true, active: false });
  assert.deepEqual(skySealFlags(1.49, 0), { warning: false, active: true });
  assert.deepEqual(skySealFlags(1.99, 0), { warning: true, active: false });
  assert.deepEqual(skySealFlags(2.39, 0), { warning: false, active: true });
  assert.deepEqual(skySealFlags(3, 0), { warning: false, active: false });
  for (const geometry of [...ASGARD_GEOMETRY_IDS, 'sky-stair-arena', 'empty-throne-arena']) {
    const world = makeChamberWorld(geometry);
    const doors = placeFloorDoors(world, ['north', 'south', 'east', 'west']);
    const reserved = doors.flatMap(door => [door.point, door.arrival]);
    for (const { arrival } of doors) for (const { point } of doors) {
      assert.ok(walkableRoute(world, arrival, point).length > 1, geometry);
    }
    const seals = placeSkySeals(world, reserved, true);
    assert.equal(seals.length, 3);
    assert.ok(seals.every(seal => reserved.every(point => Math.hypot(seal.x - point.x, seal.y - point.y) > 35)));
  }
});

test('the offline shell includes Asgard’s gameplay and art modules', () => {
  const worker = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
  for (const path of ['content/asgardRelics', 'run/asgardChambers', 'health/asgardHazards', 'scene/asgardArt']) {
    assert.ok(worker.includes(`./js/${path}.js`));
  }
});

test('the throne hoard and ending relic grant their stated Bone Hearts', () => {
  for (const [id, bones] of [['seat-of-the-fallen', [2, 2]], ['empty-throne-seal', [2]]]) {
    const health = new MortalHearts();
    assert.ok(new FirstSoulInventory().acquire(id, health));
    assert.deepEqual(health.protection.bone, bones);
  }
});
