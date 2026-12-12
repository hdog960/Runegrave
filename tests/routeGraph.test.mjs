import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { campaignEndingIn, campaignFloorSeed } from '../dist/js/run/campaign.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { availableCampaignExitDoors, CAMPAIGN_CHAPTERS, CAMPAIGN_EDGES, campaignChapter, campaignEdges, campaignExitDoors, campaignPath, campaignRouteGates, missingRouteRequirements } from '../dist/js/run/routeGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const niflheim={realmVictories:{niflheim:'niflheim-clear'}};

test('Frost Crossing requires a Niflheim clear and both branch choices can reach Helheim',()=>{
  const destinations=(chapter,generation,progress={})=>availableCampaignExitDoors(campaignExitDoors({east:'entry'},campaignEdges(chapter,generation)),progress)
    .flatMap(({edge})=>edge?[edge.to]:[]);
  assert.deepEqual(destinations('rootvault',5),['ashen-vault']);
  assert.deepEqual(destinations('rootvault',5,{realmVictories:{alfheim:'alfheim-clear',vanaheim:'vanaheim-clear'}}),['ashen-vault']);
  assert.deepEqual(destinations('rootvault',4,niflheim),['ashen-vault']);
  assert.deepEqual(destinations('rootvault',5,niflheim),['ashen-vault','frost-crossing']);
  assert.deepEqual(destinations('ashen-vault',2),[]);
  assert.deepEqual(destinations('ashen-vault',5),['halls-of-hel']);
  assert.deepEqual(destinations('frost-crossing',5),['halls-of-hel']);
  assert.deepEqual(destinations('halls-of-hel',5,niflheim),[]);
  assert.equal(CAMPAIGN_CHAPTERS['frost-crossing'].biome,'niflheim');
  assert.deepEqual(campaignRouteGates(4,niflheim),[]);
  assert.deepEqual(campaignRouteGates(5,{}),[{from:'rootvault',to:'frost-crossing',missing:[{kind:'realm',id:'niflheim'}]}]);
  assert.deepEqual(campaignRouteGates(5,niflheim),[{from:'rootvault',to:'frost-crossing',missing:[]}]);
});

test('Ashen Vault and Helheim keep their seeded rooms when a detour shifts them to later floors',()=>{
  const onward=CAMPAIGN_EDGES['frost-crossing'];
  const seed='frost-detour';
  const ashen=createFloorGraph(seed,2,undefined,5);
  const helheim=createFloorGraph(seed,3,undefined,5);
  try{
    CAMPAIGN_EDGES['frost-crossing']=[{to:'ashen-vault',minGeneration:5}];
    assert.equal(campaignFloorSeed(seed,3,5,'frost-crossing'),campaignFloorSeed(seed,2,5));
    assert.equal(campaignFloorSeed(seed,4,5,'frost-crossing'),campaignFloorSeed(seed,3,5));
    assert.deepEqual(createFloorGraph(seed,3,undefined,5,'frost-crossing'),{...ashen,number:3});
    assert.deepEqual(createFloorGraph(seed,4,undefined,5,'frost-crossing'),{...helheim,number:4});
  }finally{
    CAMPAIGN_EDGES['frost-crossing']=onward;
  }
});

test('a Svartalfheim chapter has the same forge venue as a side descent',()=>{
  const chapter=CAMPAIGN_CHAPTERS['frost-crossing'];
  try{
    CAMPAIGN_CHAPTERS['frost-crossing']={...chapter,biome:'svartalfheim'};
    const campaign=createFloorGraph('forge-branch',2,undefined,5,'frost-crossing');
    const side=createFloorGraph('forge-branch',1,'svartalfheim');
    for(const floor of [campaign,side]){
      const [forge,...others]=Object.values(floor.rooms).filter(room=>room.kind==='forge');
      assert.equal(others.length,0);
      assert.equal(forge?.relicSource,'forge');
      assert.equal(forge?.offerPool,'forge');
    }
  }finally{
    CAMPAIGN_CHAPTERS['frost-crossing']=chapter;
  }
});

test('a gate can require a realm clear, a trial victory, and a story ending together',()=>{
  const requirements=[{kind:'realm',id:'niflheim'},{kind:'challenge',id:'ember-watch'},{kind:'ending',id:'hels-dominion'}];
  const otherTrial={...niflheim,challengeVictories:{'rime-hunt':'rime-clear'}};
  assert.deepEqual(missingRouteRequirements(requirements,{}),requirements);
  assert.deepEqual(missingRouteRequirements(requirements,otherTrial),requirements.slice(1));
  const trial={...niflheim,challengeVictories:{'ember-watch':'ember-clear'}};
  assert.deepEqual(missingRouteRequirements(requirements,trial),[requirements[2]]);
  const incomplete={...trial,endingVictories:{'hels-dominion':''}};
  assert.deepEqual(missingRouteRequirements(requirements,incomplete),[requirements[2]]);
  assert.deepEqual(missingRouteRequirements(requirements,{...trial,endingVictories:{'hels-dominion':'hel-clear'}}),[]);
});

test('a victory notice names a gate only when the saved clear fulfills a requirement',()=>{
  const attempt=niflheim.realmVictories.niflheim;
  const gate={from:'rootvault',to:'frost-crossing',missing:[]};
  assert.deepEqual(campaignRouteGates(5,{},attempt),[]);
  assert.deepEqual(campaignRouteGates(5,niflheim,'another-clear'),[]);
  assert.deepEqual(campaignRouteGates(4,niflheim,attempt),[]);
  assert.deepEqual(campaignRouteGates(5,niflheim,attempt),[gate]);
});

test('a route prerequisite uses the specific route victory record',()=>{
  const frost={kind:'route',id:'frost-crossing'};
  const onward={to:'ashen-vault',branch:'ash-watch',requires:[frost]};
  const doors=campaignExitDoors({east:'entry'},[onward]);
  const main={endingVictories:{'hels-dominion':'main-clear'}};
  assert.deepEqual(missingRouteRequirements([frost],main),[frost]);
  assert.deepEqual(availableCampaignExitDoors(doors,main),[]);
  assert.deepEqual(availableCampaignExitDoors(doors,{...main,routeVictories:{'ash-watch':'ash-clear'}}),[]);
  assert.deepEqual(availableCampaignExitDoors(doors,{...main,routeVictories:{'frost-crossing':''}}),[]);
  assert.deepEqual(availableCampaignExitDoors(doors,{...main,routeVictories:{'frost-crossing':'frost-clear'}}),doors);
});

test('several route gates keep their compass directions as prerequisites are met',()=>{
  const entry={east:'arrival'};
  const [stair,frost]=campaignEdges('rootvault',5);
  const other={to:'halls-of-hel',branch:'other-route',requires:[{kind:'challenge',id:'ember-watch'}]};
  const trial={challengeVictories:{'ember-watch':'ember-clear'}};
  const assigned=campaignExitDoors(entry,[stair,frost,other]);
  const doors=progress=>availableCampaignExitDoors(assigned,progress);
  const primary={direction:'north',edge:stair};
  const frostPass={direction:'west',edge:frost};
  const otherPass={direction:'south',edge:other};
  assert.deepEqual(doors({}),[primary]);
  assert.deepEqual(doors(niflheim),[primary,frostPass]);
  assert.deepEqual(doors(trial),[primary,otherPass]);
  assert.deepEqual(doors({...niflheim,...trial}),[primary,frostPass,otherPass]);
  assert.deepEqual(availableCampaignExitDoors(campaignExitDoors(entry,[frost,other]),{}),[]);
  assert.deepEqual(availableCampaignExitDoors(campaignExitDoors(entry,[]),{}),[{direction:'north'}]);
  assert.throws(()=>campaignExitDoors({east:'arrival',south:'annex'},[stair,frost,other]),/available doors/);
});

test('a named ending shares a guardian room with an optional route',()=>{
  const finale=campaignEndingIn('halls-of-hel',5,'frost-crossing');
  assert.equal(finale,'hels-dominion');
  assert.equal(campaignEndingIn('halls-of-hel',2),undefined);
  const entry={east:'arrival'};
  const onward={to:'ashen-vault',branch:'after-hel',requires:[{kind:'challenge',id:'ember-watch'}]};
  const doors=campaignExitDoors(entry,[onward],Boolean(finale));
  const exit={direction:'north'};
  assert.deepEqual(availableCampaignExitDoors(doors,{}),[exit]);
  assert.deepEqual(availableCampaignExitDoors(doors,{challengeVictories:{'ember-watch':'vow'}}),[exit,{direction:'west',edge:onward}]);
  assert.throws(()=>campaignExitDoors({south:'arrival',west:'annex',east:'shop'},[onward],Boolean(finale)),/available doors/);
});

test('saved route chapters and seed identities follow the edges available in each generation',()=>{
  const suffixes=Object.values(CAMPAIGN_CHAPTERS).map(chapter=>chapter.seedSuffix);
  assert.equal(new Set(suffixes).size,suffixes.length);
  const chapters=(generation,branch)=>campaignPath(generation,branch).map(step=>step.chapter);
  for(const generation of [1,2])assert.deepEqual(chapters(generation),['rootvault','ashen-vault']);
  for(const generation of [3,4,5])assert.deepEqual(chapters(generation),['rootvault','ashen-vault','halls-of-hel']);
  const branch='frost-crossing';
  assert.deepEqual(chapters(5,branch),['rootvault','frost-crossing','halls-of-hel']);
  assert.equal(campaignChapter(1,5,branch),undefined);
  assert.equal(campaignChapter(2,4,branch),undefined);
  assert.equal(campaignChapter(2,5,branch),'frost-crossing');
  assert.equal(campaignChapter(3,5,branch),'halls-of-hel');
  assert.equal(campaignFloorSeed('glacier',2,5,branch),'glacier::campaign-frost-crossing');
  assert.equal(campaignFloorSeed('glacier',3,5,branch),'glacier::campaign-floor:3');
});

test('a saved route can follow a second fork after its parent route',async ()=>{
  const fixture=await import('../dist/js/run/routeGraph.js?nested-route');
  const {CAMPAIGN_BRANCHES,CAMPAIGN_EDGES,campaignChapter,campaignEdges,campaignPath,campaignRouteGates}=fixture;
  const parent='frost-crossing';
  const branch='ember-road';
  CAMPAIGN_BRANCHES[branch]={name:'Ember Road',parent};
  const requirements=[{kind:'challenge',id:'ember-watch'}];
  CAMPAIGN_EDGES[parent]=[...CAMPAIGN_EDGES[parent],{to:'ashen-vault',branch,requires:requirements,minGeneration:5}];

  assert.deepEqual(campaignEdges(parent,5).map(edge=>edge.to),['halls-of-hel']);
  assert.deepEqual(campaignEdges(parent,5,parent).map(edge=>edge.to),['halls-of-hel','ashen-vault']);
  assert.deepEqual(campaignPath(5,branch),[
    {chapter:'rootvault',branch:undefined},
    {chapter:parent,branch:parent},
    {chapter:'ashen-vault',branch},
    {chapter:'halls-of-hel',branch}
  ]);
  assert.equal(campaignChapter(2,5,parent),parent);
  assert.equal(campaignChapter(2,5,branch),undefined);
  assert.equal(campaignChapter(3,5,branch),'ashen-vault');
  assert.equal(campaignChapter(3,4,branch),undefined);
  const gate={from:parent,to:'ashen-vault',parent,missing:requirements};
  assert.deepEqual(campaignRouteGates(5,{}).at(-1),gate);
  assert.deepEqual(campaignRouteGates(5,{challengeVictories:{'ember-watch':'trial-win'}}).at(-1),{...gate,missing:[]});
  assert.deepEqual(campaignRouteGates(5,{challengeVictories:{'ember-watch':'trial-win'}},'trial-win'),[{...gate,missing:[]}]);

  CAMPAIGN_BRANCHES[parent]={...CAMPAIGN_BRANCHES[parent],parent:branch};
  assert.throws(()=>campaignPath(5,branch),/parents contain a cycle/);
});

test('800 seeded runs keep both chapter doors reachable and preserve older main routes',()=>{
  const outcomes=new Set(),entries=new Set(),world=makeRootvaultWorld(420,148);
  const accessCache=new Set();
  for(let i=0;i<800;i++){
    const seed=`crossing-${i}`,root=createFloorGraph(seed,1,undefined,5),legacy=createFloorGraph(seed,1,undefined,4);
    const destination=createFloorGraph(seed,2,undefined,5,'frost-crossing');
    assert.deepEqual(root,legacy);
    assert.notDeepEqual(destination.rooms,createFloorGraph(seed,2).rooms);
    assert.equal(destination.biome,'niflheim');
    assert.equal(destination.realm,undefined);
    const rooms=Object.values(destination.rooms);
    const frostBoss=destination.rooms[destination.boss].boss;
    outcomes.add(frostBoss);
    assert.equal(rooms.filter(room=>room.kind==='combat').length,8);
    assert.equal(createFloorGraph(seed,3,undefined,5,'frost-crossing').chapter,'halls-of-hel');
    const room=root.rooms[root.boss],entry=Object.keys(room.doors)[0];
    entries.add(entry);
    const exits=campaignExitDoors(room.doors,campaignEdges('rootvault',5));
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
  assert.equal(parseRunSnapshot({...snapshot,floorNumber:'2'}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,floorNumber:4}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,branch:'unreachable'}),undefined);
  assert.throws(()=>createFloorGraph(seed,1,undefined,5,branch),/Invalid campaign branch/);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  assert.equal(read('../dist/js/run/routeGraph.js'),read('../js/run/routeGraph.js'));
  assert.ok(read('../dist/sw.js').includes('./js/run/routeGraph.js'));
});
