import test from 'node:test';
import assert from 'node:assert/strict';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { CAMPAIGN_FLOORS, campaignFloorSeed } from '../dist/js/run/campaign.js';
import { CHARACTER_CATALOG, brynjaUnlocked } from '../dist/js/content/characters.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { runSlot } from '../dist/js/platform/runSaves.js';

test('campaign uses two reproducible floors and preserves the original first-floor seed identity',()=>{
  const seed='campaign-audit';
  assert.equal(CAMPAIGN_FLOORS,2);
  assert.equal(campaignFloorSeed(seed,1),seed);
  assert.throws(()=>campaignFloorSeed(seed,3),RangeError);
  const first=createFloorGraph(seed);
  const second=createFloorGraph(seed,2);
  assert.equal(second.seed,seed);
  assert.equal(second.number,2);
  assert.equal(second.rooms[second.boss].boss,'ash-vowguard');
  assert.notEqual(first.rooms[first.boss].boss,'ash-vowguard');
  assert.deepEqual(second,createFloorGraph(seed,2));
  assert.notDeepEqual(first.rooms,second.rooms);
});

test('Brynja unlocks on an Ash Vowguard clear and keeps a separate run with heavier, slower shots',()=>{
  const brynja=CHARACTER_CATALOG.brynja;
  const wayfarer=CHARACTER_CATALOG.wayfarer;
  assert.ok(!brynjaUnlocked(['rootbound-warden','barrow-bell']));
  assert.ok(brynjaUnlocked(['ash-vowguard']));
  assert.notEqual(runSlot('seed','brynja'),runSlot('seed','wayfarer'));
  const inventory=new FirstSoulInventory(RELIC_REGISTRY,brynja.profile);
  const health=new MortalHearts(brynja.hearts);
  health.grantProtection('bone',brynja.bone);
  assert.equal(health.state.containers,4);
  assert.deepEqual(health.protection.bone,[1]);
  assert.ok(brynja.speed<wayfarer.speed);
  assert.ok(inventory.profile().damage>wayfarer.profile.damage);
  assert.ok(inventory.profile().cooldown>wayfarer.profile.cooldown);
  inventory.acquire('wyrd-fang',health);
  assert.equal(inventory.profile().damage,4);
});
