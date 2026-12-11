import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELIC_REGISTRY, RARITY_WEIGHTS, createRelicRegistry } from '../dist/js/content/relicRegistry.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory, FIRST_SOUL_RELICS } from '../dist/js/run/firstSoul.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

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
  for(const path of ['content/relicRegistry','run/relicEffects']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
