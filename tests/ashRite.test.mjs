import assert from 'node:assert/strict';
import test from 'node:test';
import { AshRite, TWIN_LIGHT_SWITCH_SECONDS } from '../dist/js/run/ashRite.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

test('Runa’s paid revival survives restore and can revive only once before renewing',()=>{
  const {health}=createHeroSystems('fractured-runa',true);
  const rite=new AshRite();
  assert.equal(rite.revive(health),false);
  assert.ok(rite.arm(health));
  assert.equal(health.state.units,6);
  assert.equal(health.protection.cursed,2);
  assert.equal(rite.arm(health),false);
  health.hurt(8,'lethal-test');
  const restored=new AshRite();
  restored.restore(rite.save());
  assert.ok(restored.revive(health));
  assert.equal(health.state.units,3);
  assert.equal(health.protection.cursed,0);
  assert.equal(restored.save(),'spent');
  for(let frame=0;frame<122;frame++)health.step(1/120);
  health.hurt(3,'second-lethal-test');
  assert.equal(restored.revive(health),false);
  restored.restore();
  assert.ok(restored.ready);
  assert.equal(restored.arm(health),false);
});

test('the fractured twins maintain two positions, switch recovery, and the selected role on arrival',()=>{
  const {movement}=createHeroSystems('fractured-dagr',true);
  const world=makeRootvaultWorld(420,235);
  const one={x:120,y:120},two={x:145,y:120};
  movement.reset(two);
  assert.deepEqual(movement.switchBodies(world,one),two);
  assert.deepEqual(movement.save(),{resting:one,active:'echo',delay:TWIN_LIGHT_SWITCH_SECONDS});
  assert.equal(movement.switchBodies(world,two),undefined);
  movement.reset(one,movement.activeBody);
  assert.equal(movement.activeBody,'echo');
  assert.deepEqual(movement.switchBodies(world,two),one);
  assert.equal(movement.activeBody,'body');
});
