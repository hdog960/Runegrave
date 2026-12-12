import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FORM_TAGS } from '../dist/js/content/transformations.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { activeTransformations, countTransformations, airborneWorld, EmberWake } from '../dist/js/run/transformations.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { EmberTrial } from '../dist/js/health/emberTrial.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld, isPositionFree } from '../dist/js/physics/world.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { worldWithProp } from '../dist/js/run/chamberProps.js';

const dt=1/120;
const item=id=>RELIC_REGISTRY.require(id);

test('the three new forms change healing, Bone protection and Soulbolt targeting after restore',()=>{
  const acquire=(ids,hearts)=>{
    const gear=new FirstSoulInventory();
    ids.forEach(id=>gear.acquire(id,hearts));
    const resumed=new FirstSoulInventory();resumed.restore(gear.state);
    return resumed;
  };
  const roots=new MortalHearts(5);
  roots.hurt(5,'form-check');
  const rootsGear=acquire(['hearth-lintel','bog-needle','oath-briar'],roots);
  const missing=roots.state.units;
  rootsGear.roomCleared(roots);
  assert.deepEqual(rootsGear.transformations(),['rootkeeper']);
  assert.equal(roots.state.units,missing+2);
  const armor=new MortalHearts(3);
  const armorGear=acquire(['brokkr-temper','bellows-nail','iron-ekke'],armor);
  assert.deepEqual(armorGear.transformations(),['runic']);
  assert.deepEqual(armor.protection.bone,[]);
  armorGear.roomCleared(armor);
  assert.deepEqual(armor.protection.bone,[1]);
  const sight=new MortalHearts(3);
  assert.equal(acquire(['oracle-stave','prism-stem'],sight).projectileRules().homing,0);
  const sightGear=acquire(['oracle-stave','prism-stem','wraith-hook'],sight);
  assert.deepEqual(sightGear.transformations(),['allseeing']);
  assert.equal(sightGear.projectileRules().homing,1);
});

test('both transformation sets require three distinct canonical relics and survive inventory restore',()=>{
  for(const [id,tags] of Object.entries(FORM_TAGS))assert.deepEqual(item(id).forms,tags);
  const labeled=['ash-anchor','ember-torque','forge-chime','storm-feather','opal-seal','glimmer-horn'].map(item);
  assert.deepEqual(countTransformations([labeled[0],labeled[0],labeled[1]]),{muspel:2,valkyrie:0,norn:0,helbound:0,storm:0,rootkeeper:0,runic:0,allseeing:0,frostblood:0,gilded:0,threadbearer:0});
  assert.deepEqual(activeTransformations(labeled.slice(0,2)),[]);
  assert.deepEqual(activeTransformations(labeled.slice(0,3)),['muspel']);
  assert.deepEqual(activeTransformations(labeled.toReversed()),['muspel','valkyrie']);
  const inventory=new FirstSoulInventory(),restored=new FirstSoulInventory(),health=new MortalHearts();
  for(const relic of labeled)inventory.acquire(relic.id,health);
  restored.restore(inventory.state);
  assert.deepEqual(restored.transformations(),inventory.transformations());
  restored.reset();
  assert.deepEqual(restored.transformations(),[]);
});

test('a seeded campaign has reachable sets for both transformations before its final boss',()=>{
  const seed='form-8';
  const first=Object.values(createFloorGraph(seed).rooms).flatMap(room=>room.relic?[room.relic]:[]);
  const second=Object.values(createFloorGraph(seed,2).rooms).flatMap(room=>room.kind==='combat'&&room.relic?[room.relic]:[]);
  assert.deepEqual(activeTransformations([...first,...second]),['muspel','valkyrie']);
});

test('flight clears chamber stones and active ember pads while outer boundaries still hold',()=>{
  const base=makeChamberWorld('twin-plinths'),flight=airborneWorld(base);
  const stone=base.solids.find(solid=>solid.id.startsWith('chamber-stone:'));
  const point={x:stone.x+stone.width/2,y:stone.y+stone.height/2};
  assert.equal(isPositionFree(base,point),false);
  assert.ok(isPositionFree(flight,point));
  assert.equal(isPositionFree(flight,{x:base.minX-5,y:point.y}),false);
  const root=makeRootvaultWorld(420,235),hero={x:140,y:126};
  const grounded=new EmberTrial(root,hero,[]),lifted=new EmberTrial(root,hero,[]);
  const mortal=new MortalHearts(),protectedHero=new MortalHearts();
  for(let i=0;i<100;i++){
    grounded.step(dt,grounded.pads[0],mortal);
    lifted.step(dt,lifted.pads[0],protectedHero,true);
  }
  assert.equal(mortal.state.units,5);
  assert.equal(protectedHero.state.units,6);
});

test('an ember wake arms, applies Fire through real encounter damage once, then clears the tile',()=>{
  const world=makeRootvaultWorld(420,235),hero={x:130,y:132};
  const battle=new HostileEncounter(world,'crypt',hero,{id:'ember-wake',strength:1,waves:[['draugr']]});
  const enemy=battle.enemies[0];
  const point={x:enemy.x-14,y:enemy.y};
  const wake=new EmberWake(),initial=enemy.hp;
  const burn=spot=>battle.scorchWake(spot);
  wake.step(dt,point,true,burn);
  assert.equal(enemy.hp,initial);
  for(let i=0;i<35;i++)wake.step(dt,point,false,burn);
  assert.equal(enemy.hp,initial-1.25);
  assert.equal(enemy.elements.effects.fire.stacks,1);
  for(let i=0;i<145;i++)wake.step(dt,point,false,burn);
  assert.equal(enemy.hp,initial-1.25);
  assert.equal(wake.live.length,0);
});

test('flight follows live prop collision when a crate is destroyed',()=>{
  const world=makeRootvaultWorld(420,235),point={x:200,y:129};
  const crate={id:'breakable-flight',kind:'crate',point,radius:10,hp:4,maxHp:4};
  const flight=airborneWorld(worldWithProp(world,crate));
  assert.equal(isPositionFree(flight,point),false);
  crate.hp=0;
  assert.ok(isPositionFree(flight,point));
});

test('form definitions and art ship offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/transformations','run/transformations','scene/transformationArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
