import { FINAL_REALM_GUARDIANS } from '../dist/js/run/guardianSources.js';
import { DEEP_REALM_GUARDIANS } from '../dist/js/content/deepRealmBosses.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JOTUN_ENEMIES } from '../dist/js/content/jotunEnemies.js';
import { JOTUN_BOSSES } from '../dist/js/content/jotunBosses.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { placeRockfalls, rockfallFlags } from '../dist/js/health/jotunHazards.js';
import { JOTUN_GEOMETRY_IDS, makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { cairnOrder, JOTUN_LEVERS } from '../dist/js/run/jotunGate.js';

test('rockfalls warn before their brief strike and stay clear of entrances',()=>{
  assert.deepEqual(rockfallFlags(0,0),{warning:false,active:false});
  assert.deepEqual(rockfallFlags(1.1,0),{warning:true,active:false});
  assert.deepEqual(rockfallFlags(1.9,0),{warning:false,active:true});
  assert.deepEqual(rockfallFlags(2.4,0),{warning:false,active:false});
  for(const geometry of [...JOTUN_GEOMETRY_IDS,'giants-hall']){
    const world=makeChamberWorld(geometry);
    const doors=placeFloorDoors(world,['west','east']);
    const reserved=doors.flatMap(door=>[door.arrival,door.point]);
    const guard=geometry==='giants-hall';
    const hazards=placeRockfalls(world,reserved,guard);
    assert.equal(hazards.length,guard?3:2,geometry);
    for(const zone of hazards){
      assert.ok(reserved.every(point=>Math.hypot(point.x-zone.x,point.y-zone.y)>35));
      assert.ok(walkableRoute(world,doors[0].arrival,zone).length>1);
    }
  }
});

test('a connected optional Cairn Gate and giant guardians appear in every seeded descent',()=>{
  const foes=new Set(),guards=new Set(),firstLever=new Set();
  for(let index=0;index<120;index++){
    const seed=`jotun-ledger-${index}`;
    const floor=createFloorGraph(seed,1,'jotunheim');
    assert.equal(floor.condition,'rockfall');
    const rooms=Object.values(floor.rooms);
    guards.add(floor.rooms[floor.boss].boss);
    const gate=rooms.find(room=>room.kind==='cairn-gate');
    assert.equal(rooms.filter(room=>room.kind==='cairn-gate').length,1);
    assert.equal(Object.keys(gate.doors).length,1);
    assert.ok(Object.values(floor.rooms[Object.values(gate.doors)[0]].doors).includes(gate.id));
    assert.deepEqual(gate.cairnLevers,cairnOrder(seed));
    assert.deepEqual([...gate.cairnLevers].sort(),[...JOTUN_LEVERS].sort());
    firstLever.add(gate.cairnLevers[0]);
    rooms.filter(room=>room.kind==='combat').flatMap(room=>room.encounter.waves.flat()).forEach(foe=>foes.add(foe));
  }
  assert.deepEqual([...guards].sort(),[...Object.keys(JOTUN_BOSSES),DEEP_REALM_GUARDIANS.jotunheim,FINAL_REALM_GUARDIANS.jotunheim].sort());
  assert.equal(firstLever.size,3);
  assert.ok(Object.keys(JOTUN_ENEMIES).every(foe=>foes.has(foe)));
});

test('a Cairn Gate checkpoint only restores chains pulled in sequence',()=>{
  const seed='climb-15';
  const floor=createFloorGraph(seed,1,'jotunheim');
  const gate=Object.values(floor.rooms).find(room=>room.kind==='cairn-gate');
  const [first,second,third]=gate.cairnLevers;
  const station=(action,collected=false)=>({id:action,x:170,y:125,kind:'station',amount:1,collected,station:{action,uses:Number(collected)}});
  const snapshot={attempt:'cairn-checkpoint',seed,realm:'jotunheim',room:gate.id,outcome:'running',actor:{x:180,y:125},
    world:{x:510,y:315},health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],propHp:[],
    chamberSeconds:0,chamberContacts:0,currentDrops:[station(first,true),station(second),station(third)]};
  assert.equal(parseRunSnapshot(snapshot)?.currentDrops[0].station.uses,1);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[station(first),station(second,true),station(third)]}),undefined);
  const worker=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  for(const file of ['health/jotunHazards','scene/jotunheimArt','run/jotunGate','run/jotunChambers','content/jotunBosses','content/jotunEnemies','content/jotunRelics']){
    assert.ok(worker.includes(`./js/${file}.js`),file);
  }
});
