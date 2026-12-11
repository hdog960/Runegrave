import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRENZY_CAP, FRENZY_SECONDS, CharacterTactics } from '../dist/js/combat/characterTactics.js';
import { availableCharacters, CHARACTER_CATALOG, grantCharacterProtection } from '../dist/js/content/characters.js';
import { FAMILIARS } from '../dist/js/content/familiars.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { SAGA_RELICS } from '../dist/js/content/sagaRelics.js';
import { SeededRng } from '../dist/js/core/rng.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { floorChartNodes } from '../dist/js/platform/floorChart.js';
import { quoteStation } from '../dist/js/run/economy.js';
import { FamiliarSquad, validFamiliarSave } from '../dist/js/run/familiarSquad.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';

test('the expansion adds 59 functioning relics to reachable source pools',()=>{
  assert.equal(SAGA_RELICS.length,59);
  assert.equal(RELIC_REGISTRY.items.length+RELIC_REGISTRY.activeItems.length,180);
  const effects=new Set();
  for(const relic of SAGA_RELICS){
    const inventory=new FirstSoulInventory(),health=new MortalHearts();
    const pool=relic.pools[0],context={floor:3,character:'wayfarer',veteran:true,owned:[]};
    assert.ok(eligibleRelics(pool,context).some(item=>item.id===relic.id),relic.id);
    assert.ok(inventory.acquire(relic.id,health));
    const signature=JSON.stringify([inventory.profile(),inventory.projectileRules(),inventory.infusions(),
      inventory.familiars(),relic.hooks,relic.forms]);
    assert.ok(!effects.has(signature),relic.id);
    effects.add(signature);
  }
});

test('each new standard hero has a separate earned unlock and a functional starting ability',()=>{
  assert.equal(Object.keys(CHARACTER_CATALOG).length,7);
  const unlocked=(milestone)=>availableCharacters({},{},[],milestone).slice(2);
  assert.deepEqual(unlocked({niflheim:true}),['hrafn']);
  assert.deepEqual(unlocked({hel:true}),['sigrun']);
  assert.deepEqual(unlocked({emberWatch:true}),['ulf']);
  const seed='seer-floor',floor={...createFloorGraph(seed),condition:'veiled-map'};
  const before=floorChartNodes(floor,floor.start,new Set([floor.start]),new Set());
  const after=floorChartNodes(floor,floor.start,new Set([floor.start]),new Set(),true);
  assert.equal(before.length,1);
  assert.ok(after.length>8);
  assert.ok(after.every(node=>node.room.kind!=='secret'));
  const wallet={silver:0,key:0,bomb:0,donated:0},rng=new SeededRng(seed);
  assert.equal(quoteStation({action:'restock',uses:0},wallet,rng).ok,false);
  assert.equal(quoteStation({action:'restock',uses:0},wallet,rng,true).price,0);
  assert.equal(quoteStation({action:'restock',uses:1},wallet,rng,true).ok,false);
  const ulf=new MortalHearts(CHARACTER_CATALOG.ulf.hearts);
  grantCharacterProtection(CHARACTER_CATALOG.ulf,ulf);
  assert.equal(ulf.protection.cursed,2);
  const tactics=new CharacterTactics('frenzy');
  for(let i=0;i<FRENZY_CAP+1;i++)tactics.wounded();
  assert.equal(tactics.boost(false),1+FRENZY_CAP*.22);
  const restored=new CharacterTactics('frenzy');
  restored.restore(tactics.exportSave());
  restored.step(FRENZY_SECONDS+.01,false);
  assert.equal(restored.boost(false),1);
});

test('the two companions strike real targets with distinct effects and keep their recharge through saves',()=>{
  const world=makeRootvaultWorld(420,235),hero={x:180,y:120};
  const battle=new HostileEncounter(world,'crypt',hero,{id:'familiar-check',strength:1,waves:[['sentinel']]});
  const [enemy]=battle.enemies;
  Object.assign(enemy,{x:217,y:120,hp:20});
  const squad=new FamiliarSquad();
  squad.sync(['raven','raven'],hero);
  squad.step(1/120,hero,world,battle);
  assert.ok(enemy.elements.effects.spectral);
  squad.sync(['raven','hound'],hero);
  squad.step(1/120,hero,world,battle);
  assert.equal(squad.visible.length,2);
  assert.ok(Math.abs(enemy.hp-(20-FAMILIARS.raven.damage-FAMILIARS.hound.damage-1.2))<1e-6);
  assert.ok(enemy.elements.effects.bleed);
  assert.equal(enemy.elements.effects.spectral,undefined);
  const snapshot=squad.save();
  assert.ok(validFamiliarSave(snapshot));
  assert.equal(validFamiliarSave({raven:50}),false);
  const rejoined=new FamiliarSquad();
  rejoined.sync(['raven','hound'],hero);
  rejoined.restore(snapshot);
  assert.deepEqual(rejoined.save(),snapshot);
  const savedHp=enemy.hp;
  rejoined.step(.02,hero,world,battle);
  assert.equal(enemy.hp,savedHp);
  rejoined.sync([],hero);
  assert.equal(rejoined.visible.length,0);
});

test('three new sets require distinct relics and their assets ship in both offline builds',()=>{
  const sets=[
    ['norn','fate-reed','word-spool','loom-weight'],
    ['helbound','bramble-cord','gjoll-memorial','drowned-buckle'],
    ['storm','storm-silver','storm-veil','hugin-circlet']
  ];
  for(const [form,...ids] of sets){
    const inventory=new FirstSoulInventory(),health=new MortalHearts();
    for(const id of ids.slice(0,2))inventory.acquire(id,health);
    assert.ok(!inventory.transformations().includes(form));
    inventory.acquire(ids[2],health);
    assert.deepEqual(inventory.transformations(),[form]);
  }
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/sagaRelics','content/familiars','run/familiarSquad','scene/familiarArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
