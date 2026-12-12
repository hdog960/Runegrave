import assert from 'node:assert/strict';
import test from 'node:test';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { floorChartNodes } from '../dist/js/platform/floorChart.js';
import { artifactClue, artifactRequirement, hasArtifact } from '../dist/js/run/artifactQuest.js';
import { roomStations } from '../dist/js/run/economy.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { campaignEdges, campaignExitDoors } from '../dist/js/run/routeGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('the artifact puzzle requires the imprint and the destroyed wardstone before preparing the loom',()=>{
  assert.equal(artifactRequirement('root-imprint',undefined,false),undefined);
  assert.match(artifactRequirement('etched-spindle',undefined,true),/FIND THE ROOT IMPRINT/);
  assert.match(artifactRequirement('etched-spindle','root-imprint',false),/WARDSTONE/);
  assert.equal(artifactRequirement('etched-spindle','root-imprint',true),undefined);
  assert.match(artifactClue('etched-spindle'),/DEFEAT HEL/);
  assert.match(artifactRequirement('woven-thread','root-imprint',true),/NEEDS THE ETCHED SPINDLE/);
  assert.equal(artifactRequirement('woven-thread','etched-spindle',false),undefined);
  assert.ok(hasArtifact('woven-thread','etched-spindle'));
  assert.ok(!hasArtifact('root-imprint','etched-spindle'));
});

test('all three stations remain reachable alongside existing, reciprocal campaign exits',()=>{
  for(let index=0;index<300;index++){
    const seed=`artifact-reach-${index}`;
    for(const [number,step] of [[1,'root-imprint'],[2,'etched-spindle'],[3,'woven-thread']]){
      const floor=createFloorGraph(seed,number);
      const stations=Object.values(floor.rooms).filter(room=>room.artifact);
      assert.equal(stations.length,1);
      const [station]=stations;
      assert.equal(station.artifact,step);
      assert.ok(roomStations(station).includes(step));
      const host=floor.rooms[Object.values(station.doors)[0]];
      assert.ok(Object.values(host.doors).includes(station.id));
      assert.equal(host.kind,number===3?'boss':'combat');
      assert.equal(station.kind,number===3?'artifact-archive':'secret');
      if(number!==3)continue;
      const doors=campaignExitDoors(host.doors,campaignEdges(floor.chapter,FLOOR_GENERATION),true);
      assert.equal(doors.length,2);
      assert.equal(doors[0].edge,undefined);
      assert.equal(doors[1].edge.branch,'gjoll-below');
      const visited=new Set([host.id]), revealed=new Set();
      assert.ok(!floorChartNodes(floor,host.id,visited,revealed,true).some(node=>node.room.id===station.id));
      assert.ok(floorChartNodes(floor,host.id,visited,revealed,true,true).some(node=>node.room.id===station.id));
    }
    assert.equal(Object.values(createFloorGraph(seed,1,undefined,9).rooms).some(room=>room.artifact),false);
  }
});

test('snapshots restore the pieces, validate the wardstone and preserve the claimed prize exactly once',()=>{
  const seed='first-descent';
  function snapshot(floorNumber,progress,claimed,branch){
    const floor=createFloorGraph(seed,floorNumber,undefined,FLOOR_GENERATION,branch);
    const room=Object.values(floor.rooms).find(area=>area.artifact);
    const actor={x:180,y:109};
    const drop={...actor,id:`${room.id}:station:${room.artifact}`,kind:'station',amount:1,collected:claimed,
      station:{action:room.artifact,uses:Number(claimed)}};
    return {attempt:'archive-test',seed,room:room.id,floorNumber,branch,generation:FLOOR_GENERATION,outcome:'running',actor,
      world:{x:420,y:235},health:new MortalHearts(3).exportSave(),artifactProgress:progress,
      inventory:{silver:4,heartsRestored:0,relics:progress==='woven-thread'?['gjoll-weave']:[]},supplies:{keys:0,bombs:0},loadout:{},
      revealed:room.kind==='secret'?[room.id]:[],hoardUnlocked:false,cleared:[[room.id,[drop]]],currentDrops:[drop],
      propHp:Object.values(floor.rooms).filter(area=>area.kind==='combat'&&area.depth===4).map(room=>[room.id,0]),
      chamberSeconds:0,chamberContacts:0};
  }
  const imprint=snapshot(1,'root-imprint',true);
  assert.equal(parseRunSnapshot(imprint)?.artifactProgress,'root-imprint');
  assert.equal(parseRunSnapshot({...imprint,generation:9}),undefined);
  const spindle=snapshot(2,'etched-spindle',true);
  assert.equal(parseRunSnapshot(spindle)?.artifactProgress,'etched-spindle');
  assert.equal(parseRunSnapshot({...spindle,propHp:[]}),undefined);
  const before=snapshot(3,'etched-spindle',false);
  assert.equal(parseRunSnapshot(before)?.artifactProgress,'etched-spindle');
  assert.equal(parseRunSnapshot({...before,artifactProgress:'root-imprint'}),undefined);
  assert.equal(parseRunSnapshot(snapshot(3,'etched-spindle',false,'frost-crossing')),undefined);
  const complete=snapshot(3,'woven-thread',true);
  assert.deepEqual(parseRunSnapshot(complete)?.inventory.relics,['gjoll-weave']);
  assert.equal(parseRunSnapshot({...complete,inventory:before.inventory}),undefined);
  assert.equal(parseRunSnapshot({...complete,currentDrops:before.currentDrops}),undefined);
});
