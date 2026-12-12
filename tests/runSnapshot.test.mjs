import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { decodeRunBackup } from '../dist/js/platform/saveController.js';
import { RUN_SAVE_SCHEMA, runSlot } from '../dist/js/platform/runSaves.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';

const setup=()=>{
  const seed='save-audit';
  const floor=createFloorGraph(seed);
  const room=floor.rooms['1,0'];
  const hero={x:130,y:102};
  const world=makeRootvaultWorld(420,235);
  const health=new MortalHearts();
  health.grantProtection('spirit',2);
  const encounter=new HostileEncounter(world,'crypt',hero,encounterPlan(room.encounter));
  encounter.step(1/120,hero,health);
  const snapshot={attempt:'run-23-9',seed,room:room.id,outcome:'running',actor:hero,world:{x:420,y:235},
    health:health.exportSave(),inventory:{silver:13,heartsRestored:0,relics:['wyrd-fang']},supplies:{keys:1,bombs:2},
    loadout:{active:{slot:'active',id:'ward-knot',charge:1}},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    encounter:encounter.exportSave(),chamberSeconds:.2,chamberContacts:0};
  return {snapshot,encounter,world,hero,room};
};

test('versioned run backups preserve position, combat, health, relics, supplies, and active charge',()=>{
  const {snapshot,world,hero,room}=setup();
  const {run:restored,results}=decodeRunBackup(JSON.parse(JSON.stringify({schema:RUN_SAVE_SCHEMA,run:snapshot})));
  assert.deepEqual(results,[]);
  assert.deepEqual(restored.actor,hero);
  assert.deepEqual(restored.health,snapshot.health);
  assert.deepEqual(restored.inventory,snapshot.inventory);
  assert.deepEqual(restored.supplies,snapshot.supplies);
  assert.deepEqual(restored.loadout,snapshot.loadout);
  const resumed=new HostileEncounter(world,'crypt',hero,encounterPlan(room.encounter));
  resumed.restore(restored.encounter,restored.world);
  assert.deepEqual(resumed.exportSave(),{...snapshot.encounter,enemies:snapshot.encounter.enemies.map(enemy=>({...enemy,bossCast:undefined}))});
  assert.equal(decodeRunBackup({schema:1,run:snapshot}),undefined);
  assert.notEqual(runSlot('save-audit'),runSlot(undefined));
});

test('a run backup can carry a validated, distinct victory for the same hero and mode',()=>{
  const {snapshot:run}=setup();
  const seed='backup-earned-frost';
  const branch='frost-crossing';
  const floor=createFloorGraph(seed,3,undefined,5,branch);
  const guardian=floor.rooms[floor.boss];
  const victory={...run,attempt:'frost-clear',seed,branch,generation:5,floorNumber:3,room:guardian.id,boss:guardian.boss,
    outcome:'complete',encounter:undefined,cleared:[[guardian.id,[]]]};
  const backup={schema:RUN_SAVE_SCHEMA,run,victories:[victory]};
  const restored=decodeRunBackup(JSON.parse(JSON.stringify(backup)));
  assert.equal(restored.run.attempt,run.attempt);
  assert.equal(restored.results[0].attempt,victory.attempt);
  assert.equal(restored.results[0].branch,branch);
  assert.equal(decodeRunBackup({...backup,run:victory}),undefined);
  for(const victories of [
    null,{},[victory,victory],[run],[{...victory,character:'eira'}],[{...victory,room:floor.start}]
  ]){
    assert.equal(decodeRunBackup({...backup,victories}),undefined);
  }
});

test('a result backup preserves fallen and victorious descents in order',()=>{
  const {snapshot:run}=setup();
  const health=new MortalHearts();
  health.hurt(health.state.units,'audit-wound');
  const defeat={...run,attempt:'earlier-defeat',outcome:'dead',health:health.exportSave()};
  const floor=createFloorGraph(run.seed,3,undefined,5,'frost-crossing');
  const guardian=floor.rooms[floor.boss];
  const victory={...run,attempt:'later-victory',branch:'frost-crossing',generation:5,floorNumber:3,
    room:guardian.id,boss:guardian.boss,outcome:'complete',encounter:undefined,cleared:[[guardian.id,[]]]};
  const backup={schema:3,run,results:[defeat,victory]};
  const restored=decodeRunBackup(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(restored.results.map(result=>[result.attempt,result.outcome]),[
    ['earlier-defeat','dead'],['later-victory','complete'],
  ]);
  assert.equal(decodeRunBackup({schema:RUN_SAVE_SCHEMA,run,victories:[defeat]}),undefined);
  for(const results of [null,[run],[defeat,defeat],[{...defeat,character:'eira'}]]){
    assert.equal(decodeRunBackup({...backup,results}),undefined);
  }
  assert.equal(decodeRunBackup({...backup,run:defeat}),undefined);
});

test('backups from every shipped campaign generation retain their recorded layout',()=>{
  const {snapshot}=setup();
  for(const generation of [1,2,3,4,5]){
    const branch=generation===5?'frost-crossing':undefined;
    const floor=createFloorGraph(snapshot.seed,2,undefined,generation,branch);
    const guardian=floor.rooms[floor.boss];
    const run={...snapshot,generation,branch,floorNumber:2,room:guardian.id,boss:guardian.boss,
      encounter:undefined,cleared:[[guardian.id,[]]]};
    const backup=JSON.parse(JSON.stringify({schema:RUN_SAVE_SCHEMA,run}));
    const restored=decodeRunBackup(backup)?.run;
    assert.equal(restored?.generation,generation);
    assert.equal(restored.branch,branch);
    assert.equal(restored.room,guardian.id);
    assert.equal(restored.boss,guardian.boss);
  }
});

test('restore rejects malformed game state before touching the live world',()=>{
  const {snapshot}=setup();
  assert.equal(parseRunSnapshot({...snapshot,room:'missing'}),undefined);
  for(const generation of [0,2.5,'5',FLOOR_GENERATION+1]){
    assert.equal(parseRunSnapshot({...snapshot,generation}),undefined);
  }
  assert.equal(parseRunSnapshot({...snapshot,encounter:undefined}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,actor:{x:NaN,y:1}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,supplies:{keys:-1,bombs:2}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,loadout:{active:{slot:'active',id:'ward-knot',charge:5}}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,inventory:{...snapshot.inventory,relics:['wyrd-fang','wyrd-fang']}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[{id:'test',x:99,y:99,amount:2,kind:'bad',collected:false}]}),undefined);
});

test('stored loot resolves its relic effect from the canonical catalog',()=>{
  const {snapshot}=setup();
  const drop={id:'one',kind:'relic',x:210,y:108,amount:1,collected:false,relic:{id:'wyrd-fang',name:'overridden'}};
  const parsed=parseRunSnapshot({...snapshot,currentDrops:[drop]});
  assert.equal(parsed.currentDrops[0].relic,RELIC_REGISTRY.require('wyrd-fang'));
});

test('backup validates character ability state while accepting old saved runs',()=>{
  const {snapshot}=setup();
  assert.ok(parseRunSnapshot(snapshot));
  const tactics={focus:0,guardCooldown:1.4,counter:true};
  const brynja={...snapshot,character:'brynja',tactics,aim:{x:0,y:1}};
  assert.deepEqual(parseRunSnapshot(brynja).tactics,tactics);
  assert.equal(parseRunSnapshot({...brynja,character:'skadi'}),undefined);
  assert.equal(parseRunSnapshot({...brynja,aim:{x:5,y:1}}),undefined);
  assert.equal(parseRunSnapshot({...brynja,tactics:{...tactics,guardCooldown:50}}),undefined);
  assert.ok(parseRunSnapshot({...snapshot,character:'skadi',tactics:{focus:.42,guardCooldown:0,counter:false}}));
});

test('Ashen Vault progress round-trips the enemy identity, windup, and earned relics',()=>{
  const {snapshot}=setup();
  const floor=createFloorGraph(snapshot.seed,2);
  const room=floor.rooms['1,0'];
  const world=makeChamberWorld(room.geometry);
  const [door]=placeFloorDoors(world,['west']);
  const battle=new HostileEncounter(world,'crypt',door.arrival,encounterPlan(room.encounter));
  const enemy=battle.enemies[0];
  Object.assign(enemy,{state:'warning',windup:.45});
  const authored={...snapshot,generation:2,floorNumber:2,room:room.id,actor:door.arrival,world:{x:world.width,y:world.height},
    inventory:{...snapshot.inventory,relics:['wyrd-fang','smiths-wage']},encounter:battle.exportSave()};
  const {run:parsed}=decodeRunBackup(JSON.parse(JSON.stringify({schema:RUN_SAVE_SCHEMA,run:authored})));
  assert.equal(parsed.floorNumber,2);
  assert.deepEqual(parsed.inventory,authored.inventory);
  const restored=new HostileEncounter(world,'crypt',door.arrival,encounterPlan(room.encounter));
  restored.restore(parsed.encounter,parsed.world);
  assert.equal(restored.enemies[0].variant,enemy.variant);
  assert.equal(restored.enemies[0].windup,.45);
  parsed.encounter.enemies[0].variant='invalid-variant';
  assert.equal(parseRunSnapshot(parsed),undefined);
});

test('a pre-expansion root guardian save still resolves the original seeded floor',()=>{
  const {snapshot,world,hero}=setup();
  const seed=Array.from({length:100},(_,index)=>`guardian-migration-${index}`).find(value=>{
    const previous=createFloorGraph(value,1,undefined,1),expanded=createFloorGraph(value);
    return previous.rooms[previous.boss].boss!==expanded.rooms[expanded.boss].boss;
  });
  const floor=createFloorGraph(seed,1,undefined,1);
  const room=floor.rooms[floor.boss];
  const encounter=new HostileEncounter(world,'warden',hero,undefined,'north',room.boss);
  const original={...snapshot,seed,room:room.id,boss:room.boss,encounter:encounter.exportSave()};
  assert.equal(parseRunSnapshot(original).boss,room.boss);
  assert.equal(parseRunSnapshot({...original,generation:2}),undefined);
});

test('offline includes save support and the update waits for a safe checkpoint',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  const worker=read('../dist/sw.js');
  const pwa=read('../dist/js/platform/pwa.js');
  for(const path of ['platform/runSaves','platform/saveController','run/runSnapshot']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(worker.includes(`./js/${path}.js`));
  }
  assert.ok(pwa.indexOf('await prepareUpdate()')<pwa.indexOf("worker.postMessage({ type: 'ACTIVATE_UPDATE' })"));
});
