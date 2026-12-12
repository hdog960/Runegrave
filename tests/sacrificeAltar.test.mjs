import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARACTER_CATALOG, grantCharacterProtection } from '../dist/js/content/characters.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { campaignFloorSeed } from '../dist/js/run/campaign.js';
import { createFloorGraph, FLOOR_GENERATION, isBattleRoom } from '../dist/js/run/floorGraph.js';
import { floorChartNodes } from '../dist/js/platform/floorChart.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { hasOathPortal, quoteSacrifice, SACRIFICE_LIMIT } from '../dist/js/run/sacrificeAltar.js';

test('the altar escalates its offers and waits for the battle that settles its oath',()=>{
  const first=quoteSacrifice(0,6,false,false);
  assert.deepEqual(first,{ok:true,uses:1,cost:1,silver:8,relic:false,debt:false,portal:false});
  const second=quoteSacrifice(first.uses,5,false,false);
  assert.deepEqual(second,{ok:true,uses:2,cost:2,silver:0,relic:true,debt:true,portal:false});
  assert.equal(quoteSacrifice(second.uses,6,true,true).ok,false);
  assert.equal(quoteSacrifice(second.uses,3,false,true).ok,false);
  const ending=quoteSacrifice(second.uses,4,false,true);
  assert.deepEqual(ending,{ok:true,uses:3,cost:3,silver:0,relic:false,debt:false,portal:true});
  assert.equal(quoteSacrifice(second.uses,4,false,false).silver,12);
  assert.equal(quoteSacrifice(SACRIFICE_LIMIT,6,false,true).ok,false);
});

test('a sacrifice spends mortal health without taking an extra container or touching protection',()=>{
  for(const hero of Object.values(CHARACTER_CATALOG)){
    const hearts=new MortalHearts(hero.hearts);
    grantCharacterProtection(hero,hearts);
    const shields=hearts.protection;
    assert.equal(hearts.offerMortalHearts(hearts.state.units-1),true);
    assert.equal(hearts.state.units,1);
    assert.equal(hearts.state.containers,hero.hearts);
    assert.equal(hearts.state.hits,0);
    assert.deepEqual(hearts.protection,shields);
    assert.equal(hearts.offerMortalHearts(1),false);
    const reopened=new MortalHearts();
    reopened.restore(hearts.exportSave());
    assert.deepEqual(reopened.exportSave(),hearts.exportSave());
  }
});

test('rare altar portals use a separate deterministic four-way draw',()=>{
  const appearances=[];
  for(let index=0;index<256;index++){
    const seed=`altar-${index}`;
    const open=hasOathPortal(rngStream(seed,'sacrifice:portal'));
    appearances.push(open);
    assert.equal(hasOathPortal(rngStream(seed,'sacrifice:portal')),open);
  }
  assert.ok(appearances.filter(Boolean).length>32);
  assert.ok(appearances.filter(Boolean).length<96);
});

test('eligible floors add an altar with room for the seeded portal, leaving the existing room contents intact',()=>{
  for(let index=0;index<500;index++)for(const number of [1,2]){
    const seed=`altar-layout-${index}`;
    const floor=createFloorGraph(seed,number,undefined,9);
    const old=createFloorGraph(seed,number,undefined,8);
    const rooms=Object.values(floor.rooms);
    const altars=rooms.filter(room=>room.kind==='altar');
    const portals=rooms.filter(room=>room.kind==='oath-arena');
    assert.equal(altars.length,1);
    const [altar]=altars;
    const roll=hasOathPortal(rngStream(campaignFloorSeed(seed,number,FLOOR_GENERATION),'sacrifice:portal'));
    assert.equal(portals.length,Number(roll));
    for(const oldRoom of Object.values(old.rooms)){
      const {doors,...current}=floor.rooms[oldRoom.id];
      const preserved=Object.fromEntries(Object.entries(doors).filter(([,target])=>target!==altar.id));
      assert.deepEqual({...current,doors:preserved},oldRoom);
    }
    if(!roll)continue;
    const [portal]=portals;
    assert.deepEqual(Object.values(portal.doors),[altar.id]);
    assert.ok(Object.values(altar.doors).includes(portal.id));
    assert.ok(isBattleRoom(portal));
    assert.equal(portal.boss,'stone-witness');
    assert.equal(portal.offerPool,'altar-oath-prize');
    assert.deepEqual(RELIC_REGISTRY.forPool(portal.offerPool).map(relic=>relic.id),['witness-seal']);
    assert.ok(!floorChartNodes(floor,altar.id,new Set([altar.id]),new Set(),true).some(node=>node.room.id===portal.id));
    assert.ok(floorChartNodes(floor,altar.id,new Set([altar.id]),new Set([portal.id]),true).some(node=>node.room.id===portal.id));
  }
});

test('a checkpoint restores the delayed payment and only permits a portal opened by the completed altar',()=>{
  const seed='oath-11',floor=createFloorGraph(seed);
  const altar=Object.values(floor.rooms).find(room=>room.kind==='altar');
  const portal=Object.values(floor.rooms).find(room=>room.kind==='oath-arena');
  const actor={x:190,y:116};
  const station=uses=>({...actor,id:`${altar.id}:station:sacrifice`,kind:'station',amount:1,collected:uses===3,
    station:{action:'sacrifice',uses}});
  const snapshot={attempt:'oath-checkpoint',seed,room:altar.id,generation:FLOOR_GENERATION,outcome:'running',actor,world:{x:420,y:235},
    health:new MortalHearts(3).exportSave(),inventory:{silver:8,heartsRestored:0,relics:['flint-of-valour']},
    oathDebt:true,supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[altar.id,[station(2)]]],
    currentDrops:[station(2)],propHp:[],chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot)?.oathDebt,true);
  assert.equal(parseRunSnapshot({...snapshot,generation:8}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,revealed:[portal.id]}),undefined);
  const open={...snapshot,oathDebt:undefined,revealed:[portal.id],cleared:[[altar.id,[station(3)]]],currentDrops:[station(3)]};
  assert.deepEqual(parseRunSnapshot(open)?.revealed,[portal.id]);
  assert.equal(parseRunSnapshot({...open,currentDrops:snapshot.currentDrops}),undefined);
});
