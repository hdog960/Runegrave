import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_IDS } from '../dist/js/content/bossCatalog.js';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { CHARACTER_CATALOG } from '../dist/js/content/characters.js';
import { ARENA_ENEMY_IDS, DEPTH_ENEMIES } from '../dist/js/content/deepEnemies.js';
import { PLAYABLE_SIDE_REALMS } from '../dist/js/content/realmCatalog.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { TRANSFORMATION_IDS } from '../dist/js/content/transformations.js';
import { ENEMY_KINDS, HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { CHECKPOINT_ENEMIES } from '../dist/js/content/checkpointEnemies.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('world content counts include the Lower Ferry and arena foes appear in playable trials',()=>{
  assert.equal(RELIC_REGISTRY.items.length+RELIC_REGISTRY.activeItems.length,362);
  assert.equal(Object.keys(CHARACTER_CATALOG).length,17);
  assert.equal(Object.keys(DEPTH_ENEMIES).length+ENEMY_KINDS.length,128);
  assert.equal(BOSS_IDS.length,43);
  assert.equal(TRANSFORMATION_IDS.length,8);
  assert.equal(CHALLENGE_IDS.length,20);
  const arenas=CHALLENGE_IDS.map(challengeDefinition).filter(challenge=>challenge.theme);
  assert.equal(new Set(arenas.map(challenge=>challenge.theme)).size,6);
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

test('at least 1,800 actual encounter and layout combinations spawn, clear, and have reachable exits',()=>{
  const configurations=new Map();
  const foes=new Set();
  const locations=[[1],[2],[3],[2,undefined,'frost-crossing'],[3,undefined,'asgard'],[4,undefined,'asgard'],[4,undefined,'gjoll-below'],
    ...Object.keys(PLAYABLE_SIDE_REALMS).map(realm=>[1,realm])];
  for(let index=0;index<400;index++)for(const [number,realm,branch] of locations){
    const floor=createFloorGraph(`configuration-ledger-${index}`,number,realm,undefined,branch);
    for(const room of Object.values(floor.rooms)){
      if(room.kind!=='combat'&&room.kind!=='gauntlet')continue;
      room.encounter.waves.flat().forEach(enemy=>foes.add(enemy));
      const key=JSON.stringify([room.geometry,room.encounter.waves,room.encounter.strength]);
      if(!configurations.has(key))configurations.set(key,room);
    }
  }
  assert.ok(configurations.size>=1800,`${configurations.size} distinct playable rooms`);
  assert.ok(Object.keys(CHECKPOINT_ENEMIES).every(enemy=>foes.has(enemy)));
  for(const room of configurations.values()){
    const world=makeChamberWorld(room.geometry),doors=placeFloorDoors(world,Object.keys(room.doors));
    const [entrance]=doors;
    for(const door of doors)assert.ok(walkableRoute(world,entrance.arrival,door.point).length>1);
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
