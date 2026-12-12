import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARACTER_CATALOG, availableCharacters } from '../dist/js/content/characters.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { GiantHammer, HAMMER_RECOVERY, sweepHammer } from '../dist/js/run/giantHammer.js';
import { FRACTURED_HEROES } from '../dist/js/run/fracturedHeroes.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

test('Hroth restores a fixed swing direction and cannot act again until recovery',()=>{
  const hammer=new GiantHammer();
  assert.ok(hammer.wind({x:3,y:4}));
  assert.equal(hammer.wind({x:-1,y:0}),false);
  assert.equal(hammer.step(.15),undefined);
  const restored=new GiantHammer();
  restored.restore(hammer.save());
  assert.deepEqual(restored.step(.12),{x:.6,y:.8});
  assert.equal(restored.readout,'HAMMER RECOVERING');
  assert.equal(restored.wind({x:0,y:1}),false);
  restored.step(HAMMER_RECOVERY);
  assert.equal(restored.readout,'HAMMER READY');
});

test('the hammer clips the aimed arc, rolls Lightning from the tip and respects walls',()=>{
  const actor={x:180,y:125},aim={x:1,y:0};
  const empty={...makeRootvaultWorld(420,235),solids:[]};
  const plan={id:'hammer-court',waves:[['draugr','draugr','draugr']],strength:4};
  const arena=new HostileEncounter(empty,'crypt',actor,plan,'east');
  const [tip,handle,behind]=arena.enemies;
  Object.assign(tip,{x:230,y:125});Object.assign(handle,{x:209,y:117});
  Object.assign(behind,{x:140,y:125});
  const wall={...empty,solids:[{kind:'rect',id:'hammer-wall',x:210,y:140,width:12,height:14}]};
  const before={tip:tip.hp,handle:handle.hp,behind:behind.hp};
  assert.equal(sweepHammer(actor,aim,wall,arena,CHARACTER_CATALOG['fractured-hroth'].profile,[]),2);
  assert.ok(tip.elements.effects.lightning);
  assert.ok(before.tip-tip.hp>before.handle-handle.hp);
  assert.equal(behind.hp,before.behind);
  // A Lightning chain may reach around the near edge. The direct sweep cannot hit through this wall.
  const blocked=new HostileEncounter(empty,'crypt',actor,{id:'covered',waves:[['draugr']],strength:4},'east');
  Object.assign(blocked.enemies[0],{x:235,y:158});
  assert.equal(sweepHammer(actor,aim,wall,blocked,CHARACTER_CATALOG['fractured-hroth'].profile,[]),0);
});

test('the 34 distinct heroes keep separate start rules, counterpart kits and inventory',()=>{
  const heroes=Object.keys(CHARACTER_CATALOG);
  const fractured=Object.entries(FRACTURED_HEROES);
  assert.equal(heroes.length,34);
  assert.equal(new Set(Object.values(CHARACTER_CATALOG).map(hero=>hero.ability)).size,34);
  assert.equal(new Set(fractured.map(([,entry])=>entry.standard)).size,17);
  for(const id of heroes){
    const {definition,health,inventory}=createHeroSystems(id,true);
    assert.equal(health.state.containers,definition.hearts);
    for(const [stat,value] of Object.entries(inventory.profile()))assert.equal(value,definition.profile[stat]);
    const baseline=createHeroSystems(id,false);
    assert.equal(baseline.definition,CHARACTER_CATALOG.wayfarer);
  }
  for(const [id,entry] of fractured){
    assert.ok(heroes.includes(id)&&heroes.includes(entry.standard));
    assert.equal(RELIC_REGISTRY.require(entry.endingReward).eligibility.character,id);
    assert.ok(!availableCharacters({}).includes(id));
  }
});
