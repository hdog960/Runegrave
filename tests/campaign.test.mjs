import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { campaignFloorCount, campaignFloorSeed, clearedAshenVault } from '../dist/js/run/campaign.js';
import { CHARACTER_CATALOG, availableCharacters, brynjaUnlocked, grantCharacterProtection } from '../dist/js/content/characters.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { FOCUS_SECONDS, GUARD_COOLDOWN, CharacterTactics } from '../dist/js/combat/characterTactics.js';
import { SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

test('campaign uses three reproducible floors and preserves the original first-floor seed identity',()=>{
  const seed='campaign-audit';
  assert.equal(campaignFloorCount(5),3);
  assert.equal(campaignFloorCount(2),2);
  assert.equal(campaignFloorSeed(seed,1),seed);
  assert.throws(()=>campaignFloorSeed(seed,3,2),RangeError);
  assert.equal(createFloorGraph(seed,3).rooms[createFloorGraph(seed,3).boss].boss,'hel');
  const first=createFloorGraph(seed);
  const second=createFloorGraph(seed,2);
  assert.equal(second.seed,seed);
  assert.equal(second.number,2);
  assert.equal(second.rooms[second.boss].boss,'ash-vowguard');
  assert.notEqual(first.rooms[first.boss].boss,'ash-vowguard');
  assert.deepEqual(second,createFloorGraph(seed,2));
  assert.notDeepEqual(first.rooms,second.rooms);
});

test('seeded guardian identities follow the chapter and preserve older saves',()=>{
  for(const [seed,number,generation,branch,expected] of [
    ['ice-2',1,1,undefined,'barrow-bell'],
    ['ice-2',1,2,undefined,'fen-oath'],
    ['guardian-3',1,5,undefined,'rootbound-warden'],
    ['first-descent',2,5,undefined,'ash-vowguard'],
    ['first-descent',2,5,'frost-crossing','rime-thegn'],
    ['ice-2',2,5,'frost-crossing','mist-idol'],
    ['ice-2',3,5,'frost-crossing','hel']
  ]){
    const floor=createFloorGraph(seed,number,undefined,generation,branch);
    assert.equal(floor.rooms[floor.boss].boss,expected);
  }
});

test('Ashen Vault credit follows the chapters the current run has passed',()=>{
  assert.equal(clearedAshenVault({floorNumber:2,generation:5}),false);
  assert.equal(clearedAshenVault({floorNumber:3,generation:5}),true);
  assert.equal(clearedAshenVault({floorNumber:3,generation:3}),true);
  assert.equal(clearedAshenVault({floorNumber:3,generation:2}),false);
  assert.equal(clearedAshenVault({floorNumber:3,generation:5,branch:'frost-crossing'}),false);
  assert.equal(clearedAshenVault({floorNumber:3,generation:5,realm:'niflheim'}),false);
  assert.equal(clearedAshenVault({floorNumber:3,generation:5,challenge:'ember-watch'}),false);
});

test('Brynja unlocks on an Ash Vowguard clear and keeps a separate run with heavier, slower shots',()=>{
  const brynja=CHARACTER_CATALOG.brynja;
  const wayfarer=CHARACTER_CATALOG.wayfarer;
  assert.ok(!brynjaUnlocked(['rootbound-warden','barrow-bell']));
  assert.ok(brynjaUnlocked(['ash-vowguard']));
  assert.notEqual(runSlot('seed','brynja'),runSlot('seed','wayfarer'));
  const inventory=new FirstSoulInventory(RELIC_REGISTRY,brynja.profile);
  const health=new MortalHearts(brynja.hearts);
  health.grantProtection('bone',brynja.bone);
  assert.equal(health.state.containers,4);
  assert.deepEqual(health.protection.bone,[1]);
  assert.ok(brynja.speed<wayfarer.speed);
  assert.ok(inventory.profile().damage>wayfarer.profile.damage);
  assert.ok(inventory.profile().cooldown>wayfarer.profile.cooldown);
  inventory.acquire('wyrd-fang',health);
  assert.equal(inventory.profile().damage,4);
});

test('hero roster unlocks are distinct and existing v0.20 victories continue to unlock both heroes',()=>{
  const win={'run-23':'ash-vowguard'};
  assert.deepEqual(availableCharacters({}),['wayfarer','eira']);
  assert.deepEqual(availableCharacters(win,{'run-23':'eira'}),['wayfarer','eira','brynja']);
  assert.deepEqual(availableCharacters(win,{'run-23':'wayfarer'}),['wayfarer','eira','skadi','brynja']);
  assert.deepEqual(availableCharacters(win),['wayfarer','eira','skadi','brynja']);
  const ids=Object.keys(CHARACTER_CATALOG);
  assert.equal(new Set(ids.map(id=>runSlot('replay',id))).size,ids.length);
  assert.equal(new Set(ids.map(id=>CHARACTER_CATALOG[id].ability)).size,ids.length);
});

test('Vargr damage depends on motion, Eira actually heals, and Skadi spends focus on the next legal shot',()=>{
  const vargr=new CharacterTactics(CHARACTER_CATALOG.wayfarer.ability);
  assert.ok(vargr.boost(true)>vargr.boost(false));
  const eira=new CharacterTactics(CHARACTER_CATALOG.eira.ability);
  const mortal=new MortalHearts(CHARACTER_CATALOG.eira.hearts);
  mortal.hurt(3,'tactics-audit');
  eira.roomCleared(mortal);
  assert.equal(mortal.state.units,8);
  const disciple=CHARACTER_CATALOG.skadi;
  const health=new MortalHearts(disciple.hearts);
  grantCharacterProtection(disciple,health);
  assert.equal(health.state.containers,2);
  assert.equal(health.protection.spirit,3);
  const skadi=new CharacterTactics(disciple.ability);
  skadi.step(FOCUS_SECONDS,false);
  skadi.step(1/120,true);
  assert.equal(skadi.boost(false),1);
  skadi.step(FOCUS_SECONDS,false);
  const resumed=new CharacterTactics(disciple.ability);
  resumed.restore(skadi.exportSave());
  const origin={x:150,y:132};
  const combat=new SoulboltCombat(makeRootvaultWorld(420,235),origin,false);
  combat.setProfile(disciple.profile);
  combat.on('shot',()=>resumed.fired());
  assert.equal(combat.fire(origin,{x:0,y:0},resumed.boost(false)),false);
  assert.equal(resumed.boost(false),2);
  assert.ok(combat.fire(origin,{x:1,y:0},resumed.boost(false)));
  assert.equal(combat.bolts.find(bolt=>bolt.active).damage,disciple.profile.damage*2);
  assert.equal(resumed.boost(false),1);
});

test('Brynja only guards a frontal attack with fire released, then carries one counterattack',()=>{
  const brynja=new CharacterTactics(CHARACTER_CATALOG.brynja.ability);
  const hero={x:150,y:132},aim={x:1,y:0};
  assert.equal(brynja.guard(hero,aim,{x:132,y:132},false),false);
  assert.equal(brynja.guard(hero,aim,{x:165,y:132},true),false);
  const world=makeRootvaultWorld(420,235);
  const battle=new HostileEncounter(world,'crypt',hero,{id:'guard-test',waves:[['draugr']],strength:1});
  const health=new MortalHearts(4);
  Object.assign(battle.enemies[0],{x:hero.x+14,y:hero.y});
  battle.step(1/120,hero,health,source=>brynja.guard(hero,aim,source,false));
  assert.equal(health.state.units,8);
  assert.equal(health.state.blocked,1);
  assert.equal(brynja.boost(false),1.5);
  brynja.fired();
  assert.equal(brynja.boost(false),1);
  assert.equal(brynja.guard(hero,aim,{x:165,y:132},false),false);
  brynja.step(GUARD_COOLDOWN,false);
  assert.ok(brynja.guard(hero,aim,{x:165,y:132},false));
});

test('character tactics and art are included in the checked-in and offline builds',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['combat/characterTactics','scene/characterArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
