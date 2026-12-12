import test from 'node:test';
import assert from 'node:assert/strict';
import { campaignEndingFor, CAMPAIGN_ENDINGS } from '../dist/js/run/campaign.js';
import { availableCampaignExitDoors, campaignEdges, campaignExitDoors, campaignPath } from '../dist/js/run/routeGraph.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { placeSerpentPools, serpentFlow, serpentPoolFlags } from '../dist/js/run/serpentFlow.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';

test('World Serpent Maw needs both independently reachable prerequisites',()=>{
  const edges=campaignEdges('ashen-vault',16);
  const doors=campaignExitDoors({west:'arrival'},edges);
  const offersCoil=progress=>availableCampaignExitDoors(doors,progress).some(door=>door.edge?.branch==='serpents-coil');
  assert.equal(offersCoil({}),false);
  assert.equal(offersCoil({realmVictories:{jotunheim:'earned-jotunheim'}}),false);
  assert.equal(offersCoil({endingVictories:{'hels-dominion':'earned-hel'}}),false);
  assert.equal(offersCoil({endingVictories:{'hels-dominion':'earned-hel'},realmVictories:{jotunheim:'earned-jotunheim'}}),true);
  assert.equal(campaignEdges('ashen-vault',15).some(edge=>edge.branch==='serpents-coil'),false);
});

test('Serpent chapters resolve their individual guardians and the final ending for both test heroes',()=>{
  assert.deepEqual(campaignPath(16,'serpents-coil').map(step=>step.chapter),['rootvault','ashen-vault','serpent-gullet','serpent-heart']);
  for(const hero of ['wayfarer','eira']){
    const seed=`coil-${hero}`;
    const first=createFloorGraph(seed,3,undefined,16,'serpents-coil');
    const last=createFloorGraph(seed,4,undefined,16,'serpents-coil');
    assert.equal(first.rooms[first.boss].boss,'jaws-warden');
    assert.equal(last.rooms[last.boss].boss,'jormungandr');
    assert.equal(campaignEndingFor({character:hero,outcome:'complete',floorNumber:3,generation:16,
      boss:first.rooms[first.boss].boss,branch:'serpents-coil'}),undefined);
    assert.equal(campaignEndingFor({character:hero,outcome:'complete',floorNumber:4,generation:16,
      boss:last.rooms[last.boss].boss,branch:'serpents-coil'}),'serpents-coil');
  }
  assert.equal(CAMPAIGN_ENDINGS['serpents-coil'].reward,'broken-coil');
});

test('the warned current reverses and the venom pool circles remain reachable',()=>{
  assert.equal(serpentFlow(1.5,false).warn,true);
  assert.deepEqual(serpentFlow(2.7,false).current,{x:32,y:0});
  assert.deepEqual(serpentFlow(8.4,true).current,{x:-43,y:0});
  assert.equal(serpentFlow(5,true).current.x,0);
  assert.deepEqual(serpentPoolFlags(1.1,0),{active:false,warning:true});
  assert.deepEqual(serpentPoolFlags(2.1,0),{active:true,warning:false});
  for(const geometry of ['jaw-hinge','heart-lattice']){
    const world=makeChamberWorld(geometry);
    const doors=placeFloorDoors(world,['west','east']);
    const reserve=doors.flatMap(door=>[door.arrival,door.point]);
    const pools=placeSerpentPools(world,reserve,true);
    assert.equal(pools.length,3);
    for(const pool of pools){
      assert.ok(reserve.every(point=>Math.hypot(point.x-pool.x,point.y-pool.y)>35));
      assert.ok(walkableRoute(world,doors[0].arrival,pool).length>1);
    }
  }
});
