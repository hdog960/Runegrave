import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHESTS, RunSupplies, chamberSupplies } from '../dist/js/run/supplies.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { RUNE_BOMB_DAMAGE, withinRuneBlast } from '../dist/js/combat/runeBomb.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';

const combat=(depth)=>chamberSupplies('combat',depth);

test('keys and bombs cannot underflow, are capped, and reset with a new run', () => {
  const bag=new RunSupplies();
  assert.equal(bag.spend('key'),false);
  assert.equal(bag.collect('key',2),2);
  assert.equal(bag.spend('key'),true);
  assert.equal(bag.collect('bomb',98),98);
  assert.equal(bag.collect('bomb',2),1);
  assert.equal(bag.collect('bomb',2),0);
  for (const invalid of [-1,0,1.2,Infinity,100]) assert.throws(()=>bag.collect('key',invalid),RangeError);
  assert.deepEqual(bag.state,{keys:1,bombs:99});
  bag.reset();
  assert.deepEqual(bag.state,{keys:0,bombs:0});
});

test('key drops are reachable before the hoard and leave an extra key for the iron chest', () => {
  for(let i=0;i<500;i++){
    const graph=createFloorGraph(`supplies-${i}`);
    const treasure=Object.values(graph.rooms).find(room=>room.kind==='treasure');
    const depths=Object.values(graph.rooms).filter(room=>room.kind==='combat').map(room=>room.depth).sort((a,b)=>a-b);
    const availableBeforeHoard=depths.filter(depth=>depth<=treasure.depth).flatMap(combat);
    assert.ok(availableBeforeHoard.some(reward=>reward.kind==='key'));
    assert.equal(depths.filter(depth=>depth<=5).flatMap(combat).filter(reward=>reward.kind==='key').length,2);
  }
  assert.equal(CHESTS.wooden.key,false);
  assert.equal(CHESTS.iron.key,true);
  assert.equal(CHESTS.gilded.key,false);
  assert.ok(CHESTS.gilded.contents.some(reward=>reward.kind==='heart'&&reward.amount===3));
});

test('a bomb hits only in-range enemies along free floor and uses normal encounter damage', () => {
  const base=makeRootvaultWorld(420,235);
  const world={...base,solids:[...base.solids,{id:'cover',kind:'box',x:217,y:128,width:10,height:51}]};
  const origin={x:192,y:150};
  const encounter=new HostileEncounter(world,'crypt',{x:150,y:101},{id:'bomb-range',waves:[['draugr','sentinel','wisp']],strength:1});
  const [visible,covered,far]=encounter.snapshot.enemies;
  Object.assign(visible,{x:184,y:157});
  Object.assign(covered,{x:245,y:150});
  Object.assign(far,{x:309,y:167});
  assert.ok(withinRuneBlast(world,origin,visible));
  assert.ok(!withinRuneBlast(world,origin,covered));
  assert.ok(!withinRuneBlast(world,origin,far));
  const hp=visible.hp;
  assert.equal(encounter.blast(origin),1);
  assert.equal(visible.hp,Math.max(0,hp-RUNE_BOMB_DAMAGE));
  assert.equal(encounter.snapshot.kills,1);
  assert.equal(encounter.blast(origin),0);
});

test('resources and actions have exterior UI and every dependency is precached', () => {
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  const html=read('../dist/index.html');
  const canvas=html.indexOf('id="gameplay-canvas"');
  assert.ok(html.indexOf('id="rune-bomb-btn"')<canvas);
  assert.ok(html.indexOf('data-key-count')<canvas);
  assert.ok(html.indexOf('id="use-supply-btn"')>html.indexOf('class="grip grip-right"'));
  const cache=read('../dist/sw.js');
  for(const path of ['run/supplies','combat/runeBomb','scene/supplyArt']){
    assert.ok(cache.includes(`./js/${path}.js`));
    assert.equal(read(`../js/${path}.js`),read(`../dist/js/${path}.js`));
  }
});
