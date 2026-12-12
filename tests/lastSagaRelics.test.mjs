import assert from 'node:assert/strict';
import test from 'node:test';
import { compileProjectileRules } from '../dist/js/combat/projectileRules.js';
import { SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { LAST_SAGA_RELICS,LAST_SAGA_GENERATION } from '../dist/js/content/lastSagaRelics.js';
import { LAST_SAGA_SYNERGIES } from '../dist/js/content/lastSagaSynergies.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { eligibleRelics,relicPoolWeight } from '../dist/js/run/relicPools.js';
import { RELIC_SYNERGIES } from '../dist/js/run/relicSynergies.js';

test('the 750-item catalog has working sources and the last 65 relics each have a recorded combination',()=>{
  const atMilestone=[...RELIC_REGISTRY.items,...RELIC_REGISTRY.activeItems]
    .filter(item=>(item.eligibility?.minGeneration??1)<=LAST_SAGA_GENERATION);
  assert.equal(atMilestone.length,750);
  assert.equal(LAST_SAGA_RELICS.length,65);
  assert.equal(new Set(LAST_SAGA_RELICS.map(relic=>relic.visuals.custom.inlay)).size,65);
  assert.equal(RELIC_SYNERGIES.length,110);
  assert.equal(new Set(RELIC_SYNERGIES.map(synergy=>synergy.relics.toSorted().join('/'))).size,110);
  for(const item of LAST_SAGA_RELICS){
    const [source]=item.pools;
    const context={floor:3,character:'wayfarer',veteran:true,owned:[]};
    assert.ok(eligibleRelics(source,{...context,generation:LAST_SAGA_GENERATION}).some(relic=>relic.id===item.id),item.id);
    assert.ok(!eligibleRelics(source,{...context,generation:LAST_SAGA_GENERATION-1}).some(relic=>relic.id===item.id),item.id);
    assert.equal(LAST_SAGA_SYNERGIES.filter(pair=>pair.relics[0]===item.id).length,1,item.id);
  }
  for(const pair of LAST_SAGA_SYNERGIES){
    const inventory=new FirstSoulInventory(),health=new MortalHearts(6);
    inventory.acquire(pair.relics[0],health);
    assert.ok(!inventory.synergies().includes(pair));
    inventory.acquire(pair.relics[1],health);
    assert.ok(inventory.synergies().includes(pair));
    const restored=new FirstSoulInventory();
    restored.restore(inventory.state);
    assert.ok(restored.synergies().includes(pair));
    assert.deepEqual(restored.profile(),inventory.profile());
  }
});

test('fortune shifts offer weights, discounts stay bounded and the clean clear event grants the earned hearts',()=>{
  const inventory=new FirstSoulInventory(),health=new MortalHearts(6);
  inventory.acquire('markets-double-eye',health);
  inventory.acquire('hook-of-sensible-terms',health);
  inventory.acquire('fates-imbalance',health);
  inventory.acquire('rune-of-the-rich-vein',health);
  inventory.acquire('tollkeepers-repose',health);
  assert.equal(inventory.economy('fortune'),8);
  assert.equal(inventory.economy('discount'),4);
  const rare=RELIC_REGISTRY.require('fates-imbalance'),common=RELIC_REGISTRY.require('wyrd-fang');
  assert.ok(relicPoolWeight(rare,8)>relicPoolWeight(rare));
  assert.equal(relicPoolWeight(common,8),relicPoolWeight(common));
  inventory.acquire('unstruck-accord',health);
  inventory.acquire('bond-peg',health);
  inventory.roomCleared(health);
  assert.equal(health.protection.oath,undefined);
  inventory.rewardEvent('clean-clear',health);
  assert.equal(health.protection.oath,2);
  assert.equal(health.protection.eternal,1);
});

test('burst hits a nearby foe off the shot line once per parent, even when a piercing bolt returns',()=>{
  const world={width:420,height:235,minX:16,maxX:404,minY:50,maxY:224,solids:[]};
  const actor={x:102,y:132},aim={x:1,y:0};
  const fight=new HostileEncounter(world,'crypt',actor,{id:'burst-test',strength:1,waves:[['sentinel','sentinel']]});
  const [target,nearby]=fight.enemies;
  Object.assign(target,{x:164,y:132,hp:50,maxHp:50});
  Object.assign(nearby,{x:169,y:154,hp:50,maxHp:50});
  const combat=new SoulboltCombat(world,actor,false);
  combat.setProjectileRules(compileProjectileRules([
    {kind:'burst',amount:1},{kind:'pierce',amount:1},{kind:'split',amount:1},{kind:'return',amount:1}
  ]));
  const blasts=[];
  combat.setBlastHandler((point,radius,damage)=>{
    blasts.push([point,radius,damage]);
    fight.shockwave(point,radius,damage);
  });
  combat.setHostileHitHandler((...args)=>fight.hitAt(...args),()=>fight.enemies);
  assert.ok(combat.fire(actor,aim));
  for(let tick=0;tick<210;tick++)combat.update(1/120,actor,aim,false);
  assert.equal(blasts.length,1);
  assert.ok(target.hp<50&&nearby.hp<50);
  assert.equal(combat.state.activeBolts,0);
});
