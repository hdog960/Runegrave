import { FINAL_REALM_GUARDIANS } from '../dist/js/run/guardianSources.js';
import { DEEP_REALM_GUARDIANS } from '../dist/js/content/deepRealmBosses.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSPEL_ENEMIES } from '../dist/js/content/muspelEnemies.js';
import { MUSPEL_BOSS_DEFINITIONS } from '../dist/js/content/muspelBosses.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { HEAT_AFTER_SCALD, MUSPEL_SCALD, lavaVentFlags, placeLavaVents, stepMuspelHeat } from '../dist/js/health/muspelHeat.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { MUSPEL_GEOMETRY_IDS, makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('lava warns before it burns and subcritical heat cools safely',()=>{
  assert.deepEqual(lavaVentFlags(0,0),{warning:false,active:false});
  assert.deepEqual(lavaVentFlags(.8,0),{warning:true,active:false});
  assert.deepEqual(lavaVentFlags(2,0),{warning:false,active:true});
  assert.deepEqual(lavaVentFlags(3,0),{warning:false,active:false});
  assert.deepEqual(lavaVentFlags(5.45,0),lavaVentFlags(2,0));
  const warm=stepMuspelHeat(0,.25,true);
  assert.ok(warm.heat>0&&warm.heat<1&&!warm.scalded);
  assert.deepEqual(stepMuspelHeat(warm.heat,2,false),{heat:0,scalded:false});
});

test('critical heat survives a damage grace period and scalds for one heart',()=>{
  const health=new MortalHearts();
  health.hurt(1,'ember-arrow');
  const critical=stepMuspelHeat(.7,.2,true);
  assert.deepEqual(critical,{heat:1,scalded:true});
  assert.deepEqual(stepMuspelHeat(critical.heat,.25,false),critical);
  for(let tick=0;tick<120;tick++)health.step(1/120);
  assert.equal(health.state.grace,0);
  assert.equal(health.hurt(MUSPEL_SCALD,'lava-vent:heat'),'hurt');
  assert.equal(health.state.units,3);
  assert.deepEqual(stepMuspelHeat(HEAT_AFTER_SCALD,0,false),{heat:.30,scalded:false});
});

test('all four volcano guardians and the original fire creatures populate reachable volcanic chambers',()=>{
  const bosses=new Set(), foes=new Set(), geometries=new Map();
  for(let index=0;index<80;index++){
    const floor=createFloorGraph(`muspel-ledger-${index}`,1,'muspelheim');
    assert.equal(floor.branch,undefined);
    const guardian=floor.rooms[floor.boss];
    bosses.add(guardian.boss);
    geometries.set(guardian.geometry,guardian);
    for(const room of Object.values(floor.rooms).filter(room=>room.kind==='combat')){
      room.encounter.waves.flat().forEach(foe=>foes.add(foe));
      geometries.set(room.geometry,room);
    }
  }
  assert.deepEqual([...bosses].sort(),[...Object.keys(MUSPEL_BOSS_DEFINITIONS),DEEP_REALM_GUARDIANS.muspelheim,FINAL_REALM_GUARDIANS.muspelheim].sort());
  assert.ok(Object.keys(MUSPEL_ENEMIES).every(foe=>foes.has(foe)));
  for(const id of [...MUSPEL_GEOMETRY_IDS,'crown-of-scales'])assert.ok(geometries.has(id),id);
  for(const room of geometries.values()){
    const world=makeChamberWorld(room.geometry);
    const doors=placeFloorDoors(world,Object.keys(room.doors));
    const reserved=doors.flatMap(door=>[door.arrival,door.point]);
    const pads=placeLavaVents(world,reserved,room.kind==='boss');
    assert.equal(pads.length,room.kind==='boss'?3:2,room.geometry);
    for(const pad of pads){
      assert.ok(reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>35));
      assert.ok(walkableRoute(world,doors[0].arrival,pad).length>1);
    }
  }
});

test('saved heat is finite, bounded and scoped to Muspelheim',()=>{
  const seed='lava-25';
  const checkpoint={attempt:'lava-checkpoint',seed,realm:'muspelheim',room:createFloorGraph(seed,1,'muspelheim').start,
    outcome:'running',actor:{x:180,y:125},world:{x:420,y:235},health:new MortalHearts().exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
    revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:2,chamberContacts:0,heat:.52};
  assert.equal(parseRunSnapshot(checkpoint)?.heat,.52);
  assert.equal(parseRunSnapshot({...checkpoint,heat:1})?.heat,1);
  for(const heat of [-.01,1.01,NaN])assert.equal(parseRunSnapshot({...checkpoint,heat}),undefined);
  assert.equal(parseRunSnapshot({...checkpoint,realm:'niflheim'}),undefined);
});
