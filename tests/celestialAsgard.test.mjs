import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CELESTIAL_ENEMIES } from '../dist/js/content/celestialEnemies.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { CELESTIAL_SOURCES } from '../dist/js/run/celestialSanctuary.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('both Asgard chapters retain their main guardian and gain an independent sanctuary and court',()=>{
  const foes=new Set();
  for(let index=0;index<160;index++)for(const [depth,offering,ending] of [
    [3,'meridian-sanctuary','sky-stair-keeper'],[4,'vault-sanctuary','odins-echo']
  ]){
    const seed=`celestial-ledger-${index}`;
    const floor=createFloorGraph(seed,depth,undefined,15,'asgard');
    const legacy=createFloorGraph(seed,depth,undefined,14,'asgard');
    assert.equal(floor.rooms[floor.boss].boss,ending);
    assert.equal(legacy.rooms[legacy.boss].boss,ending);
    const rooms=Object.values(floor.rooms);
    const sanctuary=rooms.find(room=>room.kind==='celestial-sanctuary');
    const court=rooms.find(room=>room.kind==='celestial-guardian');
    assert.equal(sanctuary.celestial,offering);
    assert.equal(court.boss,CELESTIAL_SOURCES[offering].boss);
    assert.equal(court.relic.id,CELESTIAL_SOURCES[offering].prize);
    assert.deepEqual(Object.values(court.doors),[sanctuary.id]);
    assert.ok(Object.values(sanctuary.doors).includes(court.id));
    assert.ok(Object.values(legacy.rooms).every(room=>!room.celestial));
    rooms.filter(room=>room.kind==='combat').flatMap(room=>room.encounter.waves.flat()).forEach(foe=>foes.add(foe));
  }
  assert.ok(Object.keys(CELESTIAL_ENEMIES).every(foe=>foes.has(foe)));
});

test('a recorded sanctuary activation and its lens must agree in a saved run',()=>{
  const seed='celestial-ledger-0';
  const floor=createFloorGraph(seed,3,undefined,15,'asgard');
  const shrine=Object.values(floor.rooms).find(room=>room.celestial==='meridian-sanctuary'&&room.kind==='celestial-sanctuary');
  const activation={id:'aligned',kind:'station',x:180,y:125,amount:1,collected:true,station:{action:'meridian-sanctuary',uses:1}};
  const inventory={silver:0,heartsRestored:0,relics:['sun-lens']};
  const checkpoint={attempt:'meridian-checkpoint',seed,generation:15,floorNumber:3,branch:'asgard',room:shrine.id,
    outcome:'running',actor:{x:180,y:125},world:{x:500,y:225},health:new MortalHearts().exportSave(),
    inventory,supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[shrine.id,[activation]]],
    currentDrops:[activation],propHp:[],chamberSeconds:0,chamberContacts:0};
  assert.ok(parseRunSnapshot(checkpoint));
  assert.equal(parseRunSnapshot({...checkpoint,inventory:{...inventory,relics:[]}}),undefined);
  assert.equal(parseRunSnapshot({...checkpoint,currentDrops:[]}),undefined);
  const worker=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  assert.ok(worker.includes('./js/run/celestialSanctuary.js'));
});
