import { threadObjectIn } from '../dist/js/run/firstThread.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGE_IDS } from '../dist/js/content/challenges.js';
import { PLAYABLE_SIDE_REALMS } from '../dist/js/content/realmCatalog.js';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { CAMPAIGN_ENDINGS, campaignEndingFor, campaignEndingIn, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import {
  CAMPAIGN_BRANCHES, CAMPAIGN_EDGES, campaignEdges, campaignExitDoors, campaignPath, missingRouteRequirements
} from '../dist/js/run/routeGraph.js';
import { EXIT_DIRECTIONS } from '../dist/js/run/wayfinding.js';

const generation=FLOOR_GENERATION;
// The current side descents and challenges are playable independently of the campaign.
const sideVictories={
  realmVictories:Object.fromEntries(Object.keys(PLAYABLE_SIDE_REALMS).map(id=>[id,id])),
  challengeVictories:Object.fromEntries(CHALLENGE_IDS.map(id=>[id,id]))
};

function reachableCampaigns(sideProgress={}){
  const progress={...sideProgress,routeVictories:{},endingVictories:{},threadObjects:{}};
  const completed=new Map();
  const routes=[undefined,...Object.keys(CAMPAIGN_BRANCHES).sort()];
  let previousCount;
  do{
    previousCount=completed.size;
    for(const route of routes){
      if(completed.has(route))continue;
      const path=campaignPath(generation,route);
      const last=path.at(-1);
      if(last.branch!==route)continue;
      const ending=campaignEndingIn(last.chapter,generation,route);
      if(!ending&&route!=='first-thread')continue;
      const open=path.slice(0,-1).every(({chapter,branch},index)=>{
        const next=path[index+1];
        const edge=campaignEdges(chapter,generation,branch).find(candidate=>
          candidate.to===next.chapter&&(candidate.branch??branch)===next.branch);
        return edge&&!missingRouteRequirements(edge.requires??[],progress).length;
      });
      if(!open)continue;
      completed.set(route,path);
      if(route)progress.routeVictories[route]=route;
      if(ending)progress.endingVictories[ending]=ending;
      for(const {chapter} of path){
        const object=threadObjectIn(chapter);
        if(object)progress.threadObjects[object]=object;
      }
    }
  }while(completed.size>previousCount);
  return {completed,progress};
}

test('every authored fork and ending is reachable from a new profile',()=>{
  const branches=Object.keys(CAMPAIGN_BRANCHES);
  const entries=Object.values(CAMPAIGN_EDGES).flat()
    .filter(edge=>edge.branch&&generation>=(edge.minGeneration??1)).map(edge=>edge.branch);
  assert.deepEqual(entries.sort(),branches.sort(),'Each route needs one entry gate in the current campaign');
  const {completed,progress}=reachableCampaigns(sideVictories);
  const traversed=new Set([...completed.values()].flat().map(step=>step.branch));
  traversed.delete(undefined);
  assert.deepEqual(traversed,new Set(branches),'Forks reachable on completed routes after available wins');
  const endingIds=Object.keys(CAMPAIGN_ENDINGS).filter(id=>'chapter' in CAMPAIGN_ENDINGS[id]&&generation>=CAMPAIGN_ENDINGS[id].minGeneration);
  assert.deepEqual(Object.keys(progress.endingVictories).sort(),endingIds.sort(),'Endings reachable after available wins');

  const layouts=new Set();
  for(let index=0;index<80;index++){
    for(const path of completed.values()){
      path.forEach(({chapter,branch},floorIndex)=>{
        const floor=createFloorGraph(`route-qualification-${index}`,floorIndex+1,undefined,generation,branch);
        assert.equal(floor.chapter,chapter);
        const guardian=floor.rooms[floor.boss];
        const edges=campaignEdges(chapter,generation,branch);
        const ending=campaignEndingIn(chapter,generation,branch);
        if(floorIndex===path.length-1){
          assert.equal(campaignEndingFor({outcome:'complete',floorNumber:floorIndex+1,generation,branch,boss:guardian.boss}),ending);
        }
        const exits=campaignExitDoors(guardian.doors,edges,Boolean(ending));
        const entries=EXIT_DIRECTIONS.filter(direction=>guardian.doors[direction]);
        const directions=EXIT_DIRECTIONS.filter(direction=>entries.includes(direction)||exits.some(door=>door.direction===direction));
        const layout=JSON.stringify([guardian.geometry,entries,directions]);
        if(layouts.has(layout))return;
        layouts.add(layout);
        const world=guardian.geometry?makeChamberWorld(guardian.geometry):makeRootvaultWorld(420,148);
        const placed=placeFloorDoors(world,directions);
        for(const entry of entries){
          const {arrival}=placed.find(door=>door.direction===entry);
          for(const exit of exits){
            const {point}=placed.find(door=>door.direction===exit.direction);
            assert.ok(walkableRoute(world,arrival,point).length>1,`${chapter} ${entry} to ${exit.direction}`);
          }
        }
      });
    }
  }
});

test('a route clear unlocks later gates, and circular prerequisites leave both routes unreachable',()=>{
  const original=CAMPAIGN_EDGES.rootvault;
  const frost=original.find(edge=>edge.branch==='frost-crossing');
  const branch='audit-route';
  const onward={to:'ashen-vault',branch,requires:[{kind:'route',id:'frost-crossing'}],minGeneration:generation};
  CAMPAIGN_BRANCHES[branch]={name:'Test Route'};
  try{
    CAMPAIGN_EDGES.rootvault=[...original,onward];
    const unlocked=reachableCampaigns(sideVictories).completed;
    assert.ok(unlocked.has('frost-crossing'));
    assert.ok(unlocked.has(branch));
    CAMPAIGN_EDGES.rootvault=CAMPAIGN_EDGES.rootvault.map(edge=>edge===frost?
      {...edge,requires:[{kind:'route',id:branch}]}:edge);
    const blocked=reachableCampaigns(sideVictories).completed;
    assert.equal(blocked.has('frost-crossing'),false);
    assert.equal(blocked.has(branch),false);
  }finally{
    CAMPAIGN_EDGES.rootvault=original;
    delete CAMPAIGN_BRANCHES[branch];
  }
});

test('an intermediate fork counts as reachable when a later choice reaches an ending',()=>{
  const parent='frost-crossing',branch='audit-follow-on';
  const original=CAMPAIGN_EDGES[parent];
  CAMPAIGN_BRANCHES[branch]={name:'Follow-on Route',parent};
  try{
    CAMPAIGN_EDGES[parent]=[{to:'halls-of-hel',branch,minGeneration:generation}];
    const {completed,progress}=reachableCampaigns(sideVictories);
    assert.equal(completed.has(parent),false);
    assert.deepEqual(completed.get(branch)?.map(step=>step.branch),[undefined,parent,branch]);
    assert.equal(progress.routeVictories[parent],undefined);
    assert.equal(progress.routeVictories[branch],branch);
  }finally{
    CAMPAIGN_EDGES[parent]=original;
    delete CAMPAIGN_BRANCHES[branch];
  }
});
