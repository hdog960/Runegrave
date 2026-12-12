import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARACTER_CATALOG, availableCharacters, grantCharacterProtection } from '../dist/js/content/characters.js';
import { EXPANDED_RELICS } from '../dist/js/content/expandedRelics.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { quoteStation, roomStations } from '../dist/js/run/economy.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { eligibleRelics, matchesRoomOffer, relicOfferPrice } from '../dist/js/run/relicPools.js';
import { RELIC_SYNERGIES } from '../dist/js/run/relicSynergies.js';

test('Nótt, Brokkr and Mimir each unlock from a different earned clear and have distinct kits',()=>{
  assert.deepEqual(availableCharacters({}, {}, [], {gjoll:true}),['wayfarer','eira','nott']);
  assert.deepEqual(availableCharacters({}, {}, [], {forge:true}),['wayfarer','eira','brokkr']);
  assert.deepEqual(availableCharacters({}, {}, [], {einherjar:true}),['wayfarer','eira','mimir']);
  const shade=CHARACTER_CATALOG.nott, shadeHearts=new MortalHearts(shade.hearts), shadeGear=new FirstSoulInventory();
  grantCharacterProtection(shade,shadeHearts);
  assert.equal(shadeHearts.state.units,2);
  assert.equal(shadeHearts.protection.spirit,3);
  shadeGear.acquire(shade.starterRelic,shadeHearts);
  assert.equal(shadeGear.projectileRules().return,1);
  const echo=CHARACTER_CATALOG.mimir, echoGear=new FirstSoulInventory();
  echoGear.acquire(echo.starterRelic,new MortalHearts(echo.hearts));
  assert.equal(echoGear.projectileRules().homing,2);
  assert.ok(echoGear.infusions().some(infusion=>infusion.element==='charm'));
  assert.deepEqual(roomStations({kind:'shop',relicSource:'shop'},'wayfarer'),['restock','exchange']);
  assert.deepEqual(roomStations({kind:'shop',relicSource:'shop'},'brokkr'),['restock','exchange','temper']);
  const quote=quoteStation({action:'temper',uses:0},{silver:6,key:0,bomb:0,donated:0},rngStream('temper','purchase'));
  assert.equal(quote.price,6);
  const smith=CHARACTER_CATALOG.brokkr, smithGear=new FirstSoulInventory(RELIC_REGISTRY,smith.profile);
  const smithHearts=new MortalHearts(smith.hearts);
  smithGear.acquire('brokkr-temper',smithHearts);
  assert.equal(smithGear.profile().damage,smith.profile.damage+2);
  assert.equal(smithGear.acquire('brokkr-temper',smithHearts),false);
});

test('every added relic has real mechanics and new offers preserve earlier generation pools',()=>{
  assert.equal(EXPANDED_RELICS.length,62);
  const context={floor:3,character:'wayfarer',veteran:true,owned:[]};
  const pools=new Set();
  const mechanics=new Set();
  for(const relic of EXPANDED_RELICS){
    const [pool]=relic.pools;
    const gear=new FirstSoulInventory(), health=new MortalHearts();
    assert.ok(gear.acquire(relic.id,health),relic.id);
    assert.ok(relic.modifiers.length||relic.hooks.length||relic.infusions?.length||relic.projectiles?.length,relic.id);
    const signature=JSON.stringify([relic.modifiers,relic.infusions,relic.projectiles,relic.hooks]);
    assert.ok(!mechanics.has(signature),relic.id);
    mechanics.add(signature);
    if(pool==='hero-gear')continue;
    pools.add(pool);
    assert.ok(!eligibleRelics(pool,{...context,generation:11}).some(item=>item.id===relic.id),relic.id);
    assert.ok(eligibleRelics(pool,{...context,generation:12}).some(item=>item.id===relic.id),relic.id);
    const room={relicSource:pool,offerPool:pool};
    const offer={source:pool,price:relicOfferPrice(pool,relic)};
    assert.equal(matchesRoomOffer(room,relic,offer,11),false,relic.id);
    assert.equal(matchesRoomOffer(room,relic,offer,12),true,relic.id);
  }
  assert.equal(pools.size,10);
});

test('all five pair effects activate on owning both pieces and survive an inventory restore',()=>{
  const original=RELIC_SYNERGIES.filter(pair=>pair.relics.every(id=>!RELIC_REGISTRY.get(id)?.eligibility?.minGeneration||RELIC_REGISTRY.get(id).eligibility.minGeneration<39));
  assert.equal(original.length,5);
  for(const pair of original){
    const gear=new FirstSoulInventory(),health=new MortalHearts();
    const [first,second]=pair.relics;
    gear.acquire(first,health);
    assert.equal(gear.synergies().length,0);
    gear.acquire(second,health);
    assert.deepEqual(gear.synergies(),[pair]);
    const rebuilt=new FirstSoulInventory();
    rebuilt.restore(gear.state);
    assert.deepEqual(rebuilt.synergies(),[pair]);
    for(const rule of pair.projectiles??[])assert.ok(rebuilt.projectileRules()[rule.kind]>=rule.amount);
    for(const infusion of pair.infusions??[])assert.ok(rebuilt.infusions().some(held=>held.element===infusion.element));
    const before=rebuilt.state.silver;
    rebuilt.roomCleared(health);
    assert.ok(rebuilt.state.silver-before>=(pair.hooks?.[0]?.amount??0));
  }
});
