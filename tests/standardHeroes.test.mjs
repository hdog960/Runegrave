import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CharacterTactics, HUNT_SECONDS, REVENANT_SECONDS } from '../dist/js/combat/characterTactics.js';
import { availableCharacters, CHARACTER_CATALOG } from '../dist/js/content/characters.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('all seven standard roster milestones open one earned character each',()=>{
  const names={twilight:'lokk',fire:'asta',growth:'fen',mountain:'ivar',throne:'dagr',coil:'runa',peal:'hroth'};
  const all=Object.fromEntries([...Object.keys(names),'niflheim','hel','emberWatch','gjoll','forge','einherjar'].map(key=>[key,true]));
  assert.equal(availableCharacters({'ashen-win':'ash-vowguard'},{},[],all).length,17);
  for(const [requirement,hero] of Object.entries(names)){
    assert.deepEqual(availableCharacters({},{},[],{[requirement]:true}),['wayfarer','eira',hero]);
    assert.ok(CHARACTER_CATALOG[hero].description);
    const starter=CHARACTER_CATALOG[hero].starterRelic;
    if(starter)assert.deepEqual(RELIC_REGISTRY.require(starter).pools,['hero-gear']);
  }
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.equal([...html.matchAll(/data-choose-character="([^"]+)"/g)].map(match=>match[1]).filter((hero,index,list)=>list.indexOf(hero)===index).length,34);
});

test('Lokk and Hroth spend exactly the advertised powered shots across restore',()=>{
  const lokk=new CharacterTactics('mirror');
  lokk.fired();
  lokk.fired();
  const after=new CharacterTactics('mirror');
  after.restore(lokk.exportSave());
  assert.equal(after.boost(true),1.7);
  after.fired();
  assert.equal(after.boost(true),1);
  const hroth=new CharacterTactics('stormcall');
  hroth.awakenStorm();
  for(let use=0;use<3;use++){
    assert.equal(hroth.boost(false),1.55);
    hroth.fired();
  }
  assert.equal(hroth.boost(false),1);
});

test('Asta, Fen, Ivar and Dagr have separate combat triggers',()=>{
  const health=new MortalHearts(3),asta=new CharacterTactics('forgefire');
  asta.wounded();
  asta.roomCleared(health);
  assert.equal(health.protection.spirit,0);
  asta.roomStarted();
  asta.roomCleared(health);
  assert.equal(health.protection.spirit,1);

  const fen=new CharacterTactics('hunt');
  assert.equal(fen.movementFactor,1);
  fen.felledHostile();
  assert.equal(fen.movementFactor,1.22);
  assert.equal(fen.boost(true),1.35);
  fen.step(HUNT_SECONDS,true);
  assert.equal(fen.movementFactor,1);

  const ivar=new CharacterTactics('bulwark');
  ivar.roomCleared(health);ivar.roomCleared(health);
  assert.deepEqual(health.protection.bone,[]);
  ivar.roomCleared(health);
  assert.deepEqual(health.protection.bone,[2]);

  const dagr=new CharacterTactics('twilight');
  assert.equal(dagr.twilightElement,'fire');
  dagr.roomCleared(health);
  assert.equal(dagr.twilightElement,'spectral');
  const restored=new CharacterTactics('twilight');
  restored.restore(dagr.exportSave());
  restored.roomCleared(health);
  assert.equal(restored.twilightElement,'fire');
});

test('Runa’s revival stays used across save restore and other heroes cannot claim it',()=>{
  const health=new MortalHearts(2),runa=new CharacterTactics('revenant');
  health.hurt(4,'fallen-spear');
  assert.equal(runa.revive(health),true);
  assert.equal(health.state.units,2);
  const restored=new CharacterTactics('revenant');
  restored.restore(runa.exportSave());
  const seed='runa-memory',floor=createFloorGraph(seed);
  const snapshot={attempt:'runa-revival',seed,room:floor.start,character:'runa',generation:16,outcome:'running',
    actor:{x:180,y:110},world:{x:420,y:235},health:health.exportSave(),tactics:restored.exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
    hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,spectralSeconds:REVENANT_SECONDS};
  assert.equal(parseRunSnapshot(snapshot)?.tactics.revivalUsed,true);
  assert.equal(parseRunSnapshot({...snapshot,character:'eira'}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,spectralSeconds:REVENANT_SECONDS+1}),undefined);
  for(let tick=0;tick<120;tick++)health.step(1/120);
  health.hurt(2,'fallen-spear');
  assert.equal(restored.revive(health),false);
  assert.equal(health.state.dead,true);
});
