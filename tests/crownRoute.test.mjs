import assert from 'node:assert/strict';
import test from 'node:test';
import { CROWN_BOSSES, CROWN_ENEMIES } from '../dist/js/content/crownGuardians.js';
import { CAMPAIGN_ENDINGS, campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { crownMemory } from '../dist/js/run/crownChambers.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { campaignEdges, campaignPath, missingRouteRequirements } from '../dist/js/run/routeGraph.js';

test('the Crown extends Asgard only after both endings and returns through three reversed chapters',()=>{
  assert.equal(campaignPath(33,'crown').length,4);
  assert.equal(campaignPath(FLOOR_GENERATION,'asgard').length,4);
  const gate=campaignEdges('valaskjalf',FLOOR_GENERATION,'asgard').find(edge=>edge.branch==='crown');
  assert.deepEqual(gate.requires.map(requirement=>requirement.id),['throne-of-asgard','serpents-coil']);
  assert.equal(missingRouteRequirements(gate.requires,{endingVictories:{'throne-of-asgard':'asgard-win'}}).length,1);
  assert.equal(missingRouteRequirements(gate.requires,{endingVictories:{'throne-of-asgard':'asgard-win','serpents-coil':'coil-win'}}).length,0);
  assert.deepEqual(campaignPath(FLOOR_GENERATION,'crown').slice(4).map(step=>step.chapter),
    ['unwoven-halls','fading-vault','yggdrasil-crown']);
  const expected=Object.keys(CROWN_BOSSES);
  const foes=new Set();
  for(let index=0;index<120;index++){
    for(const [offset,boss] of expected.entries()){
      const floor=createFloorGraph(`crown-path-${index}`,offset+5,undefined,FLOOR_GENERATION,'crown');
      assert.equal(floor.rooms[floor.start].forward,'west');
      assert.equal(floor.rooms[floor.boss].boss,boss);
      let room=floor.rooms[floor.start];
      for(let depth=1;depth<=9;depth++){
        assert.ok(['west','north','south'].includes(room.forward));
        room=floor.rooms[room.doors[room.forward]];
        assert.equal(room.depth,depth);
        room.encounter?.waves.flat().forEach(foe=>foes.add(foe));
      }
    }
  }
  assert.ok(Object.keys(CROWN_ENEMIES).every(foe=>foes.has(foe)));
  assert.equal(campaignEndingFor({outcome:'complete',floorNumber:7,generation:FLOOR_GENERATION,branch:'crown',boss:'odin-unbound'}),
    'crown-of-yggdrasil');
  assert.equal(campaignEndingFor({outcome:'complete',floorNumber:4,generation:FLOOR_GENERATION,branch:'asgard',boss:'odins-echo'}),
    'throne-of-asgard');
  assert.equal(CAMPAIGN_ENDINGS['crown-of-yggdrasil'].reward,'rootkeepers-clasp');
});

test('the backwards route presents distinct recollections and a final divine showdown',()=>{
  assert.equal(crownMemory('ashen-vault','eira'),undefined);
  assert.match(crownMemory('fading-vault','eira'),/hearth/);
  assert.match(crownMemory('fading-vault','fractured-vargr'),/footprint/);
  assert.match(crownMemory('fading-vault','fractured-dagr'),/Dusk/);
  assert.notEqual(crownMemory('fading-vault','eira'),crownMemory('fading-vault','lokk'));
  assert.match(crownMemory('yggdrasil-crown','eira'),/Odin/);
  assert.equal(CROWN_BOSSES['odin-unbound'].phases.length,4);
});
