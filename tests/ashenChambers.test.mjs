import { FINAL_ENEMIES } from '../dist/js/content/finalEnemies.js';
import { UNWRITTEN_ENEMIES } from '../dist/js/content/unwrittenGuardians.js';
import { THREAD_ENEMIES } from '../dist/js/content/threadGuardians.js';
import { CROWN_ENEMIES } from '../dist/js/content/crownGuardians.js';
import { ELITE_ENEMIES } from '../dist/js/content/eliteEnemies.js';
import { DEEP_REALM_ENEMIES } from '../dist/js/content/deepRealmEnemies.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARENA_ENEMY_IDS, ASGARD_ENEMY_IDS, DEPTH_ENEMIES, FOREST_ENEMY_IDS, HEL_ENEMY_IDS, NASTROND_ENEMY_IDS, NIFLHEIM_ENEMY_IDS, SVARTALFHEIM_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { CHECKPOINT_ENEMIES } from '../dist/js/content/checkpointEnemies.js';
import { SERPENT_ENEMIES } from '../dist/js/content/serpentEnemies.js';
import { CELESTIAL_ENEMIES } from '../dist/js/content/celestialEnemies.js';
import { HEL_EXPANSION_ENEMIES } from '../dist/js/content/helExpansionEnemies.js';
import { JOTUN_ENEMIES } from '../dist/js/content/jotunEnemies.js';
import { MUSPEL_ENEMIES } from '../dist/js/content/muspelEnemies.js';
import { HostileEncounter, ENEMY_KINDS, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { ASHEN_ROOMS } from '../dist/js/run/ashChambers.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';

const dt=1/120;
const world=makeChamberWorld('twin-plinths');
const hero={x:175,y:103};
const spawn=(...kinds)=>new HostileEncounter(world,'crypt',hero,{id:'deep-test',strength:1,waves:[kinds]});

test('all 300 authored geometry and enemy combinations spawn valid waves, clear, and reach a real exit',()=>{
  assert.equal(ASHEN_ROOMS.length,300);
  assert.equal(new Set(ASHEN_ROOMS.map(room=>room.id)).size,300);
  for(const room of ASHEN_ROOMS){
    const chamber=makeChamberWorld(room.geometry);
    const [east,west]=placeFloorDoors(chamber,['east','west']);
    assert.ok(walkableRoute(chamber,west.arrival,east.point).length>1,room.id);
    const battle=new HostileEncounter(chamber,'crypt',west.arrival,encounterPlan(room.encounter),'east');
    const health=new MortalHearts();
    for(const wave of room.encounter.waves){
      const alive=battle.enemies.filter(enemy=>enemy.alive);
      assert.deepEqual(alive.map(enemy=>enemy.variant),wave,room.id);
      for(const enemy of alive){
        assert.ok(isPositionFree(chamber,enemy,enemy.radius),room.id);
        battle.hitAt(enemy,3,100,{x:0,y:0});
      }
      battle.step(dt,west.arrival,health);
      if(wave.includes('shard-husk')){
        const children=battle.enemies.filter(enemy=>enemy.alive);
        assert.deepEqual(children.map(enemy=>enemy.variant),['husk-shard','husk-shard'],room.id);
        for(const enemy of children)battle.hitAt(enemy,3,100,{x:0,y:0});
        battle.step(dt,west.arrival,health);
      }
    }
    assert.equal(battle.snapshot.phase,'gate',room.id);
    assert.ok(battle.canLeave(battle.exit),room.id);
  }
});

test('seed sampling reaches all 300 Ashen Vault configurations and every authored enemy identity',()=>{
  const selected=new Set();
  const enemies=new Set();
  for(let seed=0;seed<5_000;seed++){
    const floor=createFloorGraph(`ash-layout-${seed}`,2,undefined,12);
    for(const room of Object.values(floor.rooms))if(room.kind==='combat'){
      selected.add(room.configuration);
      room.encounter.waves.flat().forEach(kind=>enemies.add(kind));
    }
  }
  assert.deepEqual(selected,new Set(ASHEN_ROOMS.map(room=>room.id)));
  const later=[...NIFLHEIM_ENEMY_IDS,...SVARTALFHEIM_ENEMY_IDS,...FOREST_ENEMY_IDS,...HEL_ENEMY_IDS,...ARENA_ENEMY_IDS,...ASGARD_ENEMY_IDS,...NASTROND_ENEMY_IDS,...Object.keys(CHECKPOINT_ENEMIES),...Object.keys(MUSPEL_ENEMIES),...Object.keys(JOTUN_ENEMIES),...Object.keys(HEL_EXPANSION_ENEMIES),...Object.keys(CELESTIAL_ENEMIES),...Object.keys(SERPENT_ENEMIES),...Object.keys(DEEP_REALM_ENEMIES),...Object.keys(ELITE_ENEMIES),...Object.keys(CROWN_ENEMIES),...Object.keys(THREAD_ENEMIES),...Object.keys(UNWRITTEN_ENEMIES),...Object.keys(FINAL_ENEMIES)];
  assert.deepEqual(new Set([...enemies,'husk-shard']),new Set(Object.keys(DEPTH_ENEMIES).filter(id=>!later.includes(id))));
  assert.equal(ENEMY_KINDS.length+enemies.size+1,30);
});

test('new enemy support, summoning, blinking, charging, and siphoning affect real combat state',()=>{
  const health=new MortalHearts(12);
  const support=spawn('grave-herald','spear-wight');
  const [herald,ally]=support.enemies;
  Object.assign(herald,{x:232,y:116,state:'warning',windup:0,dx:1,dy:0});
  Object.assign(ally,{x:265,y:117,hp:2});
  support.step(dt,hero,health);
  assert.equal(ally.hp,4);
  const summon=spawn('knot-weaver');
  const weaver=summon.enemies[0];
  Object.assign(weaver,{x:248,y:115,state:'warning',windup:0,dx:1,dy:0});
  summon.step(dt,hero,health);
  assert.equal(summon.enemies.length,2);
  assert.equal(summon.enemies[1].kind,'draugr');
  weaver.state='warning';weaver.windup=0;
  summon.step(dt,hero,health);
  assert.equal(summon.enemies.length,2);
  const blink=spawn('bone-stalker');
  const stalker=blink.enemies[0];
  const start={x:stalker.x,y:stalker.y};
  stalker.state='warning';stalker.windup=0;
  blink.step(dt,hero,health);
  assert.notDeepEqual({x:stalker.x,y:stalker.y},start);
  assert.equal(blink.snapshot.shots,0);
  const dash=spawn('ash-hound');
  const hound=dash.enemies[0];
  Object.assign(hound,{x:219,y:112,state:'warning',windup:0,dx:1,dy:0});
  dash.step(dt,hero,health);
  assert.equal(hound.state,'charge');
  assert.equal(dash.snapshot.shots,0);
  const drain=spawn('ash-siphon');
  const siphon=drain.enemies[0];
  Object.assign(siphon,{x:hero.x,y:hero.y+11,hp:2,state:'recover',windup:1});
  const fresh=new MortalHearts();
  drain.step(dt,hero,fresh);
  assert.equal(fresh.state.units,5);
  assert.equal(siphon.hp,4);
});

test('ashen encounters, enemies, and artwork ship in the offline build',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/deepEnemies','run/ashChambers','enemies/deepEnemyArt','enemies/enemyRanks','enemies/enemyTactics']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
