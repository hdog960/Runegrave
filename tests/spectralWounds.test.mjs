import assert from 'node:assert/strict';
import test from 'node:test';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { NASTROND_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { placeUndertow, undertowFlags } from '../dist/js/health/helHazards.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { NASTROND_CHAMBERS } from '../dist/js/run/helChambers.js';
import { availableCampaignExitDoors, campaignEdges, campaignExitDoors } from '../dist/js/run/routeGraph.js';
import { makeChamberWorld, NASTROND_GEOMETRY_IDS } from '../dist/js/run/roomGeometry.js';

test('spectral wounds convert Spirit protection once per grace period', () => {
  const hearts = new MortalHearts();
  hearts.grantProtection('spirit', 2);
  assert.equal(hearts.hurt(1, 'gjoll-undertow', 'curse-spirit'), 'converted');
  assert.equal(hearts.totalUnits, 8);
  assert.deepEqual(hearts.protection, { spirit: 1, cursed: 1, bone: [] });
  assert.equal(hearts.takeCurseRetaliation(), 0);
  assert.equal(hearts.hurt(1, 'gjoll-undertow', 'curse-spirit'), 'blocked');
  const resumed = new MortalHearts();
  resumed.restore(hearts.exportSave());
  assert.deepEqual(resumed.exportSave(), hearts.exportSave());
  for (let frame = 0; frame < 120; frame++) resumed.step(1 / 120);
  assert.equal(resumed.hurt(1, 'gjoll-undertow', 'curse-spirit'), 'converted');
  assert.deepEqual(resumed.protection, { spirit: 0, cursed: 2, bone: [] });
});

test('a spectral wound that cannot convert deals normal damage', () => {
  const hearts = new MortalHearts();
  hearts.grantProtection('spirit', 1);
  hearts.grantProtection('cursed', 6);
  assert.equal(hearts.hurt(1, 'gjoll-undertow', 'curse-spirit'), 'hurt');
  assert.deepEqual(hearts.protection, { spirit: 0, cursed: 6, bone: [] });
  assert.equal(hearts.takeCurseRetaliation(), 0);
  const mortal = new MortalHearts(1);
  assert.equal(mortal.hurt(2, 'gjoll-undertow', 'curse-spirit'), 'dead');
  assert.equal(mortal.hurt(1, 'gjoll-undertow', 'curse-spirit'), 'ignored');
});

test('the Lower Ferry uses the second doorway only after a prior Helheim ending', () => {
  const exits = campaignExitDoors({ south: 'entry' }, campaignEdges('halls-of-hel', FLOOR_GENERATION), true);
  const progress = { endingVictories: { 'hels-dominion': 'prior-end' } };
  assert.deepEqual(availableCampaignExitDoors(exits, {}), [{ direction:'north' }]);
  const [ending, ferry] = availableCampaignExitDoors(exits, progress);
  assert.equal(ending.direction, 'north');
  assert.equal(ferry.edge.to, 'nastrond-shore');
  assert.notEqual(ferry.direction, ending.direction);
  assert.equal(campaignEdges('halls-of-hel', 6).length, 0);
  assert.equal(campaignEdges('halls-of-hel', FLOOR_GENERATION, 'frost-crossing').length, 0);
  assert.equal(campaignEndingFor({outcome:'complete', boss:'hel', floorNumber:3, generation:FLOOR_GENERATION}), 'hels-dominion');
  assert.equal(campaignEndingFor({outcome:'complete', boss:'oath-eater', floorNumber:4, generation:FLOOR_GENERATION, branch:'gjoll-below'}), 'debt-of-gjoll');
});

test('seeded shore chambers, grouped relics, and named foes appear in reachable rooms', () => {
  const encounters = new Set(), layouts = new Set(), foes = new Set(), doors = new Map();
  for (let index=0; index<240; index++) {
    const floor=createFloorGraph(`shore-audit-${index}`,4,undefined,FLOOR_GENERATION,'gjoll-below');
    assert.equal(floor.condition, 'spectral-tide');
    const rooms=Object.values(floor.rooms);
    assert.equal(rooms.find(room=>room.kind==='shrine').offerPool,'nastrond-covenant');
    assert.deepEqual(rooms.find(room=>room.kind==='treasure').relic.pools,['nastrond-hoard']);
    assert.equal(floor.rooms[floor.boss].geometry,'tally-stone-arena');
    const combat=rooms.filter(room=>room.kind==='combat');
    assert.equal(combat.filter(room=>room.relic).length,7);
    for(const room of [...combat,floor.rooms[floor.boss]]){
      if(room.relic)assert.deepEqual(room.relic.pools,['nastrond-chambers']);
      if(room.encounter){
        encounters.add(room.encounter.id);
        for(const foe of room.encounter.waves.flat())foes.add(foe);
        layouts.add(room.geometry);
      }
      const directions=Object.keys(room.doors).sort();
      doors.set(`${room.geometry}:${directions.join(',')}`,[room.geometry,directions]);
    }
  }
  assert.deepEqual(encounters,new Set(NASTROND_CHAMBERS.map(room=>room.id)));
  assert.ok(NASTROND_ENEMY_IDS.every(foe=>foes.has(foe)));
  assert.ok(NASTROND_GEOMETRY_IDS.every(id=>layouts.has(id)));
  for(const [geometry,directions] of doors.values()){
    const world=makeChamberWorld(geometry),placed=placeFloorDoors(world,directions);
    for(const {arrival} of placed)for(const {point} of placed)assert.ok(walkableRoute(world,arrival,point).length>1);
  }
});

test('the undertow warns before it strikes and stays clear of the guardian doors', () => {
  assert.deepEqual(undertowFlags(.25,0),{warning:false,active:false});
  assert.deepEqual(undertowFlags(1.4,0),{warning:true,active:false});
  assert.deepEqual(undertowFlags(2.1,0),{warning:false,active:true});
  assert.deepEqual(undertowFlags(3.1,0),{warning:false,active:false});
  const world=makeChamberWorld('tally-stone-arena');
  const reserved=placeFloorDoors(world,['north','south','east','west']).flatMap(door=>[door.point,door.arrival]);
  const pads=placeUndertow(world,reserved,true);
  assert.equal(pads.length,3);
  assert.ok(pads.every(pad=>reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>35)));
});
