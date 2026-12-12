import assert from 'node:assert/strict';
import test from 'node:test';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { UNWRITTEN_RELICS } from '../dist/js/content/unwrittenRelics.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createChallengeFloor } from '../dist/js/run/challengeFloor.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';

const eligibility={floor:3,character:'wayfarer',owned:[],veteran:true,generation:37};
test('all 88 new relics reach their authored source without entering old saved generations',()=>{
  assert.equal(UNWRITTEN_RELICS.length,88);
  for(const item of UNWRITTEN_RELICS){
    const source=item.pools[0],challenge=item.eligibility.challenge;
    assert.ok(RELIC_REGISTRY.get(item.id));
    assert.ok(eligibleRelics(source,{...eligibility,challenges:challenge?[challenge]:[]}).some(relic=>relic.id===item.id));
    assert.ok(!eligibleRelics(source,{...eligibility,generation:36,challenges:challenge?[challenge]:[]}).some(relic=>relic.id===item.id));
    if(challenge)assert.ok(!eligibleRelics(source,eligibility).some(relic=>relic.id===item.id));
  }
  const trials=['twin-censers','thunder-road','silt-and-snow','ash-provision','banked-sun','crown-round','first-winter'];
  for(const id of trials){
    assert.ok(CHALLENGE_IDS.includes(id));
    const trial=challengeDefinition(id),floor=createChallengeFloor(id);
    assert.equal(floor.rooms['1,0'].encounter.waves.length,3);
    assert.equal(floor.rooms[floor.boss].boss,trial.boss);
    assert.equal(UNWRITTEN_RELICS.filter(relic=>relic.eligibility.challenge===id)[0]?.name,trial.reward);
    assert.ok(RELIC_REGISTRY.get(trial.starterRelic)&&RELIC_REGISTRY.get(trial.arenaRelic));
  }
});

test('the three Unwritten forms require three distinct set items and restore their bonuses',()=>{
  const choices={
    thorncrown:['briar-thimble','hedgerow-flint','nettle-cup'],
    ironchorus:['bell-iron','ringing-yoke','iron-songbook'],
    dawnward:['dawnwicks-seal','morning-net','milk-glass-pin']
  };
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  for(const [form,ids] of Object.entries(choices)){
    for(const id of ids.slice(0,2))inventory.acquire(id,health);
    assert.ok(!inventory.transformations().includes(form));
    inventory.acquire(ids[2],health);
    assert.ok(inventory.transformations().includes(form));
  }
  const restored=new FirstSoulInventory();
  restored.restore(inventory.state);
  assert.deepEqual(restored.transformations(),Object.keys(choices));
  const expected=restored.state.relics.flatMap(id=>RELIC_REGISTRY.require(id).projectiles??[]);
  for(const kind of ['pierce','bounce']){
    assert.equal(restored.projectileRules()[kind],expected.filter(rule=>rule.kind===kind).reduce((sum,rule)=>sum+rule.amount,1));
  }
  assert.ok(restored.infusions().some(infusion=>infusion.element==='charm'));
  restored.roomCleared(health);
  assert.equal(health.protection.spirit,1);
});
