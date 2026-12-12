import { FINAL_REALM_GUARDIANS } from '../dist/js/run/guardianSources.js';
import { DEEP_REALM_GUARDIANS } from '../dist/js/content/deepRealmBosses.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SVARTALFHEIM_BOSSES } from '../dist/js/content/bossCatalog.js';
import { SVARTALFHEIM_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { forgeContact, forgeHazardFlags, isPress, placeForgeHazards } from '../dist/js/health/forgeHazards.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { relicOfferPrice } from '../dist/js/run/relicPools.js';
import { isPositionFree } from '../dist/js/physics/world.js';

test('each Svartalfheim floor has one forge, eight encounters, and a reachable machine guardian',()=>{
  const bosses=new Set(),enemies=new Set();
  for(let i=0;i<650;i++){
    const seed=`dwarven-mine-${i}`,floor=createFloorGraph(seed,1,'svartalfheim');
    const rooms=Object.values(floor.rooms),chambers=rooms.filter(room=>room.kind==='combat');
    const forges=rooms.filter(room=>room.kind==='forge');
    assert.equal(forges.length,1,seed);
    const [forge]=forges;
    assert.equal(forge.relicSource,'forge');
    assert.equal(Object.keys(forge.doors).length,1);
    const [host]=Object.values(forge.doors);
    assert.ok(Object.values(floor.rooms[host].doors).includes(forge.id));
    assert.equal(chambers.length,8);
    for(const chamber of chambers)for(const enemy of chamber.encounter.waves.flat())enemies.add(enemy);
    bosses.add(floor.rooms[floor.boss].boss);
  }
  assert.deepEqual(bosses,new Set([...SVARTALFHEIM_BOSSES,DEEP_REALM_GUARDIANS.svartalfheim,FINAL_REALM_GUARDIANS.svartalfheim]));
  assert.ok(SVARTALFHEIM_ENEMY_IDS.every(id=>enemies.has(id)));
});

test('molten vents and overhead presses warn, follow real geometry, and deal distinct amounts',()=>{
  const world=makeChamberWorld('furnace-span');
  const reserved=placeFloorDoors(world,['north','east','west']).flatMap(door=>[door.arrival,door.point]);
  const [vent,press]=placeForgeHazards(world,reserved);
  assert.equal(isPress(vent),false);
  assert.equal(isPress(press),true);
  for(const hazard of [vent,press]){
    assert.ok(isPositionFree(world,hazard));
    assert.ok(reserved.every(point=>Math.hypot(point.x-hazard.x,point.y-hazard.y)>35));
    const warning=forgeHazardFlags(.57-hazard.phase,hazard);
    assert.equal(warning.warning,true);
    assert.equal(warning.active,false);
    hazard.active=forgeHazardFlags(1.45-hazard.phase,hazard).active;
  }
  assert.equal(forgeContact(vent,vent),1);
  assert.equal(forgeContact(press,press),2);
});

test('the forge converts silver to functional weapon upgrades from its own source',()=>{
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  const offers=RELIC_REGISTRY.forPool('forge');
  const [edge,rivet]=['dwarf-forged-edge','quenched-rivet'].map(id=>offers.find(item=>item.id===id));
  assert.ok(edge&&rivet);
  const cost=relicOfferPrice('forge',edge)+relicOfferPrice('forge',rivet);
  assert.equal(inventory.spendSilver(cost),false);
  inventory.awardSilver(cost);
  for(const item of [edge,rivet]){
    assert.ok(inventory.spendSilver(relicOfferPrice('forge',item)));
    assert.ok(inventory.acquire(item.id,health));
  }
  assert.equal(inventory.state.silver,0);
  assert.equal(inventory.profile().damage,3);
  assert.equal(inventory.projectileRules().pierce,1);
  assert.deepEqual(inventory.infusions(),[{element:'fire',stacks:1}]);
  assert.ok(RELIC_REGISTRY.forPool('shop').every(item=>item.id!==edge.id&&item.id!==rivet.id));
});

test('Svartalfheim art, rooms, and hazards ship offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['scene/svartalfheimArt','health/forgeHazards','run/svartalfheimChambers']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
