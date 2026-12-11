import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brewIdentity, CONSUMABLES, consumablePresentation, drawConsumable } from '../dist/js/run/consumables.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { RunLoadout } from '../dist/js/run/loadout.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { CHESTS, chestConsumable, treasureChest } from '../dist/js/run/supplies.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

test('mysterious brews reveal a reproducible seed-specific identity only once learned',()=>{
  const colors=['blue-brew','amber-brew','violet-brew'],assignments=new Set();
  for(let i=0;i<100;i++){
    const seed=`brews-${i}`,identities=colors.map(color=>brewIdentity(seed,color).effect);
    assert.equal(new Set(identities).size,3);
    assignments.add(identities.join(':'));
    for(const color of colors){
      const hidden=consumablePresentation(color,seed,new Set());
      assert.equal(hidden.name,`Mysterious ${CONSUMABLES[color].name}`);
      assert.equal(hidden.title,'Its effect is revealed when you drink it.');
      const identified=consumablePresentation(color,seed,new Set([color]));
      assert.ok(identified.name.includes(brewIdentity(seed,color).name));
      assert.equal(identified.title,brewIdentity(seed,color).description);
    }
  }
  assert.equal(assignments.size,6);
});

test('typed chests use bounded pools and rare scrolls draw less often than common runes',()=>{
  assert.equal(treasureChest('combat',1),'rune');
  assert.equal(treasureChest('combat',3),'apothecary');
  assert.equal(treasureChest('secret',6),'saga');
  assert.equal(CHESTS.rune.key,false);
  assert.equal(CHESTS.apothecary.key,false);
  assert.equal(CHESTS.saga.key,true);
  const seen=new Set();
  let rare=0;
  for(let i=0;i<500;i++){
    const seed=`saga-draw-${i}`,chest='4,1:treasure';
    const offer=chestConsumable('saga',seed,chest);
    assert.equal(offer,chestConsumable('saga',seed,chest));
    assert.ok(CHESTS.saga.items.includes(offer));
    seen.add(offer);
    if(drawConsumable(seed,'fixed',['shelter-rune','renewal-scroll'])==='renewal-scroll')rare++;
  }
  assert.deepEqual(seen,new Set(CHESTS.saga.items));
  assert.ok(rare>=16&&rare<=108,rare);
  assert.equal(chestConsumable('iron','saga-draw-0','4,1:treasure'),undefined);
});

test('one-use gear and brew knowledge validate across saves while legacy saves still load',()=>{
  const seed='consumable-save',floor=createFloorGraph(seed);
  const snapshot={attempt:'brew-1',seed,room:floor.start,outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},
    health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{consumable:{slot:'consumable',id:'violet-brew'}},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    knownBrews:['violet-brew','amber-brew'],chamberSeconds:0,chamberContacts:0};
  assert.deepEqual(parseRunSnapshot(snapshot).knownBrews,snapshot.knownBrews);
  assert.ok(parseRunSnapshot({...snapshot,knownBrews:undefined}));
  assert.equal(parseRunSnapshot({...snapshot,knownBrews:['violet-brew','violet-brew']}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,knownBrews:['shelter-rune']}),undefined);
  const gear=new RunLoadout();
  gear.restore(snapshot.loadout);
  assert.equal(gear.consumableEffect.effect,'brew');
  gear.clearConsumable();
  assert.equal(gear.consumableEffect,undefined);
  gear.equip({slot:'active',id:'ward-knot',charge:0});
  assert.ok(gear.refill());
  assert.ok(gear.activeReady);
  assert.equal(gear.refill(),false);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  assert.equal(read('../dist/js/run/consumables.js'),read('../js/run/consumables.js'));
  assert.ok(read('../dist/sw.js').includes('./js/run/consumables.js'));
});
