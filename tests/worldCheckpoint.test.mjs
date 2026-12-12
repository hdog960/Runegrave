import { FINAL_ENEMIES } from '../dist/js/content/finalEnemies.js';
import { UNWRITTEN_ENEMIES } from '../dist/js/content/unwrittenGuardians.js';
import { ELITE_ENEMIES } from '../dist/js/content/eliteEnemies.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_IDS } from '../dist/js/content/bossCatalog.js';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { CHARACTER_CATALOG } from '../dist/js/content/characters.js';
import { ARENA_ENEMY_IDS, DEPTH_ENEMIES } from '../dist/js/content/deepEnemies.js';
import { PLAYABLE_SIDE_REALMS } from '../dist/js/content/realmCatalog.js';
import { RELIC_REGISTRY, RELIC_SOURCES } from '../dist/js/content/relicRegistry.js';
import { DEEP_REALM_RELICS } from '../dist/js/content/deepRealmRelics.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { TRANSFORMATION_IDS } from '../dist/js/content/transformations.js';
import { ENEMY_KINDS, HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph,FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { campaignPath } from '../dist/js/run/routeGraph.js';
import { DEEP_REALM_ENEMIES } from '../dist/js/content/deepRealmEnemies.js';
import { CHECKPOINT_ENEMIES } from '../dist/js/content/checkpointEnemies.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('world content counts include the Lower Ferry and arena foes appear in playable trials',()=>{
  assert.equal(RELIC_REGISTRY.items.length+RELIC_REGISTRY.activeItems.length,750);
  assert.equal(Object.keys(CHARACTER_CATALOG).filter(id=>!id.startsWith('fractured-')).length,17);
  assert.equal(Object.keys(DEPTH_ENEMIES).length+ENEMY_KINDS.length,250);
  assert.equal(BOSS_IDS.length,100);
  assert.equal(TRANSFORMATION_IDS.length,17);
  assert.equal(CHALLENGE_IDS.length,32);
  const arenas=CHALLENGE_IDS.map(challengeDefinition).filter(challenge=>challenge.theme);
  assert.equal(new Set(arenas.map(challenge=>challenge.theme)).size,9);
  const hired=arenas.flatMap(challenge=>challenge.waves.flat());
  assert.ok(ARENA_ENEMY_IDS.every(foe=>hired.includes(foe)));
  for(const id of CHALLENGE_IDS){
    const challenge=challengeDefinition(id),floor=createFloorGraph(challenge.seed,1,id);
    assert.equal(floor.biome,challenge.theme??'midgard');
    assert.equal(floor.realm,undefined);
    assert.equal(floor.rooms[floor.boss].boss,challenge.boss);
    if(challenge.theme)assert.ok(RELIC_REGISTRY.forPool('specialty').some(relic=>relic.name===challenge.reward));
  }
});

test('at least 5,000 actual encounter and layout combinations spawn, clear, and have reachable exits',t=>{
  const configurations=new Map();
  const foes=new Set();
  const locations=Object.keys(PLAYABLE_SIDE_REALMS).map(realm=>[1,realm]);
  const routeSteps=new Set();
  for(const branch of [undefined,'frost-crossing','asgard','gjoll-below','serpents-coil','crown','first-thread']){
    for(const [index,step] of campaignPath(FLOOR_GENERATION,branch).entries()){
      const key=`${index+1}/${step.branch}`;
      if(routeSteps.has(key))continue;
      routeSteps.add(key);
      locations.push([index+1,undefined,step.branch]);
    }
  }
  for(let index=0;index<400;index++)for(const [number,realm,branch] of locations){
    const floor=createFloorGraph(`configuration-ledger-${index}`,number,realm,undefined,branch);
    for(const room of Object.values(floor.rooms)){
      if(room.kind!=='combat'&&room.kind!=='gauntlet')continue;
      room.encounter.waves.flat().forEach(enemy=>foes.add(enemy));
      const key=JSON.stringify([room.geometry,room.encounter.waves,room.encounter.strength]);
      if(!configurations.has(key))configurations.set(key,room);
    }
  }
  assert.ok(configurations.size>=5000,`${configurations.size} distinct playable rooms`);
  const missing=[...Object.keys(CHECKPOINT_ENEMIES),...Object.keys(DEEP_REALM_ENEMIES),...Object.keys(ELITE_ENEMIES),...Object.keys(UNWRITTEN_ENEMIES),...Object.keys(FINAL_ENEMIES)]
    .filter(enemy=>!foes.has(enemy));
  assert.deepEqual(missing,[]);
  t.diagnostic(`${configurations.size} distinct encounter and geometry combinations`);
  const checkedDoors=new Set();
  for(const room of configurations.values()){
    const world=makeChamberWorld(room.geometry),doors=placeFloorDoors(world,Object.keys(room.doors));
    const [entrance]=doors;
    for(const door of doors){
      const key=`${room.geometry}/${entrance.direction}/${door.direction}`;
      if(checkedDoors.has(key))continue;
      assert.ok(walkableRoute(world,entrance.arrival,door.point).length>1,key);
      checkedDoors.add(key);
    }
    const battle=new HostileEncounter(world,'crypt',entrance.arrival,encounterPlan(room.encounter,room.rank),entrance.direction);
    const health=new MortalHearts(12);
    for(let frame=0;frame<24&&battle.snapshot.phase==='locked';frame++){
      for(const enemy of battle.enemies.filter(enemy=>enemy.alive)){
        assert.ok(isPositionFree(world,enemy,enemy.radius),room.encounter.id);
        battle.hitAt(enemy,1,100,{x:0,y:0});
      }
      battle.step(1/120,entrance.arrival,health);
    }
    assert.equal(battle.snapshot.phase,'gate',room.encounter.id);
  }
});

test('the themed Frost and Root arena timers survive valid saves for those challenges',()=>{
  for(const [challenge,status] of [['glacier-watch','frost'],['bramble-oath','rooted']]){
    const {seed}=challengeDefinition(challenge),floor=createFloorGraph(seed,1,challenge);
    const snapshot={attempt:'arena-theme',seed,challenge,room:floor.start,outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},
      health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
      revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,[status]:.35};
    assert.equal(parseRunSnapshot(snapshot)[status],.35);
    assert.equal(parseRunSnapshot({...snapshot,challenge:undefined}),undefined);
  }
});


test('deep realm relics enter their named source in new descents and activate distinct forms',()=>{
  for(const relic of DEEP_REALM_RELICS){
    const [source]=relic.pools;
    assert.ok(RELIC_SOURCES.includes(source));
    const eligibility={floor:3,character:'wayfarer',owned:[],veteran:true};
    assert.ok(!eligibleRelics(source,{...eligibility,generation:19}).some(item=>item.id===relic.id));
    assert.ok(eligibleRelics(source,{...eligibility,generation:20}).some(item=>item.id===relic.id));
  }
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  for(const form of ['frostblood','gilded','threadbearer']){
    const [first,second,third]=DEEP_REALM_RELICS.filter(relic=>relic.forms?.includes(form));
    inventory.acquire(first.id,health);
    inventory.acquire(second.id,health);
    assert.ok(!inventory.transformations().includes(form));
    inventory.acquire(third.id,health);
    assert.ok(inventory.transformations().includes(form));
  }
  const restored=new FirstSoulInventory();
  restored.restore(inventory.state);
  assert.deepEqual(restored.transformations(),['frostblood','gilded','threadbearer']);
  assert.ok(restored.infusions().filter(infusion=>infusion.element==='ice').length>=2);
  const golden=health.protection.golden??0;
  restored.roomCleared(health);
  assert.equal(health.protection.golden,golden+1);
});
