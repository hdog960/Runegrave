import test from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGE_IDS, HOARD_TRIAL, challengeDefinition } from '../dist/js/content/challenges.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { HOARD_GENERATION, HOARD_START_DELAY } from '../dist/js/run/hoardTrials.js';
import { eligibleRelics, relicOfferPrice } from '../dist/js/run/relicPools.js';
import { shopPrice } from '../dist/js/run/economy.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';

const {seed}=challengeDefinition(HOARD_TRIAL);
const floor=createFloorGraph(seed,1,HOARD_TRIAL);

test('Hoard Trials has a separate save, three escalating waves and trading breaks',()=>{
  assert.ok(!CHALLENGE_IDS.includes(HOARD_TRIAL));
  assert.notEqual(runSlot(seed,'wayfarer',HOARD_TRIAL),runSlot(seed));
  const rooms=Object.values(floor.rooms);
  const waves=rooms.filter(room=>room.kind==='combat');
  const markets=rooms.filter(room=>room.kind==='shop');
  assert.deepEqual(waves.map(wave=>wave.hoardWave),[1,2,3]);
  assert.deepEqual(waves.map(wave=>wave.hoardSilver),[13,18,23]);
  assert.equal(markets.length,3);
  const buy=eligibleRelics('hoard-trade',{floor:1,character:'wayfarer',owned:[],veteran:false,generation:HOARD_GENERATION});
  assert.equal(buy.length,3);
  assert.ok(buy.every(item=>shopPrice(relicOfferPrice('shop',item),markets[0].shopAdjustment,0)<=waves[0].hoardSilver));
  assert.equal(floor.rooms[floor.boss].boss,'fafnir');
  assert.equal(floor.rooms['4,-1'].rank,'ironclad');
  assert.ok(floor.rooms['4,0'].doors.east&&floor.rooms['4,0'].doors.north);
});

test('only an active Hoard battle can restore its bounded warmup timer',()=>{
  const room=floor.rooms['1,0'],world=makeChamberWorld(room.geometry);
  const actor=placeFloorDoors(world,['west','east'])[0].arrival;
  const encounter=new HostileEncounter(world,'crypt',actor,encounterPlan(room.encounter),'west');
  const run={attempt:'hoard-delay',seed,challenge:HOARD_TRIAL,generation:HOARD_GENERATION,
    room:room.id,outcome:'running',actor,world:{x:world.width,y:world.height},health:new MortalHearts().exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,
    cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,encounter:encounter.exportSave(),hoardDelay:HOARD_START_DELAY};
  assert.equal(parseRunSnapshot(run)?.hoardDelay,HOARD_START_DELAY);
  assert.equal(parseRunSnapshot({...run,hoardDelay:3}),undefined);
  assert.equal(parseRunSnapshot({...run,room:'2,0',encounter:undefined}),undefined);
  assert.equal(parseRunSnapshot({...run,generation:HOARD_GENERATION-1}),undefined);
});

import { FORSAKEN_HOARD } from '../dist/js/content/challenges.js';
import { addWyrdOffering, readableWyrdProgress } from '../dist/js/run/wyrdWell.js';

test('Forsaken Hoard raises the difficulty and has its own save, stage and guardian',()=>{
 const hard=createFloorGraph(FORSAKEN_HOARD,1,FORSAKEN_HOARD);
 assert.equal(hard.rooms[hard.boss].boss,'forsaken-fafnir');
 assert.equal(hard.rooms['1,0'].rank,'quickened');
 assert.ok(hard.rooms['1,0'].hoardSilver<floor.rooms['1,0'].hoardSilver);
 assert.notEqual(runSlot(seed,'eira',HOARD_TRIAL),runSlot(hard.seed,'eira',FORSAKEN_HOARD));
 assert.ok(hard.rooms['6,0'].wyrdWell);
 assert.equal(createFloorGraph(seed,1,HOARD_TRIAL,27).rooms['6,0'].wyrdWell,undefined);
});

test('Wyrd Well gifts count each attempt once and unlock the three tiers in order',()=>{
 let profile=addWyrdOffering(undefined,'first-visit');
 assert.equal(profile.total,5);
 assert.equal(addWyrdOffering(profile,'first-visit'),profile);
 const eligible=()=>eligibleRelics('specialty',{floor:3,character:'wayfarer',owned:[],veteran:false,generation:28,wyrdDonated:profile.total})
   .filter(item=>item.eligibility?.wyrdDonated).map(item=>item.id).sort();
 assert.deepEqual(eligible(),[]);
 let expected=['well-obol'];
 for(let i=2;i<=7;i++){
  profile=addWyrdOffering(profile,`visit-${i}`);
  if(i===4)expected=['well-obol','wyrd-ferrule'];
  if(i===6)expected=['deep-well-knot','well-obol','wyrd-ferrule'];
  assert.deepEqual(eligible(),expected);
 }
 assert.equal(profile.total,30);
 assert.equal(profile.attempts.length,6);
 assert.deepEqual(readableWyrdProgress({total:100,attempts:['first-visit','first-visit','second-visit']}),
   {total:10,attempts:['first-visit','second-visit']});
});
