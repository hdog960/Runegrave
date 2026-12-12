import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { HEL_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { deadLightFlags, placeDeadLights } from '../dist/js/health/helHazards.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { CAMPAIGN_ENDINGS, HELS_DOMINION, campaignEndingFor } from '../dist/js/run/campaign.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('Helheim adds a connected third chapter with its own encounters, relics, and final boss',()=>{
  const observed=new Set(),enemies=new Set();
  for(let index=0;index<150;index++){
    const seed=`helheim-${index}`,floor=createFloorGraph(seed,3,undefined,12);
    assert.equal(floor.biome,'helheim');
    assert.equal(floor.realm,undefined);
    assert.equal(floor.condition,'gjoll-lights');
    assert.equal(floor.rooms[floor.boss].boss,HELS_DOMINION.boss);
    let room=floor.rooms[floor.start],chambers=0;
    const rewards=new Set();
    while(room.forward){
      room=floor.rooms[room.doors[room.forward]];
      if(room.kind==='combat'){
        chambers++;
        observed.add(room.encounter.id);
        room.encounter.waves.flat().forEach(enemy=>enemies.add(enemy));
        if(room.relic){
          assert.ok(room.relic.pools.includes('hel-chambers'));
          rewards.add(room.relic.id);
        }
      }
    }
    assert.equal(room.id,floor.boss);
    assert.equal(chambers,8);
    assert.equal(rewards.size,7);
    assert.ok(Object.values(floor.rooms).find(room=>room.kind==='treasure').relic.pools.includes('hel-hoard'));
    assert.deepEqual(createFloorGraph(seed,1,undefined,2),createFloorGraph(seed,1,undefined,3));
    assert.deepEqual(createFloorGraph(seed,2,undefined,2),createFloorGraph(seed,2,undefined,3));
  }
  assert.equal(observed.size,10);
  assert.ok(HEL_ENEMY_IDS.every(enemy=>enemies.has(enemy)));
  assert.equal(BOSS_CATALOG.hel.phases.length,3);
});

test('Gjöll lights warn before damage and stay outside approach geometry',()=>{
  assert.deepEqual(deadLightFlags(.93,0),{warning:true,active:false});
  assert.deepEqual(deadLightFlags(1.84,0),{warning:false,active:true});
  assert.deepEqual(deadLightFlags(2.28+3.6,0),{warning:false,active:true});
  assert.deepEqual(deadLightFlags(2.44,0),{warning:false,active:false});
  const world=makeChamberWorld('furnace-span');
  const reserved=placeFloorDoors(world,['north','south','east','west']).flatMap(door=>[door.point,door.arrival]);
  const lights=placeDeadLights(world,reserved);
  assert.equal(lights.length,2);
  for(const light of lights){
    assert.ok(isPositionFree(world,light));
    assert.ok(reserved.every(point=>Math.hypot(point.x-light.x,point.y-light.y)>35));
  }
});

test('every ending can grant its starting relic',()=>{
  for(const ending of Object.values(CAMPAIGN_ENDINGS)){
    const inventory=new FirstSoulInventory();
    assert.ok(inventory.acquire(ending.reward,new MortalHearts()),ending.name);
    assert.deepEqual(inventory.state.relics,[ending.reward]);
  }
});

test('previous campaigns keep legacy exits and the story reward has a real effect',()=>{
  const seed='ending-migration',floor=createFloorGraph(seed,2,undefined,2),boss=floor.rooms[floor.boss];
  const health=new MortalHearts(),inventory=new FirstSoulInventory();
  const complete={attempt:'ashen-win',seed,floorNumber:2,generation:2,room:boss.id,boss:boss.boss,outcome:'complete',
    actor:{x:180,y:110},world:{x:420,y:235},health:health.exportSave(),inventory:inventory.state,supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:[[boss.id,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
  assert.ok(parseRunSnapshot(complete));
  assert.equal(parseRunSnapshot({...complete,generation:3}),undefined);
  assert.equal(campaignEndingFor({outcome:'complete',floorNumber:2,generation:2,boss:boss.boss}),undefined);
  assert.equal(campaignEndingFor({outcome:'complete',floorNumber:3,generation:3,boss:'hel'}),'hels-dominion');
  assert.deepEqual(RELIC_REGISTRY.require(HELS_DOMINION.reward).pools,['ending']);
  assert.ok(inventory.acquire(HELS_DOMINION.reward,health));
  assert.equal(health.protection.spirit,2);
  assert.deepEqual(inventory.infusions(),[{element:'spectral',stacks:1}]);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/helRelics','scene/helArt','health/helHazards','run/helChambers']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
