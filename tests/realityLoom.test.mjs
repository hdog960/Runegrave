import test from 'node:test';
import assert from 'node:assert/strict';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { isSimpleRelic } from '../dist/js/run/relicEffects.js';
import { applyRealityRewrite, recastRelic, rewriteableRooms } from '../dist/js/run/realityLoom.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const relevant={floor:1,character:'wayfarer',veteran:false,owned:[],generation:19};

test('reflection applies a second reversible modifier and preserves one real relic identity',()=>{
  const health=new MortalHearts(3),inventory=new FirstSoulInventory();
  assert.equal(inventory.acquire('wyrd-fang',health),true);
  const damage=inventory.profile().damage;
  assert.ok(isSimpleRelic(RELIC_REGISTRY.require('wyrd-fang')));
  assert.equal(inventory.reflect('wyrd-fang'),true);
  assert.ok(inventory.profile().damage>damage);
  assert.deepEqual(inventory.state.relics,['wyrd-fang']);
  assert.equal(inventory.state.reflection,'wyrd-fang');
  const restored=new FirstSoulInventory();
  restored.restore(inventory.state);
  assert.equal(restored.profile().damage,inventory.profile().damage);
  assert.equal(restored.reflect('wyrd-fang'),false);
  assert.equal(restored.recast('wyrd-fang','skald-drum'),false);
  assert.throws(()=>restored.restore({...inventory.state,reflection:'skald-drum'}));
});

test('a recast is deterministic, excludes equipped or irreversible relics, and varies the result with the roll',()=>{
  const source=RELIC_REGISTRY.require('wyrd-fang');
  const fixture={...relevant,owned:[source.id]};
  const candidates=new Set();
  for(let index=0;index<80;index++){
    const seed=`recast-${index}`;
    const first=recastRelic(source,fixture,rngStream(seed,'reality'));
    const again=recastRelic(source,fixture,rngStream(seed,'reality'));
    assert.equal(first.id,again.id);
    assert.equal(isSimpleRelic(first),true);
    assert.notEqual(first.id,source.id);
    candidates.add(first.id);
  }
  assert.ok(candidates.size>=2);
  assert.equal(recastRelic(RELIC_REGISTRY.require('shieldroot'),fixture,rngStream('root','reality')),undefined);
});

test('a rewrite affects only one unvisited battle and must be recorded in the saved loom',()=>{
  const seed='first-descent';
  const floor=createFloorGraph(seed,1,undefined,19);
  const old=createFloorGraph(seed,1,undefined,18);
  assert.equal(Object.values(old.rooms).some(room=>room.kind==='reality-loom'),false);
  const loom=Object.values(floor.rooms).find(room=>room.kind==='reality-loom');
  const [next]=rewriteableRooms(floor,loom,new Set([loom.id]));
  const prize=RELIC_REGISTRY.require('recast-scale');
  const rewrite={room:next.id,reward:prize.id};
  const result=applyRealityRewrite(floor,rewrite,prize);
  assert.ok(result);
  assert.notEqual(result.rooms[next.id].encounter.id,next.encounter.id);
  assert.equal(result.rooms[next.id].relic.id,prize.id);
  for(const id of Object.keys(floor.rooms).filter(id=>id!==next.id))assert.deepEqual(result.rooms[id],floor.rooms[id]);
  assert.notEqual(rewriteableRooms(floor,loom,new Set([next.id]))[0]?.id,next.id);
  const station={id:'loom:rewrite',x:155,y:125,kind:'station',amount:1,collected:true,station:{action:'rewrite-chamber',uses:1}};
  const checkpoint={attempt:'real-rewrite',seed,room:loom.id,floorNumber:1,generation:19,
    outcome:'running',actor:{x:155,y:125},world:{x:510,y:315},health:new MortalHearts().exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
    hoardUnlocked:false,cleared:[[loom.id,[station]]],currentDrops:[station],propHp:[],realityRewrite:rewrite,
    chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(checkpoint)?.realityRewrite.room,next.id);
  assert.equal(parseRunSnapshot({...checkpoint,currentDrops:[]}),undefined);
  assert.equal(parseRunSnapshot({...checkpoint,realityRewrite:{...rewrite,reward:'shieldroot'}}),undefined);
});
