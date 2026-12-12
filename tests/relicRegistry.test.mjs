import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELIC_REGISTRY, RARITY_WEIGHTS, createRelicRegistry } from '../dist/js/content/relicRegistry.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory, FIRST_SOUL_RELICS } from '../dist/js/run/firstSoul.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { describeRelicImpact } from '../dist/js/run/relicImpact.js';

const template=RELIC_REGISTRY.require('wyrd-fang');

test('registry rejects missing or duplicate IDs and incomplete or invalid definitions', () => {
  assert.throws(()=>createRelicRegistry([{...template,id:undefined}]),/Missing relic ID/);
  assert.throws(()=>createRelicRegistry([template,template]),/Duplicate content ID/);
  assert.throws(()=>createRelicRegistry([{...template,id:'page title'}]),/Invalid content slug/);
  assert.throws(()=>createRelicRegistry([{...template,visuals:{...template.visuals,crest:'missing'}}]),/artwork/);
  assert.throws(()=>createRelicRegistry([{...template,pools:['unknown']}]),/pool/);
  assert.throws(()=>createRelicRegistry([{...template,modifiers:[],hooks:[]}]),/no effect/);
  assert.throws(()=>createRelicRegistry([{...template,modifiers:[{stat:'speed',operation:'multiply',value:0}]}]),/modifier/);
  assert.throws(()=>createRelicRegistry([{...template,hooks:[{event:'collect-silver',effect:'heal',amount:1}]}]),/event effect/);
});

test('new definitions compose stats and events through the normal inventory without relic-specific rules', () => {
  const amplifier={...template,id:'amplifier',pools:['hoard'],
    modifiers:[{stat:'damage',operation:'multiply',value:2}],hooks:[{event:'room-clear',effect:'heal',amount:2}]};
  const registry=createRelicRegistry([template,amplifier,RELIC_REGISTRY.require('raven-hoard')]);
  assert.deepEqual(registry.forPool('first-soul').map(item=>item.id),['wyrd-fang','raven-hoard']);
  assert.ok(Object.isFrozen(registry.require('amplifier').modifiers[0]));
  const results=[];
  for (const order of [['amplifier','wyrd-fang'],['wyrd-fang','amplifier']]) {
    const inventory=new FirstSoulInventory(registry), health=new MortalHearts();
    for(const item of order)assert.ok(inventory.acquire(item,health));
    assert.equal(inventory.acquire('amplifier',health),false);
    health.hurt(3,'test');
    inventory.roomCleared(health);
    assert.equal(health.state.units,5);
    assert.ok(inventory.acquire('raven-hoard',health));
    assert.equal(inventory.collectSilver(1),4);
    results.push(inventory.profile());
  }
  assert.deepEqual(results[0],results[1]);
  assert.equal(results[0].damage,6);
});

test('the treasure draw follows its eligible pool and rarity weights', () => {
  assert.equal(FIRST_SOUL_RELICS.length,8);
  const counts=new Map();
  for(let seed=0;seed<1_000;seed++){
    const graph=createFloorGraph(`rarity-${seed}`);
    const treasure=Object.values(graph.rooms).find(room=>room.kind==='treasure');
    assert.ok(treasure.relic.pools.includes('hoard'));
    counts.set(treasure.relic.id,(counts.get(treasure.relic.id)??0)+1);
    assert.equal(Object.values(graph.rooms).filter(room=>room.kind==='combat'&&room.relic?.id===treasure.relic.id).length,0);
  }
  assert.equal(counts.size,RELIC_REGISTRY.forPool('hoard').length);
  assert.ok(counts.get('wyrd-fang')>2*counts.get('shieldroot'));
  assert.ok(RARITY_WEIGHTS.rare<RARITY_WEIGHTS.common);
});

test('registry and modifier engine are included in the static output and offline cache', () => {
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/relicRegistry','content/ashenRelics','scene/relicInk','run/relicEffects']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});

test('campaign relic pools contain 40 functional relics and every Ashen relic is obtainable',()=>{
  assert.equal(FIRST_SOUL_RELICS.length+RELIC_REGISTRY.forPool('deep-rootvault').length+RELIC_REGISTRY.activeItems.filter(active=>!active.minGeneration).length,40);
  const pool=RELIC_REGISTRY.forPool('deep-rootvault');
  assert.equal(pool.length,30);
  const marks=pool.map(({rune,visuals})=>JSON.stringify([rune,visuals.custom]));
  assert.equal(new Set(marks).size,pool.length);
  const mechanics=pool.map(({modifiers,hooks})=>JSON.stringify(
    [modifiers.map(item=>JSON.stringify(item)).sort(),hooks.map(item=>JSON.stringify(item)).sort()]));
  assert.equal(new Set(mechanics).size,pool.length);
  const seen=new Set(),hoards=new Set();
  for(let seed=0;seed<1_000;seed++){
    const first=Object.values(createFloorGraph(`deep-relics-${seed}`).rooms).flatMap(room=>room.relic&&!room.rare?[room.relic.id]:[]);
    const second=Object.values(createFloorGraph(`deep-relics-${seed}`,2).rooms);
    const found=second.flatMap(room=>room.relic&&!room.rare?[room.relic.id]:[]);
    assert.equal(new Set([...first,...found]).size,16);
    for(const id of found)seen.add(id);
    hoards.add(second.find(room=>room.kind==='treasure').relic.id);
  }
  assert.deepEqual(seen,new Set(pool.map(relic=>relic.id)));
  assert.deepEqual(hoards,seen);
});

test('Ashen relics pay real silver and grant protection without replaying acquired rewards after restore',()=>{
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  inventory.acquire('smiths-wage',health);
  assert.equal(inventory.state.silver,8);
  assert.equal(inventory.collectSilver(2),3);
  inventory.acquire('skadis-whorl',health);
  assert.deepEqual(health.protection,{spirit:2,cursed:0,bone:[1]});
  inventory.acquire('saga-brooch',health);
  inventory.acquire('night-pendant',health);
  const restored=new FirstSoulInventory(),restoredHealth=new MortalHearts();
  restored.restore(inventory.state);
  restoredHealth.restore(health.exportSave());
  assert.equal(restored.acquire('smiths-wage',restoredHealth),false);
  restored.roomCleared(restoredHealth);
  assert.equal(restored.state.silver,15);
  assert.deepEqual(restoredHealth.protection,{spirit:2,cursed:3,bone:[1]});
  assert.equal(restored.state.heartsRestored,0);
  const before={profile:inventory.profile(),heartContainers:3,heartUnits:6,silver:11,protection:health.protection};
  assert.match(describeRelicImpact('saga-brooch',before,before),/\+4 SILVER PER ROOM CLEAR/);
  assert.match(describeRelicImpact('night-pendant',before,before),/0\.5 CURSED HEART PER ROOM CLEAR/);
});
