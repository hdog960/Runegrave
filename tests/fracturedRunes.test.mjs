import test from 'node:test';
import assert from 'node:assert/strict';
import { availableCharacters } from '../dist/js/content/characters.js';
import { lokkMask, runeProfile, RuneSpells, RUNE_SECONDS } from '../dist/js/run/fracturedRunes.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('Lokk’s mask is specific to the battle and composes with relic projectile bonuses',()=>{
  const names=new Set();
  const hero=createHeroSystems('fractured-lokk',true);
  hero.inventory.acquire('lokk-glass',hero.health);
  const base=hero.inventory.profile();
  for(let i=0;i<60;i++){
    const power=lokkMask('mask-test',2,String(i));
    assert.deepEqual(power,lokkMask('mask-test',2,String(i)));
    names.add(power.name);
    const merged=runeProfile(base,power);
    if(power.name==='Ash Wolf')assert.equal(merged.damage,base.damage+.5);
    if(power.name==='Glass Hare')assert.equal(hero.inventory.projectileRules([power.projectile]).bounce,2);
    if(power.name==='Pale Crow')assert.equal(merged.cooldown,base.cooldown*.88);
  }
  assert.deepEqual([...names].sort(),['Ash Wolf','Glass Hare','Pale Crow']);
});

test('Asta spends up to two rune charges and restores a cast before rotating to the next rune',()=>{
  const runes=new RuneSpells();
  assert.equal(runes.readout,'EMBER · 2/2');
  assert.ok(runes.cast());
  assert.equal(runes.cast(),false);
  assert.equal(runes.readout,'EMBER CASTING');
  assert.equal(runes.step(1.2),false);
  const restored=new RuneSpells();
  restored.restore(runes.save());
  assert.equal(restored.active.infusion.element,'fire');
  assert.equal(restored.step(2.01),true);
  assert.equal(restored.readout,'RIME · 1/2');
  assert.ok(restored.cast());
  assert.equal(restored.active.infusion.element,'ice');
  restored.step(RUNE_SECONDS);
  assert.equal(restored.cast(),false);
  assert.equal(restored.readout,'THUNDER · 0/2');
  restored.roomCleared();
  assert.ok(restored.cast());
  assert.equal(restored.active.infusion.element,'lightning');
  restored.roomCleared();
  assert.equal(restored.readout,'EMBER · 1/2');
});

test('rune spell saves reject invented charges and do not affect older heroes or saves',()=>{
  const seed='asta-checkpoint',floor=createFloorGraph(seed),start=floor.rooms[floor.start];
  const room=floor.rooms[start.doors[start.forward]];
  const hero=createHeroSystems('fractured-asta',true);
  const actor={x:175,y:110},world=makeChamberWorld(room.geometry);
  const encounter=new HostileEncounter(world,'crypt',actor,encounterPlan(room.encounter,room.rank),room.forward).exportSave();
  const run={attempt:seed,seed,room:room.id,character:'fractured-asta',generation:FLOOR_GENERATION,outcome:'running',
    actor,world:{x:world.width,y:world.height},encounter,health:hero.health.exportSave(),inventory:hero.inventory.state,
    tactics:hero.tactics.exportSave(),supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,
    cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
  const runeSpells={slot:1,charges:1,remaining:2};
  assert.deepEqual(parseRunSnapshot({...run,runeSpells})?.runeSpells,runeSpells);
  assert.ok(parseRunSnapshot(run));
  for(const patch of [{charges:3},{charges:2},{slot:3},{remaining:RUNE_SECONDS+.1}]){
    assert.equal(parseRunSnapshot({...run,runeSpells:{...runeSpells,...patch}}),undefined);
  }
  assert.equal(parseRunSnapshot({...run,room:start.id,runeSpells}),undefined);
  assert.equal(parseRunSnapshot({...run,character:'asta',runeSpells}),undefined);
  assert.ok(!availableCharacters({}).includes('fractured-lokk'));
  assert.ok(availableCharacters({}, {}, [],{fracturedLokk:true,fracturedAsta:true}).includes('fractured-asta'));
});
