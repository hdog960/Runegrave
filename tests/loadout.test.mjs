import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELIC_REGISTRY, createRelicRegistry } from '../dist/js/content/relicRegistry.js';
import { talismanEffects } from '../dist/js/run/talismanEffects.js';
import { RunLoadout, chamberEquipment } from '../dist/js/run/loadout.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

test('active charges refill one per clear and are preserved when an item is swapped out', () => {
  const gear=new RunLoadout();
  assert.equal(gear.spendCharge(),false);
  assert.equal(gear.equip(chamberEquipment(1)),undefined);
  assert.equal(gear.state.active.charge,2);
  assert.equal(gear.spendCharge(),true);
  assert.equal(gear.activeReady,false);
  gear.recharge();
  assert.equal(gear.state.active.charge,1);
  const oldWard=gear.equip(chamberEquipment(5));
  assert.deepEqual(oldWard,{slot:'active',id:'ward-knot',charge:1});
  assert.equal(gear.state.active.charge,3);
  const oldThunder=gear.equip(oldWard);
  assert.equal(oldThunder.charge,3);
  assert.equal(gear.spendCharge(),false);
  gear.recharge();gear.recharge();
  assert.equal(gear.state.active.charge,2);
  assert.equal(gear.activeReady,true);
  assert.throws(()=>gear.equip({...oldWard,charge:9}),RangeError);
});

test('talisman and consumable slots are distinct and replacement keeps the previous item', () => {
  const gear=new RunLoadout();
  gear.equip(chamberEquipment(2));
  gear.equip(chamberEquipment(3));
  assert.equal(talismanEffects(gear.state.talisman)[0].resource,'silver');
  assert.equal(gear.consumableEffect.amount,6);
  assert.deepEqual(gear.equip(chamberEquipment(6)),chamberEquipment(2));
  assert.equal(talismanEffects(gear.state.talisman)[0].resource,'heal');
  gear.clearConsumable();
  assert.equal(gear.consumableEffect,undefined);
  assert.equal(gear.state.talisman.id,'balm-pin');
  gear.equip(chamberEquipment(7));
  gear.reset();
  assert.deepEqual(gear.state,{active:undefined,talisman:undefined,consumable:undefined});
});

test('active definitions share stable IDs with passive relics and shock damage uses real encounters', () => {
  const thunder=RELIC_REGISTRY.requireActive('thunder-stone');
  assert.throws(()=>createRelicRegistry(RELIC_REGISTRY.items,[{...thunder,id:'wyrd-fang'}]),/Duplicate content ID/);
  assert.throws(()=>createRelicRegistry([],[{...thunder,cost:0}]),/metadata/);
  const world=makeRootvaultWorld(420,235);
  const origin={x:210,y:126};
  const battle=new HostileEncounter(world,'crypt',origin,{id:'thunder',waves:[['sentinel']],strength:1});
  const enemy=battle.snapshot.enemies[0];
  Object.assign(enemy,{x:244,y:142});
  const hp=enemy.hp;
  assert.equal(battle.shockwave(origin,thunder.effect.radius,thunder.effect.damage),1);
  assert.equal(enemy.hp,hp-thunder.effect.damage);
  assert.equal(battle.shockwave({x:36,y:116},thunder.effect.radius,thunder.effect.damage),0);
});

test('active and consumable controls are in the grips and the loadout is available offline', () => {
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  const html=read('../dist/index.html');
  assert.ok(html.indexOf('id="consume-item-btn"')<html.indexOf('id="gameplay-canvas"'));
  assert.ok(html.indexOf('id="active-relic-btn"')>html.indexOf('class="grip grip-right"'));
  const cache=read('../dist/sw.js');
  for(const path of ['run/loadout','scene/loadoutArt']){
    assert.ok(cache.includes(`./js/${path}.js`));
    assert.equal(read(`../js/${path}.js`),read(`../dist/js/${path}.js`));
  }
});
