import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { chamberHeart } from '../dist/js/health/heartPickups.js';

const outlastGrace=health=>{for(let i=0;i<120;i++)health.step(1/120);};

test('damage spends Spirit, Cursed, Bone fill, Bone shells, then Mortal health', () => {
  const health=new MortalHearts();
  health.grantProtection('spirit',2);
  health.grantProtection('cursed',2);
  health.grantProtection('bone',1);
  assert.equal(health.totalUnits,12);
  assert.equal(health.hurt(3,'first'), 'hurt');
  assert.deepEqual(health.protection,{spirit:0,cursed:1,bone:[1]});
  assert.equal(health.takeCurseRetaliation(),0);
  assert.equal(health.hurt(90,'grace'), 'blocked');
  outlastGrace(health);
  assert.equal(health.hurt(2,'second'), 'hurt');
  assert.deepEqual(health.protection,{spirit:0,cursed:0,bone:[0]});
  assert.equal(health.takeCurseRetaliation(),1);
  assert.equal(health.takeCurseRetaliation(),0);
  outlastGrace(health);
  assert.equal(health.hurt(2,'third'), 'hurt');
  assert.equal(health.state.units,5);
  assert.deepEqual(health.protection.bone,[]);
  assert.equal(health.heal(2),1);
  assert.equal(health.totalUnits,6);
});

test('normal healing fills existing shells, while balm only converts excess into capped Spirit', () => {
  const health=new MortalHearts();
  health.grantProtection('bone',1);
  assert.ok(health.canHeal);
  assert.equal(health.heal(5),1);
  assert.deepEqual(health.protection.bone,[2]);
  assert.ok(!health.canHeal);
  health.hurt(2,'shell fill');
  assert.equal(health.state.units,6);
  assert.deepEqual(health.protection.bone,[0]);
  assert.deepEqual(health.healWithOverflow(3),{healed:2,converted:1});
  assert.deepEqual(health.protection,{spirit:1,cursed:0,bone:[2]});
  assert.deepEqual(health.healWithOverflow(10),{healed:0,converted:7});
  assert.equal(health.protection.spirit,8);
  assert.deepEqual(health.healWithOverflow(3),{healed:0,converted:0});
});

test('lethal mixed-heart damage stays lethal and restart clears every shell and retaliation', () => {
  const health=new MortalHearts();
  health.grantProtection('spirit',2);
  assert.equal(health.grantProtection('cursed',100),6);
  for(let i=0;i<3;i++)assert.equal(health.grantProtection('bone',2),1);
  assert.equal(health.grantProtection('bone',2),0);
  assert.equal(health.hurt(25,'fatal'), 'dead');
  assert.equal(health.totalUnits,0);
  assert.equal(health.takeCurseRetaliation(),3);
  assert.deepEqual(health.healWithOverflow(3),{healed:0,converted:0});
  assert.equal(health.grantProtection('bone',2),0);
  health.reset();
  assert.equal(health.totalUnits,6);
  assert.deepEqual(health.protection,{spirit:0,cursed:0,bone:[]});
  assert.equal(health.takeCurseRetaliation(),0);
});

test('lost Cursed Hearts retaliate against nearby enemies using normal encounter damage', () => {
  const world=makeRootvaultWorld(420,235);
  const origin={x:210,y:126};
  const encounter=new HostileEncounter(world,'crypt',origin,{id:'curses',waves:[['draugr','sentinel']],strength:1});
  const [near,far]=encounter.snapshot.enemies;
  Object.assign(near,{x:244,y:142});
  Object.assign(far,{x:350,y:117});
  const health=new MortalHearts();
  health.grantProtection('cursed',2);
  health.hurt(2,'enemy:draugr');
  const nearBefore=near.hp,farBefore=far.hp;
  assert.equal(encounter.cursePulse(origin,health.takeCurseRetaliation()),1);
  assert.equal(near.hp,nearBefore-2);
  assert.equal(far.hp,farBefore);
  assert.equal(health.state.units,6);
});

test('each typed heart has a reachable chamber reward and the protection readout is in the exterior grip', () => {
  assert.deepEqual([2,3,4,6].map(depth=>chamberHeart(depth).kind),['spirit','bone','cursed','balm']);
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.ok(html.indexOf('data-protection-readout')<html.indexOf('</aside>'));
  const cache=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  assert.ok(cache.includes('./js/health/protection.js')&&cache.includes('./js/health/heartPickups.js'));
});
