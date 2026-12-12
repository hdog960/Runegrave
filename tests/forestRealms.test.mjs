import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALFHEIM_BOSSES, VANAHEIM_BOSSES } from '../dist/js/content/bossCatalog.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { SeededRng } from '../dist/js/core/rng.js';
import { forestHazardFlags, placeForestHazards, rootSlow, ROOT_SNARE_SECONDS } from '../dist/js/health/forestHazards.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { quoteStation, stationsFor } from '../dist/js/run/economy.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const forests=[
  {id:'alfheim',guardian:ALFHEIM_BOSSES[0],source:'light',relic:'glade-prism',foes:['sun-moth','prism-spirit','lantern-deer']},
  {id:'vanaheim',guardian:VANAHEIM_BOSSES[0],source:'growth',relic:'heartwood-acorn',foes:['spore-satyr','root-tangler','briar-boar']}
];

test('Alfheim and Vanaheim each use eight local encounters, a distinct guardian and an exclusive shrine',()=>{
  for(const {id,guardian,source,relic,foes} of forests){
    const observed=new Set(),localTemplates=new Set(),otherForest=forests.find(forest=>forest.id!==id);
    for(let i=0;i<120;i++){
      const floor=createFloorGraph(`${id}-${i}`,1,id,12),rooms=Object.values(floor.rooms);
      const battles=rooms.filter(room=>room.kind==='combat');
      assert.equal(battles.length,8);
      for(const battle of battles){
        localTemplates.add(battle.encounter.id);
        for(const enemy of battle.encounter.waves.flat())observed.add(enemy);
      }
      const shrines=rooms.filter(room=>room.kind==='shrine');
      assert.equal(shrines.length,1);
      assert.equal(shrines[0].relicSource,source);
      assert.equal(floor.rooms[floor.boss].boss,guardian);
    }
    assert.ok(foes.every(foe=>observed.has(foe)));
    assert.ok(otherForest.foes.every(foe=>!observed.has(foe)));
    assert.equal(localTemplates.size,10);
    const context={floor:1,character:'wayfarer',veteran:false,owned:[]};
    assert.deepEqual(eligibleRelics(source,{...context,generation:11}).map(item=>item.id),[relic]);
    assert.equal(eligibleRelics(source,{...context,generation:12}).length,6);
  }
});

test('sun blooms flash briefly and advancing roots snare without blocking door arrivals',()=>{
  assert.deepEqual(forestHazardFlags(.9,0,'alfheim'),{active:false,warning:true});
  assert.deepEqual(forestHazardFlags(1.48,0,'alfheim'),{active:true,warning:false});
  assert.deepEqual(forestHazardFlags(2.11,0,'alfheim'),{active:false,warning:false});
  assert.deepEqual(forestHazardFlags(2.11,0,'vanaheim'),{active:true,warning:false});
  assert.equal(rootSlow(ROOT_SNARE_SECONDS),.52);
  assert.equal(rootSlow(0),1);
  const world=makeChamberWorld('furnace-span');
  const reserved=placeFloorDoors(world,['north','east','west']).flatMap(door=>[door.arrival,door.point]);
  for(const {id} of forests){
    const pads=placeForestHazards(world,reserved,id);
    assert.equal(pads.length,2);
    for(const pad of pads){
      assert.ok(isPositionFree(world,pad));
      assert.ok(reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>35));
    }
  }
});

test('forest shrine quotes match the price and heart granted and reject depleted offers',()=>{
  const rng=new SeededRng('forest-shrines'),empty={silver:0,key:0,bomb:0,donated:0};
  assert.deepEqual(stationsFor('light'),['lightwell']);
  assert.deepEqual(stationsFor('growth'),['root-bargain']);
  const light=quoteStation({action:'lightwell',uses:0},empty,rng);
  assert.equal(light.price,0);
  assert.deepEqual(light.gift,{kind:'spirit',units:2});
  assert.equal(quoteStation({action:'lightwell',uses:1},empty,rng).ok,false);
  assert.equal(quoteStation({action:'root-bargain',uses:0},empty,rng).ok,false);
  const root=quoteStation({action:'root-bargain',uses:0},{...empty,bomb:1},rng);
  assert.equal(root.price,1);
  assert.deepEqual(root.gift,{kind:'bone',units:2});
  const health=new MortalHearts();
  while(health.canGrantProtection('bone',2))health.grantProtection('bone',2);
  assert.equal(health.canGrantProtection('bone',2),false);
});

test('the root snare timer is validated and the forest assets are available offline',()=>{
  const seed='forest-save',realm='vanaheim',floor=createFloorGraph(seed,1,realm);
  const snapshot={attempt:'root-1',seed,realm,generation:2,room:floor.start,outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},
    health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],rooted:.6,chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot).rooted,.6);
  assert.equal(parseRunSnapshot({...snapshot,rooted:2}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,realm:undefined}),undefined);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['scene/forestArt','run/forestChambers','health/forestHazards']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
