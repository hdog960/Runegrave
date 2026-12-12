import assert from 'node:assert/strict';
import test from 'node:test';
import { FINAL_ENEMIES } from '../dist/js/content/finalEnemies.js';
import { DEPTH_ENEMIES,depthShotOffsets } from '../dist/js/content/deepEnemies.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { enemyCue } from '../dist/js/platform/enemyCues.js';
import { encounterCost,encounterBudget } from '../dist/js/run/encounterSelection.js';
import { FINAL_CHAMBERS } from '../dist/js/run/finalChambers.js';
import { FINAL_ENEMY_MASKS } from '../dist/js/scene/finalEnemyArt.js';

const testWorld={width:420,height:240,minX:15,maxX:405,minY:48,maxY:225,solids:[]};
const hero={x:96,y:132};
const inert={x:0,y:0};
const step=1/120;
const battleFor=variant=>new HostileEncounter(testWorld,'crypt',hero,{id:'bounded-attack',waves:[[variant]],strength:1});

test('the 30 enemies have distinct original masks, warning cues and eligible encounter budgets',()=>{
  const entries=Object.entries(FINAL_ENEMIES),frequency=new Set(),masks=new Set();
  assert.equal(entries.length,30);
  for(const [id,enemy] of entries){
    assert.equal(DEPTH_ENEMIES[id],enemy);
    assert.ok(enemy.bounty===undefined||Number.isInteger(enemy.bounty)&&enemy.bounty>0);
    const mask=FINAL_ENEMY_MASKS[id];
    assert.ok(mask.every(row=>/^[.stcf]{9}$/.test(row)),id);
    masks.add(mask.join('/'));
    frequency.add(enemyCue(id).frequency);
  }
  assert.equal(masks.size,30);
  assert.equal(frequency.size,30);
  assert.equal(enemyCue('draugr'),undefined);
  const foes=new Set();
  for(const rooms of Object.values(FINAL_CHAMBERS)){
    for(const room of rooms){
      assert.ok(encounterCost(room)<=encounterBudget(8),room.id);
      room.waves.flat().forEach(enemy=>foes.add(enemy));
    }
  }
  assert.deepEqual(foes,new Set(entries.map(([id])=>id)));
});

test('a ready counter enemy waits for a real blow, warns and saves before its three returning shots',()=>{
  const battle=battleFor('hinge-sentinel'),health=new MortalHearts(6);
  const [foe]=battle.enemies;
  for(let index=0;index<200;index++)battle.step(step,hero,health);
  assert.equal(foe.cooldown,0);
  assert.equal(foe.state,'idle');
  assert.equal(battle.snapshot.shots,0);
  assert.equal(battle.hitAt(foe,1,1,inert),foe.id);
  assert.equal(foe.state,'warning');
  assert.equal(battle.snapshot.shots,0);
  const restored=battleFor('hinge-sentinel');
  restored.restore(battle.exportSave(),{x:testWorld.width,y:testWorld.height});
  for(let index=0;index<100&&restored.snapshot.shots===0;index++)restored.step(step,hero,health);
  assert.equal(restored.snapshot.shots,3);
  assert.equal(restored.enemies[0].state,'recover');
});

test('a sweeping opponent telegraphs three angular lanes before recovering',()=>{
  const battle=battleFor('sawtooth-revenant'),health=new MortalHearts(6);
  const [foe]=battle.enemies;
  const headings=[];
  let shots=0;
  for(let index=0;index<600&&headings.length<3;index++){
    battle.step(step,hero,health);
    if(battle.snapshot.shots>shots){
      assert.equal(battle.snapshot.shots-shots,2);
      const last=battle.snapshot.projectiles.at(-1);
      headings.push(Math.atan2(last.dy,last.dx));
      shots=battle.snapshot.shots;
    }
  }
  const base=Math.atan2(foe.dy,foe.dx);
  assert.equal(headings.length,3);
  for(const [cast,heading] of headings.entries()){
    const angle=base+depthShotOffsets(FINAL_ENEMIES['sawtooth-revenant'],cast).at(-1);
    assert.ok(Math.abs(Math.sin(heading-angle))<.0001);
  }
  assert.equal(foe.state,'recover');
  assert.equal(foe.variantUses,0);
});
