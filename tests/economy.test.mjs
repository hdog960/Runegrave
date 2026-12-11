import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { quoteStation, shopPrice, stationsFor, STATION_TERMS } from '../dist/js/run/economy.js';
import { rngStream } from '../dist/js/core/rng.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

const wallet={silver:30,key:1,bomb:1,donated:0};
const quote=(action,uses=0,override={},roll=0)=>quoteStation({action,uses},{...wallet,...override},{int:()=>roll});

test('seeded merchant quotes span the full price adjustment and honor donations',()=>{
  const variations=new Set();
  for(let i=0;i<100;i++){
    const floor=createFloorGraph(`merchant-${i}`);
    const shop=Object.values(floor.rooms).find(room=>room.kind==='shop');
    variations.add(shop.shopAdjustment);
    assert.equal(shopPrice(18,shop.shopAdjustment,10),shopPrice(18,shop.shopAdjustment,5)-3);
  }
  assert.deepEqual(variations,new Set([-2,-1,0,1,2]));
  assert.equal(shopPrice(2,-2,15),1);
  assert.deepEqual(stationsFor('shop'),['restock','exchange']);
  assert.deepEqual(stationsFor('divine'),['donation']);
  assert.deepEqual(stationsFor('secret'),['beggar']);
  assert.deepEqual(stationsFor('covenant'),['bronze','iron']);
});

test('every station quotes costs, benefits, and blocked transactions before charging anything',()=>{
  assert.equal(quote('restock').price,5);
  assert.equal(quote('restock',1).ok,false);
  assert.equal(quote('restock',0,{silver:4}).ok,false);
  const exchange=quote('exchange');
  assert.deepEqual([exchange.currency,exchange.price,exchange.keys],['bomb',1,1]);
  assert.equal(quote('exchange',0,{key:99}).ok,false);
  assert.equal(quote('exchange',0,{bomb:0}).ok,false);
  const beggar=quote('beggar');
  assert.deepEqual([beggar.currency,beggar.price,beggar.silver,beggar.healing],['key',1,7,2]);
  assert.equal(quote('beggar',0,{key:0}).ok,false);
  const donation=quote('donation');
  assert.deepEqual([donation.currency,donation.price,donation.donated],['silver',5,5]);
  assert.equal(quote('donation',0,{donated:15}).ok,false);
  assert.equal(quote('donation',3).ok,false);
});

test('both rune draws have reproducible independent outcomes and exact costs and payouts',()=>{
  for(const [action,price,payout,odds] of [['bronze',6,12,2],['iron',9,27,3]]){
    const count=new Set();
    for(let i=0;i<100;i++){
      const result=quoteStation({action,uses:1},wallet,rngStream(`draw-${i}`,action));
      assert.deepEqual(quoteStation({action,uses:1},wallet,rngStream(`draw-${i}`,action)),result);
      assert.equal(result.price,price);
      assert.equal(result.uses,2);
      count.add(result.silver);
    }
    assert.deepEqual(count,new Set([0,payout]));
    assert.equal(STATION_TERMS[action].odds,odds);
    assert.equal(quote(action,2).ok,false);
    assert.equal(quote(action,0,{silver:price-1}).ok,false);
  }
  const inventory=new FirstSoulInventory(),health=new MortalHearts();
  inventory.acquire('raven-hoard',health);
  inventory.awardSilver(12);
  assert.equal(inventory.state.silver,12);
  assert.equal(inventory.collectSilver(2),5);
});

test('station use counts and donations round-trip and exhausted stock stays exhausted',()=>{
  const seed='economy-save',floor=createFloorGraph(seed,2);
  const room=Object.values(floor.rooms).find(room=>room.kind==='shrine');
  const actor={x:188,y:123};
  const drop={...actor,id:`${room.id}:station:bronze`,kind:'station',amount:1,collected:true,station:{action:'bronze',uses:2}};
  const snapshot={attempt:'char-9',seed,room:room.id,floorNumber:2,outcome:'running',actor,world:{x:420,y:235},donated:10,
    health:new MortalHearts().exportSave(),inventory:{silver:15,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
    loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room.id,[drop]]],currentDrops:[drop],propHp:[],
    chamberSeconds:0,chamberContacts:0};
  const restored=parseRunSnapshot(JSON.parse(JSON.stringify(snapshot)));
  assert.equal(restored.donated,10);
  assert.deepEqual(restored.currentDrops,[drop]);
  assert.equal(parseRunSnapshot({...snapshot,donated:18}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[{...drop,collected:false}]}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[drop,{...drop,id:'duplicate-station'}]}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,room:floor.start}),undefined);
  const path='../dist/js/run/economy.js';
  const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
  assert.equal(read(path),read('../js/run/economy.js'));
  assert.ok(read('../dist/sw.js').includes('./js/run/economy.js'));
});
