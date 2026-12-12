import test from 'node:test';
import assert from 'node:assert/strict';
import { SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

const dt=1/120;
const origin={x:96,y:105};
const aim={x:1,y:0};
const world={...makeRootvaultWorld(420,285),solids:[]};

test('hero rules constrain inventory and healing without affecting the standard kit or First Soul',()=>{
  const rules={relicCapacity:1,recovery:'ritual-only'};
  const limited=createHeroSystems('eira',true,undefined,rules);
  const usual=createHeroSystems('eira',true);
  const comparison=createHeroSystems('eira',false,undefined,rules);
  for(const hero of [limited,usual,comparison]){
    hero.health.hurt(2,'arena-hit');
    assert.ok(hero.inventory.acquire('ash-anchor',hero.health));
  }
  assert.equal(limited.inventory.hasRelicSpace,false);
  assert.equal(limited.inventory.acquire('storm-feather',limited.health),false);
  assert.equal(limited.health.canHeal,false);
  assert.deepEqual(limited.health.healWithOverflow(2),{healed:0,converted:0});
  assert.equal(limited.health.heal(2,'ritual'),2);
  for(const hero of [usual,comparison]){
    assert.ok(hero.inventory.acquire('storm-feather',hero.health));
    assert.equal(hero.health.heal(2),2);
  }
  assert.equal(comparison.definition.short,'Vargr');
  assert.throws(()=>limited.inventory.restore(usual.inventory.state),/Invalid saved inventory/);
  assert.deepEqual(limited.inventory.state.relics,['ash-anchor']);
});

test('a precision kit fires only on a release inside its armed timing window',()=>{
  const kit=createHeroSystems('skadi',true,undefined,{releaseWindow:{opens:.3,closes:.5,multiplier:2}});
  const combat=new SoulboltCombat(world,origin,false);
  kit.configureCombat(combat);
  for(const [held,want] of [[24,0],[36,1],[120,1],[48,2]]){
    for(let tick=0;tick<held;tick++)combat.update(dt,origin,aim,true);
    combat.update(dt,origin,aim,false);
    assert.equal(combat.state.shots,want);
  }
});

test('a second body holds its coordinates during movement and restores its switch cooldown',()=>{
  const overrides={twinBodies:{switchSeconds:.3}};
  const twin=createHeroSystems('nott',true,undefined,overrides).movement;
  const echo={x:180,y:115};
  twin.reset(echo);
  assert.deepEqual(twin.switchBodies(world,origin),echo);
  const moved=twin.step(world,echo,{x:60,y:0},dt);
  assert.ok(moved.x>echo.x);
  assert.equal(twin.switchBodies(world,moved),undefined);
  const snapshot=twin.save();
  const clone=createHeroSystems('nott',true,undefined,overrides).movement;
  assert.ok(clone.restore(world,snapshot));
  assert.deepEqual(clone.save(),snapshot);
  assert.equal(clone.restore(world,{...snapshot,resting:{x:-100,y:20}}),false);
  const standard=createHeroSystems('nott',true).movement;
  assert.equal(standard.restore(world,snapshot),false);
  for(let tick=0;tick<38;tick++)clone.step(world,moved,{x:0,y:0},dt);
  assert.deepEqual(clone.switchBodies(world,moved),origin);
});

test('revival can be changed per kit and remains one-use across restoration',()=>{
  const kit=createHeroSystems('eira',true,undefined,{revival:{units:4,seconds:3}});
  kit.health.hurt(10,'arena-hit');
  assert.ok(kit.tactics.revive(kit.health));
  assert.equal(kit.health.state.units,4);
  assert.equal(kit.revivalSeconds,3);
  const restored=createHeroSystems('eira',true,undefined,{revival:{units:4,seconds:3}});
  restored.restore({health:kit.health.exportSave(),inventory:kit.inventory.state,tactics:kit.tactics.exportSave()});
  for(let tick=0;tick<180;tick++)restored.health.step(dt);
  restored.health.hurt(4,'arena-hit');
  assert.equal(restored.tactics.revive(restored.health),false);
  const comparison=createHeroSystems('runa',false);
  comparison.health.hurt(20,'arena-hit');
  assert.equal(comparison.tactics.revive(comparison.health),false);
});
