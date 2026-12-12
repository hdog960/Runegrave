import assert from 'node:assert/strict';
import test from 'node:test';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { CAMPAIGN_ENDING_IDS, CAMPAIGN_ENDINGS } from '../dist/js/run/campaign.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { THREAD_BOSSES, THREAD_ENEMIES } from '../dist/js/content/threadGuardians.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { THREAD_OBJECT_IDS, THREAD_OBJECTS } from '../dist/js/run/firstThread.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { campaignEdges, campaignPath, missingRouteRequirements } from '../dist/js/run/routeGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('all three objects and the completed Crown are required to open the First Thread',()=>{
  const gate=campaignEdges('yggdrasil-crown',FLOOR_GENERATION,'crown').find(edge=>edge.branch==='first-thread');
  const progress={threadObjects:Object.fromEntries(THREAD_OBJECT_IDS.map(id=>[id,`find-${id}`])),
    endingVictories:{'crown-of-yggdrasil':'prior-crown'}};
  assert.equal(missingRouteRequirements(gate.requires,progress).length,0);
  for(const id of THREAD_OBJECT_IDS)assert.deepEqual(missingRouteRequirements(gate.requires,{
    ...progress,threadObjects:{...progress.threadObjects,[id]:undefined}
  }),[{kind:'thread',id}]);
  assert.equal(missingRouteRequirements(gate.requires,{threadObjects:progress.threadObjects}).length,1);
  assert.equal(campaignEdges('yggdrasil-crown',34,'crown').length,0);
  assert.deepEqual(campaignPath(FLOOR_GENERATION,'first-thread').slice(7).map(step=>step.chapter),
    ['unspun-forge','green-before-light','unwritten-loom']);
  assert.deepEqual(campaignPath(45,'first-thread').slice(7).map(step=>step.chapter),['unspun-forge','green-before-light']);
  assert.equal(campaignEndingFor({outcome:'complete',floorNumber:9,generation:FLOOR_GENERATION,
    branch:'first-thread',boss:'seed-without-shadow'}),undefined);
});

test('each object only appears in its canonical concealed room in new generations',()=>{
  const sites=[[3,undefined],[4,'serpents-coil'],[7,'crown']];
  for(const [number,branch] of sites){
    const seed='thread-object-sample',floor=createFloorGraph(seed,number,undefined,FLOOR_GENERATION,branch);
    const secret=Object.values(floor.rooms).find(room=>room.kind==='secret');
    const relic=secret.relic;
    assert.equal(THREAD_OBJECTS[relic.id].chapter,floor.chapter);
    assert.equal(createFloorGraph(seed,number,undefined,34,branch).rooms[secret.id].relic,undefined);
    const drop={id:`${secret.id}:relic`,kind:'relic',x:170,y:125,relic,amount:1,collected:true};
    const snapshot={attempt:'thread-object',seed,branch,floorNumber:number,generation:FLOOR_GENERATION,room:secret.id,
      outcome:'running',actor:{x:170,y:125},world:{x:420,y:235},health:new MortalHearts().exportSave(),
      inventory:{silver:0,heartsRestored:0,relics:[relic.id]},supplies:{keys:0,bombs:0},loadout:{},revealed:[secret.id],
      hoardUnlocked:false,cleared:[[secret.id,[drop]]],currentDrops:[drop],propHp:[],chamberSeconds:0,chamberContacts:0};
    assert.equal(parseRunSnapshot(snapshot)?.currentDrops[0].relic.id,relic.id);
    assert.equal(parseRunSnapshot({...snapshot,revealed:[]}),undefined);
    assert.equal(parseRunSnapshot({...snapshot,generation:34}),undefined);
  }
});

test('the new branch has playable mixed realms and all its authored opponents',()=>{
  const foes=new Set();
  for(let index=0;index<110;index++){
    for(const [offset,boss] of Object.keys(THREAD_BOSSES).entries()){
      const floor=createFloorGraph(`thread-evidence-${index}`,8+offset,undefined,FLOOR_GENERATION,'first-thread');
      assert.equal(floor.rooms[floor.boss].boss,boss);
      assert.deepEqual([floor.biome,floor.condition],[['svartalfheim','rime-mist'],['vanaheim','dawn-mending'],['asgard','eir-mercy']][offset]);
      for(const room of Object.values(floor.rooms))room.encounter?.waves.flat().forEach(enemy=>foes.add(enemy));
    }
  }
  assert.ok(Object.keys(THREAD_ENEMIES).every(enemy=>foes.has(enemy)));
});

test('the seventh ending is awarded only after the Loom, and older completed branches still restore',()=>{
  const seed='loom-ending';
  const health=new MortalHearts(6);
  const checkpoint=(generation,floorNumber,branch,difficulty)=>{
    const floor=createFloorGraph(seed,floorNumber,undefined,generation,branch,difficulty);
    const room=floor.rooms[floor.boss];
    return {attempt:seed,seed,generation,floorNumber,branch,difficulty,room:room.id,boss:room.boss,
      outcome:'complete',actor:{x:170,y:125},world:{x:420,y:235},health:health.exportSave(),
      inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
      hoardUnlocked:false,cleared:[[room.id,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
  };
  const ending=checkpoint(FLOOR_GENERATION,10,'first-thread');
  assert.ok(parseRunSnapshot(ending));
  assert.equal(campaignEndingFor(ending),'first-thread-unbound');
  assert.equal(CAMPAIGN_ENDING_IDS.length,7);
  const reward=RELIC_REGISTRY.require(CAMPAIGN_ENDINGS['first-thread-unbound'].reward);
  assert.deepEqual(reward.pools,['ending']);
  assert.equal(reward.eligibility.minGeneration,46);
  const floor=createFloorGraph(seed,10,undefined,FLOOR_GENERATION,'first-thread');
  assert.equal(Object.values(floor.rooms).find(room=>room.kind==='secret').relic.id,'loom-witness');
  const historical=checkpoint(45,9,'first-thread');
  assert.ok(parseRunSnapshot(historical));
  assert.equal(campaignEndingFor(historical),undefined);
  assert.equal(parseRunSnapshot({...historical,generation:46}),undefined);
  const hard=checkpoint(45,4,'asgard','fatebound');
  assert.equal(hard.boss,'storm-throne-echo');
  assert.ok(parseRunSnapshot(hard));
  assert.equal(campaignEndingFor(hard),'throne-of-asgard');
});

test('a real guardian in its fourth phase can be saved and restored',()=>{
  const seed='loom-phase';
  const floor=createFloorGraph(seed,10,undefined,FLOOR_GENERATION,'first-thread');
  const room=floor.rooms[floor.boss];
  const world=makeChamberWorld(room.geometry);
  const direction=Object.keys(room.doors)[0];
  const actor=placeFloorDoors(world,[direction])[0].arrival;
  const fight=new HostileEncounter(world,'warden',actor,undefined,direction,room.boss);
  const enemy=fight.enemies[0];
  assert.ok(fight.hitAt(enemy,2,enemy.hp-23,{x:1,y:0}));
  assert.equal(fight.snapshot.bossPhase,4);
  const save={attempt:seed,seed,branch:'first-thread',generation:FLOOR_GENERATION,floorNumber:10,
    room:room.id,boss:room.boss,outcome:'running',actor,world:{x:world.width,y:world.height},
    health:new MortalHearts(5).exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],
    propHp:[],chamberSeconds:0,chamberContacts:0,encounter:fight.exportSave()};
  const parsed=parseRunSnapshot(save);
  assert.equal(parsed.encounter.enemies[0].phase,4);
  const resumed=new HostileEncounter(world,'warden',actor,undefined,direction,room.boss);
  resumed.restore(parsed.encounter,parsed.world);
  assert.equal(resumed.snapshot.bossPhase,4);
  assert.equal(parseRunSnapshot({...save,encounter:{...save.encounter,
    enemies:[{...save.encounter.enemies[0],phase:5}]}}),undefined);
});
