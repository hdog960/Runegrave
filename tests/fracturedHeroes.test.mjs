import test from 'node:test';
import assert from 'node:assert/strict';
import { availableCharacters } from '../dist/js/content/characters.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { availableFusion, availableHearthOffering } from '../dist/js/run/fracturedHeroes.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { runSlot } from '../dist/js/platform/runSaves.js';

function snapshot(hero){
  const {health,inventory,tactics}=hero.systems;
  const seed='fractured-restore',room=createFloorGraph(seed).start;
  return {attempt:seed,seed,room,character:hero.id,generation:FLOOR_GENERATION,outcome:'running',
    actor:{x:175,y:110},world:{x:420,y:235},health:health.exportSave(),inventory:inventory.state,tactics:tactics.exportSave(),
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    chamberSeconds:0,chamberContacts:0};
}

test('each Fractured counterpart belongs to one existing hero and a distinct save slot',()=>{
  assert.deepEqual(availableCharacters({}),['wayfarer','eira']);
  assert.deepEqual(availableCharacters({}, {}, [], {fracturedVargr:true}),['wayfarer','eira','fractured-vargr']);
  assert.deepEqual(availableCharacters({}, {}, [], {fracturedEira:true}),['wayfarer','eira','fractured-eira']);
  assert.equal(new Set(['wayfarer','eira','fractured-vargr','fractured-eira'].map(id=>runSlot('descent',id))).size,4);
});

test('Vargr replaces two ingredients atomically, preserves a strict material capacity, and restores the crafted relic',()=>{
  const hero={id:'fractured-vargr',systems:createHeroSystems('fractured-vargr',true)};
  const {inventory,health}=hero.systems;
  for(const id of ['hugin-lens','eir-thread','shieldroot','raven-hoard','storm-feather'])assert.ok(inventory.acquire(id,health));
  assert.equal(inventory.hasRelicSpace,false);
  assert.equal(inventory.acquire('wyrd-fang',health),false);
  const recipe=availableFusion(inventory.state.relics);
  const previous=inventory.state.relics;
  assert.equal(inventory.fuse(['hugin-lens','hugin-lens'],recipe.result,health),false);
  assert.deepEqual(inventory.state.relics,previous);
  assert.ok(inventory.fuse(recipe.components,recipe.result,health));
  assert.deepEqual(inventory.state.relics,['shieldroot','raven-hoard','storm-feather','wyrd-skein']);
  assert.equal(inventory.projectileRules().homing,1);
  assert.ok(inventory.acquire('wyrd-fang',health));
  const saved=snapshot(hero);
  const restored=parseRunSnapshot(saved);
  assert.ok(restored);
  assert.deepEqual(restored.inventory,saved.inventory);
  assert.equal(parseRunSnapshot({...saved,character:'wayfarer'}),undefined);
  assert.equal(parseRunSnapshot({...saved,generation:20}),undefined);
  const over={...saved.inventory,relics:[...saved.inventory.relics,'skald-drum']};
  assert.equal(parseRunSnapshot({...saved,inventory:over}),undefined);
});

test('Eira blocks ordinary mending and preserves both paid hearth offerings',()=>{
  const id='fractured-eira',systems=createHeroSystems(id,true);
  const {inventory,health}=systems;
  health.hurt(8,'bad-blow');
  assert.equal(health.heal(2),0);
  assert.equal(health.canHeal,false);
  assert.deepEqual(health.healWithOverflow(3),{healed:0,converted:0});
  const damage=inventory.profile().damage;
  for(let index=0;index<2;index++){
    assert.ok(health.spendContainer());
    assert.ok(inventory.acquire(availableHearthOffering(inventory.state.relics),health));
    assert.equal(health.heal(1,'ritual'),1);
  }
  assert.equal(health.state.containers,4);
  assert.ok(inventory.profile().damage>damage&&inventory.projectileRules().pierce===1);
  assert.equal(availableHearthOffering(inventory.state.relics),undefined);
  const saved=snapshot({id,systems});
  const restored=parseRunSnapshot(saved);
  assert.ok(restored);
  const next=createHeroSystems(id,true);
  next.restore(restored);
  assert.deepEqual(next.health.state,saved.health.mortal);
  assert.deepEqual(next.inventory.state,saved.inventory);
  assert.equal(next.health.heal(2),0);
});
