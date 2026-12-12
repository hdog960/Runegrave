import { FINAL_REALM_GUARDIANS } from '../dist/js/run/guardianSources.js';
import { DEEP_REALM_GUARDIANS } from '../dist/js/content/deepRealmBosses.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NIFLHEIM_BOSSES } from '../dist/js/content/bossCatalog.js';
import { NIFLHEIM_ENEMY_IDS } from '../dist/js/content/deepEnemies.js';
import { FROST_DURATION, FROST_SPEED_FACTOR, frostPadFlags, frostSpeed, placeFrostPads } from '../dist/js/health/frost.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld, moveCircle, isPositionFree } from '../dist/js/physics/world.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { makeChamberWorld, ROOM_GEOMETRY_IDS } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';

test('Niflheim seeds use an independent eight-room roster with four guardians and frost conditions',()=>{
  const guardians=new Set(),enemies=new Set(),conditions=new Set();
  for(let i=0;i<550;i++){
    const seed=`frozen-route-${i}`;
    const floor=createFloorGraph(seed,1,'niflheim');
    assert.equal(floor.realm,'niflheim');
    const chambers=Object.values(floor.rooms).filter(room=>room.kind==='combat');
    assert.equal(chambers.length,8);
    for(const room of chambers)for(const enemy of room.encounter.waves.flat())enemies.add(enemy);
    conditions.add(floor.condition);
    guardians.add(floor.rooms[floor.boss].boss);
  }
  assert.deepEqual(guardians,new Set([...NIFLHEIM_BOSSES,DEEP_REALM_GUARDIANS.niflheim,FINAL_REALM_GUARDIANS.niflheim]));
  assert.ok(NIFLHEIM_ENEMY_IDS.every(id=>enemies.has(id)));
  assert.ok(conditions.has('black-ice')&&conditions.has('whiteout'));
  assert.throws(()=>createFloorGraph('frozen-route',2,'niflheim'),/Invalid realm floor/);
});

test('ice traps warn before freezing and are placed away from every real doorway',()=>{
  assert.deepEqual(frostPadFlags(.6,0),{active:false,warning:true});
  assert.deepEqual(frostPadFlags(1.25,0),{active:true,warning:false});
  assert.deepEqual(frostPadFlags(2.2,0),{active:false,warning:false});
  for(const id of ROOM_GEOMETRY_IDS){
    const world=makeChamberWorld(id);
    const doors=placeFloorDoors(world,['north','west','east','south']);
    const reserved=doors.flatMap(door=>[door.point,door.arrival]);
    const pads=placeFrostPads(world,reserved,true);
    assert.equal(pads.length,2,id);
    for(const pad of pads){
      assert.ok(isPositionFree(world,pad),id);
      assert.ok(reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>35),id);
    }
  }
  const world=makeRootvaultWorld(420,235),hero={x:150,y:130};
  const standard=moveCircle(world,hero,{x:104*frostSpeed(0),y:0},1/10);
  const slowed=moveCircle(world,hero,{x:104*frostSpeed(FROST_DURATION),y:0},1/10);
  assert.ok(Math.abs((slowed.x-hero.x)/(standard.x-hero.x)-FROST_SPEED_FACTOR)<1e-8);
});

test('Niflheim save slots isolate the realm and preserve its frost timer',()=>{
  const seed='save-niflheim',realm='niflheim';
  const floor=createFloorGraph(seed,1,realm);
  const snapshot={attempt:'frost-1',seed,realm,generation:2,room:floor.start,outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},
    health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],frost:.5,chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot).frost,.5);
  assert.notEqual(runSlot(seed,'wayfarer',undefined,realm),runSlot(seed));
  assert.equal(parseRunSnapshot({...snapshot,frost:10}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,realm:undefined}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,challenge:'ember-watch'}),undefined);
});

test('Niflheim architecture, encounter catalog, and frost mechanics ship offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['scene/niflheimArt','run/niflheimChambers','health/frost']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
