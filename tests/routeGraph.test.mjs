import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { CAMPAIGN_CHAPTERS, campaignChapter, campaignExitDoors, campaignExits } from '../dist/js/run/routeGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('Frost Crossing requires a Niflheim clear and both branch choices can reach Helheim',()=>{
  const destinations=(chapter,generation,unlocked)=>campaignExits(chapter,generation,unlocked).map(edge=>edge.to);
  assert.deepEqual(destinations('rootvault',5,[]),['ashen-vault']);
  assert.deepEqual(destinations('rootvault',4,['niflheim']),['ashen-vault']);
  assert.deepEqual(destinations('rootvault',5,['niflheim']),['ashen-vault','frost-crossing']);
  assert.deepEqual(destinations('ashen-vault',2,[]),[]);
  assert.deepEqual(destinations('ashen-vault',5,[]),['halls-of-hel']);
  assert.deepEqual(destinations('frost-crossing',5,['niflheim']),['halls-of-hel']);
  assert.deepEqual(destinations('halls-of-hel',5,['niflheim']),[]);
  assert.equal(campaignChapter(2),'ashen-vault');
  assert.equal(campaignChapter(2,'frost-crossing'),'frost-crossing');
  assert.equal(CAMPAIGN_CHAPTERS['frost-crossing'].biome,'niflheim');
});

test('800 seeded runs keep both chapter doors reachable and preserve older main routes',()=>{
  const outcomes=new Set(),entries=new Set(),world=makeRootvaultWorld(420,148);
  const accessCache=new Set();
  for(let i=0;i<800;i++){
    const seed=`crossing-${i}`,root=createFloorGraph(seed),legacy=createFloorGraph(seed,1,undefined,4);
    const destination=createFloorGraph(seed,2,undefined,5,'frost-crossing');
    assert.deepEqual(root,legacy);
    assert.notDeepEqual(destination.rooms,createFloorGraph(seed,2).rooms);
    assert.equal(destination.biome,'niflheim');
    const rooms=Object.values(destination.rooms);
    const frostBoss=destination.rooms[destination.boss].boss;
    outcomes.add(frostBoss);
    assert.equal(rooms.filter(room=>room.kind==='combat').length,8);
    assert.equal(createFloorGraph(seed,3,undefined,5,'frost-crossing').chapter,'halls-of-hel');
    const room=root.rooms[root.boss],entry=Object.keys(room.doors)[0];
    entries.add(entry);
    const exits=campaignExitDoors(room.doors,campaignExits('rootvault',5,['niflheim']));
    assert.deepEqual(exits.map(exit=>exit.edge.to),['ashen-vault','frost-crossing']);
    assert.equal(exits[0].direction,entry==='north'?'south':'north');
    assert.equal(exits[1].edge.branch,'frost-crossing');
    assert.ok(exits.every(exit=>!room.doors[exit.direction]));
    const directions=[entry,...exits.map(exit=>exit.direction)];
    const signature=directions.join(':');
    if(accessCache.has(signature))continue;
    accessCache.add(signature);
    const doors=placeFloorDoors(world,directions),arrival=doors.find(door=>door.direction===entry).arrival;
    for(const door of doors)assert.ok(walkableRoute(world,arrival,door.point).length>1);
  }
  assert.deepEqual(outcomes,new Set(['rime-thegn','mist-idol']));
  assert.equal(entries.size,3);
});

test('branch saves restore the correct guardian, reject invalid routes, and work offline',()=>{
  const seed='crossing-save',branch='frost-crossing',floor=createFloorGraph(seed,2,undefined,5,branch);
  const room=floor.rooms[floor.boss],world=makeRootvaultWorld(420,235),hero={x:180,y:110};
  const encounter=new HostileEncounter(world,'warden',hero,undefined,'north',room.boss);
  const snapshot={seed,attempt:'crossing-1',branch,room:room.id,world:{x:world.width,y:world.height},actor:hero,boss:room.boss,
    generation:5,floorNumber:2,outcome:'running',health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],encounter:encounter.exportSave(),
    chamberSeconds:0,chamberContacts:0,frost:.4};
  assert.equal(parseRunSnapshot(snapshot).branch,branch);
  assert.equal(parseRunSnapshot({...snapshot,branch:undefined}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,generation:4}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,branch:'unreachable'}),undefined);
  assert.throws(()=>createFloorGraph(seed,1,undefined,5,branch),/Invalid campaign branch/);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  assert.equal(read('../dist/js/run/routeGraph.js'),read('../js/run/routeGraph.js'));
  assert.ok(read('../dist/sw.js').includes('./js/run/routeGraph.js'));
});
