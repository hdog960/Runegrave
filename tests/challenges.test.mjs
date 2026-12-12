import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { EmberTrial } from '../dist/js/health/emberTrial.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { EINHERJAR_CHALLENGE } from '../dist/js/run/einherjar.js';

test('thirty-nine wave challenges spawn and clear three distinct waves into their guardian doors',()=>{
  const trials=CHALLENGE_IDS.filter(id=>id!==EINHERJAR_CHALLENGE);
  assert.equal(trials.length,39);
  const signatures=new Set();
  for(const id of trials){
    const {seed,boss,starterRelic,arenaRelic}=challengeDefinition(id);
    const floor=createFloorGraph(seed,1,id);
    assert.equal(floor.challenge,id);
    assert.equal(floor.rooms[floor.boss].boss,boss);
    assert.throws(()=>createFloorGraph(seed,2,id),/Invalid challenge floor/);
    assert.throws(()=>createFloorGraph('different',1,id),/Invalid challenge floor/);
    const arena=floor.rooms[floor.rooms[floor.start].doors.east];
    assert.equal(arena.relic.id,arenaRelic);
    assert.ok(RELIC_REGISTRY.get(starterRelic));
    const world=makeChamberWorld(arena.geometry);
    const [west,east]=placeFloorDoors(world,['west','east']);
    const fight=new HostileEncounter(world,'crypt',west.arrival,encounterPlan(arena.encounter,arena.rank));
    const health=new MortalHearts(12);
    for(let i=0;i<30&&fight.snapshot.phase==='locked';i++){
      for(const enemy of fight.enemies.filter(enemy=>enemy.alive)){
        assert.ok(fight.hitAt(enemy,3,100,{x:0,y:0}),`${id}: ${enemy.id}`);
      }
      fight.step(1/120,west.arrival,health);
    }
    assert.equal(fight.snapshot.wave,3,id);
    assert.equal(fight.snapshot.phase,'gate',id);
    assert.ok(walkableRoute(world,west.arrival,east.point).length>1);
    signatures.add(JSON.stringify(arena.encounter.waves));
  }
  assert.equal(signatures.size,39);
});

test('each reward is eligible only after its own challenge completion',()=>{
  const context={floor:2,character:'wayfarer',veteran:true,owned:[]};
  const base=eligibleRelics('specialty',context);
  assert.ok(base.every(item=>!item.eligibility?.challenge&&!item.eligibility?.lateTrial));
  for(const id of CHALLENGE_IDS){
    const character=challengeDefinition(id).hero??'wayfarer';
    const open=eligibleRelics('specialty',{...context,challenges:[id],character,generation:FLOOR_GENERATION});
    const unlocks=open.filter(item=>item.eligibility?.challenge||item.eligibility?.lateTrial);
    assert.equal(unlocks.length,1);
    assert.equal(unlocks[0].name,challengeDefinition(id).reward);
  }
  assert.equal(new Set(CHALLENGE_IDS.map(id=>runSlot(challengeDefinition(id).seed,challengeDefinition(id).hero??'wayfarer',id))).size,40);
  assert.notEqual(runSlot('trial-ember-watch'),runSlot('trial-ember-watch','wayfarer','ember-watch'));
});

test('progress identifies the arena preset and preserves the correct scoped backup',()=>{
  const challenge='last-vow',seed=challengeDefinition(challenge).seed;
  const floor=createFloorGraph(seed,1,challenge);
  const actor={x:188,y:123};
  const world=makeRootvaultWorld(420,235),trial=new EmberTrial(world,actor,[],false);
  const health=new MortalHearts();
  health.hurt(2,'exam');
  trial.step(1/120,trial.shrine,health);
  assert.equal(health.state.units,4);
  assert.equal(trial.shrine.ready,false);
  const snapshot={attempt:'arena-1',seed,challenge,challengeUnlocks:['rime-hunt'],room:floor.start,
    outcome:'running',actor,world:{x:420,y:235},health:health.exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:2},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    trial:trial.exportState(),chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot).challenge,challenge);
  assert.equal(parseRunSnapshot({...snapshot,challenge:'rime-hunt'}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,challengeUnlocks:['anything']}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,floorNumber:2}),undefined);
});

test('the challenge definitions, floors, and rewards are available offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/challenges','content/challengeRelics','run/challengeFloor','run/einherjar']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
