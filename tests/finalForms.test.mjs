import assert from 'node:assert/strict';
import test from 'node:test';
import { FINAL_FORM_GENERATION,TRANSFORMATION_IDS } from '../dist/js/content/transformations.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { BREWS,CONSUMABLES,CONSUMABLE_GENERATION,brewIdentity,consumableGeneration } from '../dist/js/run/consumables.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { chestConsumable } from '../dist/js/run/supplies.js';

const sets={
  hoardwright:['markets-double-eye','lost-mark-of-auction','hearts-in-the-till'],
  moonstep:['wound-around-a-star','owl-eyes-around-yew','ring-of-stirring-ashes'],
  furnaceheart:['clapper-of-red-rain','scorched-snowshoe','hanged-thorn-globe']
};

test('20 forms include three concurrent relic sets without introducing new effects to older saved generations',()=>{
  assert.equal(TRANSFORMATION_IDS.length,20);
  const health=new MortalHearts(),inventory=new FirstSoulInventory();
  inventory.setGeneration(FINAL_FORM_GENERATION);
  for(const [form,relics] of Object.entries(sets)){
    for(const id of relics.slice(0,2))inventory.acquire(id,health);
    assert.ok(!inventory.transformations().includes(form));
    inventory.acquire(relics[2],health);
    assert.ok(inventory.transformations().includes(form));
  }
  const restored=new FirstSoulInventory();
  restored.setGeneration(FINAL_FORM_GENERATION-1);
  restored.restore(inventory.state);
  assert.deepEqual(restored.transformations(),[]);
  assert.equal(restored.economy('discount'),4);
  restored.setGeneration(FINAL_FORM_GENERATION);
  assert.deepEqual(restored.transformations(),Object.keys(sets));
  assert.equal(restored.economy('discount'),6);
  restored.rewardEvent('chest-open',health);
  assert.equal(health.protection.golden,1);
  restored.rewardEvent('prop-break',health);
  assert.equal(health.protection.spirit,1);
  assert.ok(restored.infusions().some(infusion=>infusion.element==='fire'));
  for(const kind of ['burst','orbit','homing'])assert.ok(restored.projectileRules()[kind]>0);
});

test('the 20 consumables preserve older brew results and are all reachable through real slots and chests',()=>{
  assert.equal(Object.keys(CONSUMABLES).length,20);
  const added=Object.keys(CONSUMABLES).filter(id=>consumableGeneration(id)===CONSUMABLE_GENERATION);
  assert.equal(added.length,10);
  const offered=new Set();
  for(let index=0;index<220;index++){
    const seed=`consumable-library-${index}`;
    for(const kind of ['rune','apothecary','saga']){
      offered.add(chestConsumable(kind,seed,'room:chest',CONSUMABLE_GENERATION));
      assert.ok(!added.includes(chestConsumable(kind,seed,'room:chest',CONSUMABLE_GENERATION-1)));
    }
    assert.deepEqual(new Set(BREWS.slice(0,3).map(id=>brewIdentity(seed,id).effect)),new Set(['heart','supplies','poison']));
    assert.deepEqual(new Set(BREWS.slice(3).map(id=>brewIdentity(seed,id).effect)),new Set(['golden','rime','pay']));
  }
  assert.ok(added.every(id=>offered.has(id)));
  const snapshot={attempt:'brew-library',seed:'brew-library',room:'0,0',generation:CONSUMABLE_GENERATION,
    outcome:'running',actor:{x:180,y:120},world:{x:420,y:235},health:new MortalHearts().exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{consumable:{slot:'consumable',id:'bone-rune'}},
    revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,knownBrews:[...BREWS]};
  assert.deepEqual(parseRunSnapshot(snapshot).knownBrews,BREWS);
  assert.equal(parseRunSnapshot({...snapshot,generation:CONSUMABLE_GENERATION-1}),undefined);
});
