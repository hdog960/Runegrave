import assert from 'node:assert/strict';
import test from 'node:test';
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
    ['unspun-forge','green-before-light']);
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
      assert.deepEqual([floor.biome,floor.condition],offset===0?['svartalfheim','rime-mist']:['vanaheim','dawn-mending']);
      for(const room of Object.values(floor.rooms))room.encounter?.waves.flat().forEach(enemy=>foes.add(enemy));
    }
  }
  assert.ok(Object.keys(THREAD_ENEMIES).every(enemy=>foes.has(enemy)));
});
