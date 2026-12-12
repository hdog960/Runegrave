import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { FINAL_GUARDIAN_GENERATION,FINAL_GUARDIANS } from '../dist/js/content/finalGuardians.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FINAL_CHAPTER_GUARDIANS,FINAL_REALM_GUARDIANS } from '../dist/js/run/guardianSources.js';
import { FINAL_GUARDIAN_INK } from '../dist/js/scene/finalGuardianArt.js';

const world={width:420,height:250,minX:16,maxX:404,minY:44,maxY:236,solids:[]};
const actor={x:108,y:125},dt=1/120;
const arenas=[[1],[2],[2,'frost-crossing'],[3],[3,'asgard'],[4,'asgard'],[4,'gjoll-below'],[3,'serpents-coil'],[4,'serpents-coil']];

test('the 15 new guardians have independent phase schedules, original masks, and reciprocal earned entrances',()=>{
  const encounters=new Set(),masks=new Set(),seen=new Set();
  for(const [id,boss] of Object.entries(FINAL_GUARDIANS)){
    assert.equal(BOSS_CATALOG[id],boss);
    const ink=FINAL_GUARDIAN_INK[id];
    assert.ok(ink.rows.every(row=>/^[.sctf]{13}$/.test(row)),id);
    masks.add(ink.rows.join('/'));
    encounters.add(JSON.stringify(boss.phases.map(phase=>[phase.maxHealth,phase.movement,
      phase.attacks.map(({aim,shots,followup})=>[aim,shots,followup])])));
  }
  assert.equal(encounters.size,15);
  assert.equal(masks.size,15);
  for(let index=0;index<90;index++){
    const seed=`last-guardians-${index}`;
    for(const [number,branch] of arenas){
      const floor=createFloorGraph(seed,number,undefined,FINAL_GUARDIAN_GENERATION,branch);
      const arena=Object.values(floor.rooms).find(room=>room.kind==='miniboss');
      if(!arena?.boss||!Object.hasOwn(FINAL_GUARDIANS,arena.boss))continue;
      assert.equal(arena.boss,FINAL_CHAPTER_GUARDIANS[floor.chapter]);
      const [host]=Object.values(arena.doors);
      assert.ok(Object.values(floor.rooms[host].doors).includes(arena.id));
      assert.notEqual(floor.rooms[floor.boss].boss,arena.boss);
      const earlier=createFloorGraph(seed,number,undefined,FINAL_GUARDIAN_GENERATION-1,branch);
      assert.ok(!Object.values(earlier.rooms).some(room=>room.boss===arena.boss));
      seen.add(arena.boss);
    }
    for(const [realm,boss] of Object.entries(FINAL_REALM_GUARDIANS)){
      const floor=createFloorGraph(seed,1,realm,FINAL_GUARDIAN_GENERATION);
      if(floor.rooms[floor.boss].boss!==boss)continue;
      const earlier=createFloorGraph(seed,1,realm,FINAL_GUARDIAN_GENERATION-1);
      assert.notEqual(earlier.rooms[earlier.boss].boss,boss);
      seen.add(boss);
    }
  }
  assert.deepEqual(seen,new Set(Object.keys(FINAL_GUARDIANS)));
});

test('Cedar Hinge aims a visible follow-up at the moved hero and can restore that warning',()=>{
  const health=new MortalHearts(12);
  const battle=new HostileEncounter(world,'warden',actor,undefined,'east','cedar-hinge');
  const [boss]=battle.enemies;
  Object.assign(boss,{x:229,y:127,phase:2,hp:30,cooldown:0});
  battle.step(dt,actor,health);
  assert.equal(boss.bossCast.id,'hinge-returns');
  assert.equal(boss.state,'warning');
  const first=Math.atan2(boss.dy,boss.dx);
  const shifted={x:112,y:218};
  for(let index=0;index<158&&!boss.bossBurst;index++)battle.step(dt,shifted,health);
  assert.equal(boss.bossBurst,true);
  assert.equal(boss.state,'warning');
  const second=Math.atan2(boss.dy,boss.dx);
  assert.ok(Math.abs(Math.sin(second-first))>.35);
  const restored=new HostileEncounter(world,'warden',actor,undefined,'east','cedar-hinge');
  restored.restore(battle.exportSave(),{x:world.width,y:world.height});
  assert.equal(restored.enemies[0].bossCast.id,'hinge-returns');
  assert.equal(Math.atan2(restored.enemies[0].dy,restored.enemies[0].dx),second);
  for(let index=0;index<100&&restored.snapshot.shots===0;index++)restored.step(dt,shifted,health);
  assert.equal(restored.snapshot.shots,4);
});
