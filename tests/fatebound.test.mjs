import assert from 'node:assert/strict';
import test from 'node:test';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { decodeRunBackup } from '../dist/js/platform/saveController.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { mergeCodex } from '../dist/js/run/codex.js';
import { betterFateboundRecord, FATEBOUND } from '../dist/js/run/fatebound.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const seed='same-descent';
test('Fatebound ranks the same seeded chambers and replaces only its own guardians',()=>{
  const plain=createFloorGraph(seed,3);
  const hard=createFloorGraph(seed,3,undefined,FLOOR_GENERATION,undefined,FATEBOUND);
  assert.equal(plain.rooms[plain.boss].boss,'hel');
  assert.equal(hard.rooms[hard.boss].boss,'hel-unveiled');
  for(const room of Object.values(hard.rooms)){
    assert.deepEqual(room.doors,plain.rooms[room.id].doors);
    if(room.kind==='combat'&&room.depth>=3)assert.ok(room.rank);
  }
  assert.throws(()=>createFloorGraph(seed,1,undefined,35,undefined,FATEBOUND),/Fatebound/);
  assert.throws(()=>createFloorGraph(seed,1,'niflheim',undefined,undefined,FATEBOUND),/Fatebound/);
});

function snapshot(difficulty,number=1){
  const floor=createFloorGraph(seed,number,undefined,FLOOR_GENERATION,undefined,difficulty);
  const room=number===1?floor.start:floor.boss;
  return {attempt:`${difficulty??'standard'}-${number}`,seed,difficulty,room,generation:FLOOR_GENERATION,floorNumber:number,
    outcome:number===1?'running':'complete',boss:floor.rooms[room].boss,actor:{x:170,y:120},world:{x:420,y:235},
    health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:number===1?[]:[[room,[]]],currentDrops:[],
    propHp:[],chamberSeconds:0,chamberContacts:0};
}
test('standard and Fatebound saves can share a seed and cannot share backup recovery slots',()=>{
  const standard=snapshot(),hard=snapshot(FATEBOUND);
  assert.ok(parseRunSnapshot(standard));
  assert.ok(parseRunSnapshot(hard));
  assert.equal(parseRunSnapshot({...hard,generation:35}),undefined);
  assert.equal(decodeRunBackup({schema:3,run:standard,recovery:hard,results:[]}),undefined);
  assert.equal(decodeRunBackup({schema:3,run:hard,recovery:standard,results:[]}),undefined);
  assert.notEqual(runSlot(seed),runSlot(seed,'wayfarer',undefined,undefined,FATEBOUND));
});

test('hard-mode victories keep ordinary story marks and add their own combat record identity',()=>{
  const hard=snapshot(FATEBOUND,3);
  assert.equal(campaignEndingFor(hard),'hels-dominion');
  assert.equal(campaignEndingFor({...hard,difficulty:undefined}),undefined);
  const codex=mergeCodex(undefined,hard,1000);
  assert.deepEqual(codex.marks.wayfarer,['guardian:hel-unveiled','ending:hels-dominion','fatebound:hels-dominion']);
  assert.equal(codex.history[0].difficulty,FATEBOUND);
  const record={attempt:'record-one',seconds:91,wounds:3};
  assert.equal(betterFateboundRecord({...record,seconds:81},record),true);
  assert.equal(betterFateboundRecord({...record,wounds:2,seconds:120},record),true);
  assert.equal(betterFateboundRecord({...record,wounds:4,seconds:76},record),false);
});
