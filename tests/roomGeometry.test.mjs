import { LIBRARY_BIOMES } from '../dist/js/run/chamberLibrary.js';
import test from 'node:test';
import { DEEP_REALM_GEOMETRY } from '../dist/js/run/deepRealmChambers.js';
import assert from 'node:assert/strict';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { checkpointGeometry } from '../dist/js/run/checkpointChambers.js';
import { makeChamberWorld, placeChamberPads, ROOM_GEOMETRY_IDS, ROOM_VARIANTS, CHAMBER_PAD_RADIUS, fitRoomFrame } from '../dist/js/run/roomGeometry.js';
import { encounterBudget, encounterCost } from '../dist/js/run/encounterSelection.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { EXIT_DIRECTIONS } from '../dist/js/run/wayfinding.js';
import { isPositionFree, moveCircle } from '../dist/js/physics/world.js';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { encounterPlan, FIRST_SOUL_ROOMS } from '../dist/js/run/firstSoul.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { emberPadFlags, touchesActiveEmber } from '../dist/js/health/emberTrial.js';

const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

test('seeded encounter selection is budgeted, weighted by depth, and samples distinct authored chambers', () => {
  const used = new Set();
  let earlyCost = 0, lateCost = 0;
  for (let i=0; i<1_000; i++) {
    const graph = createFloorGraph(`chamber-layout-${i}`);
    const rooms = Object.values(graph.rooms).filter(room => room.kind==='combat');
    assert.equal(new Set(rooms.map(room=>room.geometry)).size,rooms.length);
    for (const room of rooms) {
      const cost = encounterCost(room.encounter);
      assert.ok(cost<=encounterBudget(room.depth),`${room.encounter.id} exceeds depth ${room.depth}`);
      assert.ok(room.depth>2 || !ROOM_VARIANTS[room.geometry].sockets.length);
      used.add(room.geometry);
      if (room.depth===1) earlyCost+=cost;
      if (room.depth===8) lateCost+=cost;
    }
  }
  assert.deepEqual(used,new Set([...ROOM_GEOMETRY_IDS,...checkpointGeometry('midgard'),...DEEP_REALM_GEOMETRY.midgard,...LIBRARY_BIOMES.midgard]));
  assert.ok(lateCost>earlyCost*1.35);
});

test('all authored geometry keeps reciprocal approaches connected and hazards outside mandatory paths', () => {
  for (const id of ROOM_GEOMETRY_IDS) {
    const world = makeChamberWorld(id);
    for (let mask=1; mask<1<<EXIT_DIRECTIONS.length; mask++) {
      const directions=EXIT_DIRECTIONS.filter((_,i)=>mask & (1<<i));
      const doors=placeFloorDoors(world,directions);
      const reserved=doors.flatMap(door=>[door.arrival,door.point]);
      const pads=placeChamberPads(id,world,reserved);
      assert.equal(pads.length,ROOM_VARIANTS[id].sockets.length);
      assert.ok(pads.every(point=>isPositionFree(world,point,CHAMBER_PAD_RADIUS+4)&&reserved.every(target=>distance(point,target)>46)));
      const hazardFreeWorld={...world,solids:[...world.solids,...pads.map((point,i)=>({...point,id:`avoid-ember-${i}`,kind:'circle',radius:CHAMBER_PAD_RADIUS}))]};
      for (const door of doors) {
        assert.ok(isPositionFree(world,door.arrival));
        for(const exit of doors){
          assert.ok(walkableRoute(hazardFreeWorld,door.arrival,exit.point).length>1,`${id} ${door.direction} to ${exit.direction}`);
        }
      }
    }
  }
});

test('authored scenery blocks movement and high-budget encounters spawn in every arena', () => {
  const encounters=[...FIRST_SOUL_ROOMS].sort((a,b)=>encounterCost(b)-encounterCost(a)).slice(0,5);
  for(const id of ROOM_GEOMETRY_IDS){
    const world=makeChamberWorld(id);
    const stone=world.solids.find(shape=>shape.id.startsWith('chamber-stone:'));
    assert.equal(stone.kind,'box');
    const middleX=stone.x+stone.width/2, middleY=stone.y+stone.height/2;
    const approaches=[
      [{x:stone.x-14,y:middleY},{x:300,y:0}],
      [{x:stone.x+stone.width+14,y:middleY},{x:-300,y:0}],
      [{x:middleX,y:stone.y-14},{x:0,y:300}],
      [{x:middleX,y:stone.y+stone.height+14},{x:0,y:-300}]
    ];
    const approach=approaches.find(([point])=>isPositionFree(world,point));
    assert.ok(approach,id);
    const [start,velocity]=approach;
    assert.ok(distance(moveCircle(world,start,velocity,.2),start)<=4.01,id);
    for(const door of placeFloorDoors(world,EXIT_DIRECTIONS)){
      for(const room of encounters){
        const trial=new HostileEncounter(world,'crypt',door.arrival,encounterPlan(room),door.direction);
        assert.ok(trial.snapshot.enemies.every(e=>isPositionFree(world,e,e.radius)),`${id} ${room.id}`);
      }
    }
  }
});

test('letterboxed framing keeps the whole arena on-screen and ember warning precedes collision', () => {
  for (const id of ROOM_GEOMETRY_IDS) {
    const {width,height}=makeChamberWorld(id);
    for(const [w,h] of [[378,304],[480,310],[1200,720],[256,150]]){
      const frame=fitRoomFrame(w,h,width,height);
      assert.ok(frame.x>=-1e-8&&frame.y>=-1e-8);
      assert.ok(frame.x+frame.scale*width<=w+1e-8&&frame.y+frame.scale*height<=h+1e-8);
      assert.ok(frame.scale>0);
    }
  }
  const pad={id:'chamber-ember:0',x:30,y:30,radius:12,phase:0};
  assert.deepEqual(emberPadFlags(.5,0),{active:false,warning:true});
  assert.ok(!touchesActiveEmber({...pad,...emberPadFlags(.5,0)},pad));
  assert.ok(touchesActiveEmber({...pad,...emberPadFlags(.9,0)},pad));
  assert.ok(!touchesActiveEmber({...pad,...emberPadFlags(.9,0)},{x:52,y:30}));
});


test('a pursuing draugr navigates around authored cover without crossing it', () => {
  const world=makeChamberWorld('oath-gallery');
  const hero={x:72,y:123};
  const encounter=new HostileEncounter(world,'crypt',hero,{id:'pursuit',waves:[['draugr']],strength:1});
  const enemy=encounter.snapshot.enemies[0];
  enemy.x=170;
  enemy.y=123;
  const health=new MortalHearts();
  for(let tick=0;tick<600&&distance(enemy,hero)>23;tick++){
    encounter.step(1/120,hero,health);
    assert.ok(isPositionFree(world,enemy,enemy.radius));
  }
  assert.ok(distance(enemy,hero)<23,`${enemy.x},${enemy.y}`);
});
