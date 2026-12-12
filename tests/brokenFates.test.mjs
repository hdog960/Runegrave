import test from 'node:test';
import assert from 'node:assert/strict';
import { BROKEN_FATES_RELICS } from '../dist/js/content/brokenFatesRelics.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { CAMPAIGN_ENDING_IDS, CAMPAIGN_ENDINGS, campaignEndingFor, FLOOR_GENERATION } from '../dist/js/run/campaign.js';
import { createChallengeFloor } from '../dist/js/run/challengeFloor.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { rngStream } from '../dist/js/core/rng.js';
import { eligibleRelics, forgeStock } from '../dist/js/run/relicPools.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

const eligibility={floor:3,character:'wayfarer',owned:[],veteran:true,generation:FLOOR_GENERATION};
test('the five Broken Fates trials use distinct arena rules and unlock their own trophies',()=>{
  const rewards={
    'ash-tribute':'tollers-pin','sunfall-gambit':'sunfall-weave','icebound-hunt':'icebound-spindle',
    'wyrd-ledger':'ledgers-shuttle','coil-canticle':'coil-canticle-ring'
  };
  const trials=Object.keys(rewards);
  const conditions=new Set();
  for(const [id,reward] of Object.entries(rewards)){
    assert.ok(CHALLENGE_IDS.includes(id));
    const trial=challengeDefinition(id),floor=createChallengeFloor(id);
    conditions.add(trial.condition);
    assert.equal(floor.rooms['1,0'].encounter.waves.length,3);
    assert.equal(floor.rooms[floor.boss].boss,trial.boss);
    assert.ok(RELIC_REGISTRY.get(trial.starterRelic));
    assert.equal(RELIC_REGISTRY.require(reward).name,trial.reward);
    const contains=(changes)=>eligibleRelics('specialty',{...eligibility,character:trial.hero??'wayfarer',...changes}).some(relic=>relic.id===reward);
    assert.ok(contains({challenges:[id]}));
    assert.ok(!contains({challenges:trials.filter(other=>other!==id)}));
    assert.ok(!contains({challenges:[id],generation:28}));
  }
  assert.equal(conditions.size,trials.length);
});

test('Broken Fates relics enter their own sources and three distinct pieces bind each new form',()=>{
  assert.equal(BROKEN_FATES_RELICS.length,72);
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  for(const relic of BROKEN_FATES_RELICS.filter(relic=>!relic.eligibility.challenge&&!relic.pools.includes('ending'))){
    const source=relic.pools[0];
    assert.ok(eligibleRelics(source,eligibility).some(item=>item.id===relic.id));
    assert.ok(!eligibleRelics(source,{...eligibility,generation:28}).some(item=>item.id===relic.id));
  }
  for(const form of ['ferryman','oathkeeper','stormstride']){
    const [one,two,three]=BROKEN_FATES_RELICS.filter(relic=>relic.forms?.includes(form));
    inventory.acquire(one.id,health);
    inventory.acquire(two.id,health);
    assert.ok(!inventory.transformations().includes(form));
    inventory.acquire(three.id,health);
    assert.ok(inventory.transformations().includes(form));
  }
  const restored=new FirstSoulInventory();
  restored.restore(inventory.state);
  assert.deepEqual(restored.transformations(),['ferryman','oathkeeper','stormstride']);
  const silverBonus=restored.state.relics.flatMap(id=>RELIC_REGISTRY.require(id).hooks)
    .filter(hook=>hook.event==='collect-silver').reduce((total,hook)=>total+hook.amount,0);
  assert.equal(restored.collectSilver(2),3+silverBonus);
  restored.roomCleared(health);
  assert.equal(health.protection.oath,1);
  for(const element of ['spectral','lightning'])assert.ok(restored.infusions().filter(rune=>rune.element===element).length>=2);
});

test('Dragon’s Reckoning is an earned story ending in new Forsaken runs',()=>{
  assert.equal(CAMPAIGN_ENDING_IDS.length,6);
  const ending=CAMPAIGN_ENDINGS['dragons-reckoning'];
  assert.equal(RELIC_REGISTRY.require(ending.reward).name,'Dragon’s Heirloom');
  const run={outcome:'complete',floorNumber:1,generation:FLOOR_GENERATION,boss:ending.boss,challenge:ending.challenge};
  assert.equal(campaignEndingFor(run),'dragons-reckoning');
  for(const changes of [{generation:28},{challenge:'hoard-trials'},{boss:'fafnir'},{outcome:'running'},{challenge:undefined}]){
    assert.equal(campaignEndingFor({...run,...changes}),undefined);
  }
});

test('new forge stock has four reachable offers and all new forged relics rotate in',()=>{
  const pool=eligibleRelics('forge',eligibility);
  const seen=new Set();
  for(let seed=0;seed<180;seed++){
    const stock=forgeStock('forge',eligibility,rngStream(String(seed),'forge-test'));
    assert.equal(stock.length,4);
    assert.equal(new Set(stock).size,4);
    assert.ok(stock.some(relic=>relic.id==='dwarf-forged-edge'));
    assert.ok(stock.some(relic=>relic.id==='quenched-rivet'));
    for(const relic of stock)seen.add(relic.id);
  }
  assert.ok(pool.every(relic=>seen.has(relic.id)));
  assert.ok(eligibleRelics('wyrd-stock',eligibility).some(relic=>relic.id==='ember-dice'));
  assert.ok(!eligibleRelics('wyrd-stock',{...eligibility,generation:28}).some(relic=>relic.id==='ember-dice'));
});
