import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { challengeDefinition } from '../dist/js/content/challenges.js';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { EINHERJAR_ARENAS, EINHERJAR_CHALLENGE, EINHERJAR_PAR, einherjarTime } from '../dist/js/run/einherjar.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const seed=challengeDefinition(EINHERJAR_CHALLENGE).seed;
const floor=createFloorGraph(seed,1,EINHERJAR_CHALLENGE);

test('the Einherjar circuit has three ascending fights, legal entrances and two distinct spoils',()=>{
  assert.equal(challengeDefinition(EINHERJAR_CHALLENGE).shrineLocked,true);
  assert.equal(einherjarTime(EINHERJAR_PAR),'0:45');
  let previousHp=0;
  for(const [index,arena] of EINHERJAR_ARENAS.entries()){
    const room=floor.rooms[`${index+1},0`];
    assert.equal(floor.rooms[`${index},0`].doors.east,room.id);
    assert.equal(room.boss,arena.boss);
    assert.equal(room.relic?.id,arena.relic);
    assert.ok(BOSS_CATALOG[room.boss].hp>previousHp);
    const world=makeChamberWorld(room.geometry);
    const [west,exit]=placeFloorDoors(world,['west',room.kind==='boss'?'north':'east']);
    const fight=new HostileEncounter(world,'warden',west.arrival,undefined,exit.direction,room.boss);
    const [boss]=fight.enemies;
    assert.equal(fight.snapshot.phase,'locked');
    assert.ok(walkableRoute(world,west.arrival,exit.point).length>1);
    previousHp=boss.hp;
    fight.hitAt(boss,3,100,{x:1,y:0});
    assert.equal(fight.snapshot.phase,'gate');
  }
});

test('the Einherjar clock and the sequence of defeated guardians are required in a saved victory',()=>{
  const snapshot={attempt:'gauntlet-test',seed,challenge:EINHERJAR_CHALLENGE,room:floor.boss,
    boss:floor.rooms[floor.boss].boss,outcome:'complete',actor:{x:180,y:109},world:{x:420,y:235},
    health:new MortalHearts(5).exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:2},loadout:{},
    einherjarTicks:3456,revealed:[],hoardUnlocked:false,cleared:[['1,0',[]],['2,0',[]],['3,0',[]]],currentDrops:[],propHp:[],
    chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot)?.einherjarTicks,3456);
  for(const einherjarTicks of [undefined,NaN,-2,0,1.5])assert.equal(parseRunSnapshot({...snapshot,einherjarTicks}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,cleared:snapshot.cleared.slice(1)}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,challenge:undefined}),undefined);
});
