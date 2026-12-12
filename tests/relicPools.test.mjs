import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELIC_REGISTRY, RELIC_SOURCES } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { drawRelicFromPool, eligibleRelics, matchesRoomOffer, relicOfferPrice, relicPoolWeight } from '../dist/js/run/relicPools.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

const context={floor:2,character:'wayfarer',veteran:false,owned:[]};

test('independent relic pools appear in eligible locations',()=>{
  assert.equal(RELIC_REGISTRY.items.length+RELIC_REGISTRY.activeItems.length,185);
  assert.equal(new Set(RELIC_SOURCES.flatMap(source=>RELIC_REGISTRY.forPool(source))).size,134);
  for(let i=0;i<400;i++){
    for(const number of [1,2]){
      const floor=createFloorGraph(`sources-${i}`,number);
      const rooms=Object.values(floor.rooms);
      for(const kind of ['shop','shrine']){
        const matches=rooms.filter(room=>room.kind===kind);
        assert.equal(matches.length,1);
        const [venue]=matches;
        assert.equal(Object.keys(venue.doors).length,1);
        const [host]=Object.values(venue.doors);
        assert.equal(floor.rooms[host].kind,'combat');
        assert.ok(Object.values(floor.rooms[host].doors).includes(venue.id));
      }
      const expected=['boss','gauntlet','miniboss','secret','shop','treasure',number===1?'divine':'covenant'];
      if(number===2)expected.push('specialty');
      assert.deepEqual(rooms.flatMap(room=>room.relicSource?[room.relicSource]:[]).sort(),expected.sort());
      for(const room of rooms)assert.equal(room.offerPool,room.relicSource);
    }
  }
});

test('a room can validate offers from a different pool while retaining its shrine price',()=>{
  const room={relicSource:'covenant',offerPool:'hel-hoard'};
  const relic=drawRelicFromPool(room.offerPool,context,rngStream('offer-audit','shrine'));
  assert.ok(relic.pools.includes('hel-hoard'));
  const offer={source:room.relicSource,price:6+relic.quality*3};
  assert.ok(matchesRoomOffer(room,relic,offer));
  assert.equal(matchesRoomOffer(room,relic,{...offer,price:0}),false);
  assert.equal(matchesRoomOffer(room,relic,{source:'treasure',price:0}),false);
  assert.equal(matchesRoomOffer({...room,offerPool:'covenant'},relic,offer),false);
});

test('quality, character rules, permanent unlocks, ownership, and exclusion groups affect draws',()=>{
  const ids=list=>list.map(item=>item.id);
  assert.deepEqual(ids(eligibleRelics('specialty',context)).filter(id=>['hearth-ember','veterans-trinket'].includes(id)),[]);
  assert.deepEqual(ids(eligibleRelics('specialty',{...context,character:'eira',veteran:true}))
    .filter(id=>['hearth-ember','veterans-trinket'].includes(id)),['hearth-ember','veterans-trinket']);
  assert.ok(!ids(eligibleRelics('boss',{...context,floor:1})).includes('vow-shard'));
  assert.ok(!ids(eligibleRelics('divine',{...context,owned:['mourner-vow']})).includes('dawn-votive'));
  assert.equal(drawRelicFromPool('secret',{...context,owned:RELIC_REGISTRY.forPool('secret').map(relic=>relic.id)},rngStream('replay','secret')),undefined);
  const guardian=RELIC_REGISTRY.require('guardian-torc'),rare=RELIC_REGISTRY.require('vow-shard');
  assert.ok(relicPoolWeight(guardian)>relicPoolWeight(rare));
  const counts=new Map();
  for(let i=0;i<800;i++){
    const rng=rngStream(`source-${i}`,'boss');
    const prize=drawRelicFromPool('boss',context,rng);
    counts.set(prize.id,(counts.get(prize.id)??0)+1);
  }
  assert.equal(counts.size,RELIC_REGISTRY.forPool('boss').length);
  assert.ok(counts.get(guardian.id)>counts.get(rare.id)*3);
});

test('a price depletes silver exactly once and cannot underflow',()=>{
  const health=new MortalHearts(),inventory=new FirstSoulInventory();
  const relic=RELIC_REGISTRY.require('bright-skein');
  const price=relicOfferPrice('shop',relic);
  assert.equal(inventory.spendSilver(price),false);
  assert.equal(inventory.state.silver,0);
  inventory.collectSilver(price+3);
  assert.ok(inventory.spendSilver(price));
  assert.ok(inventory.acquire(relic.id,health));
  assert.equal(inventory.state.silver,3);
  assert.ok(!eligibleRelics('shop',{...context,owned:inventory.state.relics}).includes(relic));
  assert.equal(inventory.spendSilver(price),false);
});

test('a saved pedestal must use its room’s eligible source, canonical effect, and price',()=>{
  const seed='offer-save';
  const floor=createFloorGraph(seed);
  const room=Object.values(floor.rooms).find(room=>room.kind==='shop');
  const relic=RELIC_REGISTRY.require('bright-skein');
  const actor={x:188,y:123};
  const drop={...actor,id:'shop-offer',kind:'relic',amount:1,collected:false,relic:{id:relic.id},
    offer:{source:'shop',price:relicOfferPrice('shop',relic)}};
  const snapshot={attempt:'offer-1',seed,room:room.id,outcome:'running',actor,world:{x:420,y:235},veteran:true,
    health:new MortalHearts().exportSave(),inventory:{silver:25,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room.id,[drop]]],currentDrops:[drop],propHp:[],
    chamberSeconds:0,chamberContacts:0};
  const canonical=parseRunSnapshot(snapshot);
  assert.equal(canonical.currentDrops[0].relic,relic);
  assert.deepEqual(canonical.cleared[0][1][0].offer,drop.offer);
  assert.equal(parseRunSnapshot({...snapshot,room:floor.start}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[{...drop,offer:{...drop.offer,price:0}}]}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[{...drop,relic:{id:'eir-palm'}}]}),undefined);
  const saved=canonical.currentDrops[0];
  saved.collected=true;
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[saved]}).currentDrops[0].collected,true);
});

test('source relics and draw policy ship in the static and offline builds',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/sourceRelics','run/relicPools']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
