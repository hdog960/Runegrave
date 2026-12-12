import assert from 'node:assert/strict';
import test from 'node:test';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { floorChartNodes } from '../dist/js/platform/floorChart.js';
import { campaignFloorSeed } from '../dist/js/run/campaign.js';
import { quoteStation, roomStations } from '../dist/js/run/economy.js';
import { createFloorGraph, FLOOR_GENERATION, isCrackedChamber } from '../dist/js/run/floorGraph.js';
import { drawRareRoom, RARE_ROOM_IDS, RARE_ROOMS, runeOrder } from '../dist/js/run/rareRooms.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('the rare roll is independent and preserves existing rooms while giving every chamber a connected route',()=>{
  const seen=new Set(),orders=new Set();
  let draws=0;
  for(let index=0;index<400;index++)for(const number of [1,2,3]){
    const seed=`rare-replay-${index}`;
    const floor=createFloorGraph(seed,number,undefined,11);
    const old=createFloorGraph(seed,number,undefined,10);
    const rare=Object.values(floor.rooms).find(room=>room.rare);
    assert.equal(rare?.rare,drawRareRoom(campaignFloorSeed(seed,number,11)));
    for(const prior of Object.values(old.rooms)){
      const {doors,...room}=floor.rooms[prior.id];
      assert.deepEqual({...room,doors:Object.fromEntries(Object.entries(doors).filter(([,id])=>id!==rare?.id))},prior);
    }
    if(!rare)continue;
    draws++;
    seen.add(rare.rare);
    if(rare.rare==='reversal')orders.add(runeOrder(Boolean(rare.reverseRunes))[0]);
    const [hostId]=Object.values(rare.doors);
    const host=floor.rooms[hostId];
    assert.ok(Object.values(host.doors).includes(rare.id));
    assert.equal(rare.geometry,RARE_ROOMS[rare.rare].geometry);
    const visited=new Set([hostId]);
    const apparent=visible=>floorChartNodes(floor,hostId,visited,visible,true).some(node=>node.room.id===rare.id);
    assert.equal(apparent(new Set()),!isCrackedChamber(rare));
    assert.equal(apparent(new Set([rare.id])),true);
  }
  assert.deepEqual(seen,new Set(RARE_ROOM_IDS.slice(0,4)));
  assert.equal(orders.size,2);
  assert.ok(draws>=230&&draws<=390);
});

test('Wyrd rerolls cost six silver, while pressure runes are movement-only',()=>{
  const wallet={silver:6,key:0,bomb:0,donated:0};
  const roll=rngStream('room-puzzle','quote');
  const station={action:'wyrd-reroll',uses:0};
  const quote=quoteStation(station,wallet,roll);
  assert.ok(quote.ok);
  assert.equal(quote.price,6);
  assert.equal(quoteStation(station,{...wallet,silver:5},roll).ok,false);
  assert.equal(quoteStation({...station,uses:1},wallet,roll).ok,false);
  assert.equal(quoteStation({action:'sun-plate',uses:0},wallet,roll).ok,false);
  assert.equal(quoteStation({action:'moon-plate',uses:0},wallet,roll).ok,false);
  assert.equal(RELIC_REGISTRY.forPool('wyrd-stock').length,3);
  assert.equal(RELIC_REGISTRY.forPool('veiled-stock').length,2);
});

function checkpoint(seed,kind){
  const floor=createFloorGraph(seed);
  const room=Object.values(floor.rooms).find(area=>area.rare===kind);
  const actor={x:180,y:109};
  return {room,floor,snapshot:{attempt:'rare-room-test',seed,room:room.id,generation:FLOOR_GENERATION,outcome:'running',actor,
    world:{x:420,y:235},health:new MortalHearts(3).exportSave(),inventory:{silver:12,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:1},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    chamberSeconds:0,chamberContacts:0}};
}

test('a rare chamber checkpoint preserves a partial rune sequence and keeps concealed rooms gated',()=>{
  const {room,snapshot}=checkpoint('rare-126','reversal');
  const [first,second]=runeOrder(Boolean(room.reverseRunes));
  assert.deepEqual(new Set(roomStations(room)),new Set([first,second]));
  const drop=(action,used)=>({id:`${room.id}:station:${action}`,kind:'station',station:{action,uses:Number(used)},
    collected:used,x:130,y:120,amount:1});
  const partial=[drop(first,true),drop(second,false)];
  const saved={...snapshot,currentDrops:partial,cleared:[[room.id,partial]]};
  assert.equal(parseRunSnapshot(saved)?.currentDrops[0].collected,true);
  assert.equal(parseRunSnapshot({...saved,currentDrops:[drop(first,false),drop(second,true)]}),undefined);
  const crawl=checkpoint('rare-68','crawlspace');
  assert.equal(parseRunSnapshot(crawl.snapshot),undefined);
  assert.equal(parseRunSnapshot({...crawl.snapshot,revealed:[crawl.room.id]})?.room,crawl.room.id);
});
