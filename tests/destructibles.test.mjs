import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFloorGraph, OPPOSITE_DOOR } from '../dist/js/run/floorGraph.js';
import { chamberSupplies } from '../dist/js/run/supplies.js';
import { bombChamberProp, hitChamberProp, placeChamberProp, worldWithProp } from '../dist/js/run/chamberProps.js';
import { ROOM_GEOMETRY_IDS, makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { EXIT_DIRECTIONS } from '../dist/js/run/wayfinding.js';
import { SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { isPositionFree, makeRootvaultWorld } from '../dist/js/physics/world.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';

test('secret rooms have one reproducible optional entrance reachable after bombs can be obtained', () => {
  for(let index=0;index<1_000;index++){
    const seed=`hidden-${index}`;
    const graph=createFloorGraph(seed);
    const rooms=Object.values(graph.rooms);
    const hidden=rooms.filter(room=>room.kind==='secret');
    assert.equal(hidden.length,1);
    const [direction,parentId]=Object.entries(hidden[0].doors)[0];
    const parent=graph.rooms[parentId];
    assert.equal(Object.keys(hidden[0].doors).length,1);
    assert.equal(parent.doors[OPPOSITE_DOOR[direction]],hidden[0].id);
    assert.ok(parent.depth>=2);
    assert.ok(chamberSupplies('combat',1).some(drop=>drop.kind==='bomb'));
    assert.equal(createFloorGraph(seed).rooms[hidden[0].id].kind,'secret');
    let current=graph.rooms[graph.start];
    while(current.forward)current=graph.rooms[current.doors[current.forward]];
    assert.equal(current.id,graph.boss);
    assert.equal(chamberSupplies('secret',parent.depth)[0].chest,'hidden');
  }
});

test('a live prop has genuine movement collision but never blocks the required doorway paths', () => {
  for(const id of ROOM_GEOMETRY_IDS){
    const base=makeChamberWorld(id);
    const doors=placeFloorDoors(base,EXIT_DIRECTIONS);
    const reserved=doors.flatMap(door=>[door.arrival,door.point]);
    for(const kind of ['crate','wardstone']){
      const prop=placeChamberProp(base,'destructible',kind,reserved);
      const world=worldWithProp(base,prop);
      assert.ok(!isPositionFree(world,prop.point));
      for(const door of doors)assert.ok(walkableRoute(world,doors[0].arrival,door.point).length>1);
      prop.hp=0;
      assert.ok(isPositionFree(world,prop.point));
    }
  }
});

test('real Soulbolts shatter ordinary props and reinforced stones require a bomb within range', () => {
  const base={...makeRootvaultWorld(420,235),solids:[]};
  const shooter={x:145,y:132};
  const crate={id:'crate',kind:'crate',point:{x:197,y:132},radius:10,hp:4,maxHp:4};
  const combat=new SoulboltCombat(base,shooter,false);
  combat.setSceneryHitHandler((p,radius,damage)=>hitChamberProp(crate,p,radius,damage));
  for(let ticks=0;ticks<120&&crate.hp>0;ticks++)combat.update(1/120,shooter,{x:1,y:0},true);
  assert.equal(crate.hp,0);
  assert.equal(combat.state.hits,2);
  const ward={...crate,id:'wardstone',kind:'wardstone',hp:6,maxHp:6};
  assert.deepEqual(hitChamberProp(ward,ward.point,3,8),{id:'wardstone',damage:0,broken:false});
  assert.equal(ward.hp,6);
  assert.equal(bombChamberProp(base,ward,{x:80,y:132}),false);
  assert.ok(bombChamberProp(base,ward,shooter));
  assert.equal(bombChamberProp(base,ward,shooter),false);
});

test('the hidden-chamber and destructible implementation ships in the offline cache', () => {
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['run/chamberProps','scene/destructibleArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
