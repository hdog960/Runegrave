import assert from 'node:assert/strict';
import test from 'node:test';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { rngStream } from '../dist/js/core/rng.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { stationsFor } from '../dist/js/run/economy.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { patronTerms, quotePatron } from '../dist/js/run/patrons.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const wallet={silver:15,donated:0,mortalContainers:3};
const oath={patron:'jotunn',progress:1,entryHits:0};

test('the patrons compete, donation changes divine odds, and only eligible vows quote a cost',()=>{
  const draw={int:()=>2};
  assert.equal(quotePatron('divine-vow',{...wallet,silver:7},draw).ok,false);
  assert.equal(quotePatron('jotunn-pledge',{...wallet,mortalContainers:1},draw).ok,false);
  assert.equal(quotePatron('divine-vow',wallet,draw,oath).ok,false);
  assert.equal(quotePatron('jotunn-pledge',wallet,draw,oath).ok,false);
  const unpaid=quotePatron('divine-vow',wallet,draw);
  assert.deepEqual(unpaid,{ok:true,patron:'divine',pool:'divine-favor',silver:8,container:false,win:false});
  assert.equal(quotePatron('divine-vow',{...wallet,donated:5},draw).win,true);
  assert.match(patronTerms('divine-vow',0),/2 IN 3/);
  assert.match(patronTerms('divine-vow',5),/RELIC GUARANTEED/);
  const results=new Set();
  for(let index=0;index<120;index++){
    const seed=`patron-roll-${index}`;
    const quote=quotePatron('divine-vow',wallet,rngStream(seed,'shrine'));
    results.add(quote.win);
    assert.deepEqual(quotePatron('divine-vow',wallet,rngStream(seed,'shrine')),quote);
  }
  assert.deepEqual(results,new Set([true,false]));
  assert.deepEqual(quotePatron('jotunn-pledge',wallet,draw),{ok:true,patron:'jotunn',pool:'jotunn-covenant',silver:0,container:true,win:true});
});

test('patrons draw from disjoint stock and campaign shrine choices preserve legacy rooms',()=>{
  const divine=RELIC_REGISTRY.forPool('divine-favor');
  const jotunn=RELIC_REGISTRY.forPool('jotunn-covenant');
  assert.equal(divine.length,3);
  assert.equal(jotunn.length,3);
  assert.ok(divine.every(relic=>!jotunn.some(item=>item.id===relic.id)&&relic.pools.length===1));
  assert.ok(jotunn.every(relic=>relic.pools.length===1));
  const shrine=floor=>Object.values(floor.rooms).find(room=>room.kind==='shrine');
  const old=shrine(createFloorGraph('vows',1,undefined,7));
  const current=shrine(createFloorGraph('vows',1));
  assert.deepEqual(current,{...old,patrons:true});
  assert.deepEqual(stationsFor(old.relicSource,old.patrons),['donation']);
  assert.deepEqual(stationsFor(current.relicSource,current.patrons),['donation','divine-vow','jotunn-pledge']);
  assert.equal(shrine(createFloorGraph('vows',4,undefined,FLOOR_GENERATION,'gjoll-below')).patrons,undefined);
  assert.equal(shrine(createFloorGraph('vows',1,'niflheim')).patrons,undefined);
});

test('Mortal container trades retain a living hero and survive save restore',()=>{
  const health=new MortalHearts(2);
  assert.equal(health.spendContainer(),true);
  assert.equal(health.state.units,2);
  assert.equal(health.spendContainer(),false);
  assert.equal(health.state.maxUnits,2);
  const saved=health.exportSave();
  const resumed=new MortalHearts();
  resumed.restore(saved);
  assert.equal(resumed.addContainer(),true);
  assert.equal(resumed.state.units,4);
});

test('the oath, health trade, and used station are supported in one saved checkpoint',()=>{
  const seed='patron-checkpoint',floor=createFloorGraph(seed);
  const room=Object.values(floor.rooms).find(area=>area.kind==='shrine');
  const actor={x:188,y:123};
  const drop={...actor,id:`${room.id}:station:jotunn-pledge`,kind:'station',amount:1,collected:true,station:{action:'jotunn-pledge',uses:1}};
  const snapshot={attempt:'vow-1',seed,room:room.id,generation:FLOOR_GENERATION,outcome:'running',actor,world:{x:420,y:235},
    health:new MortalHearts(2).exportSave(),patronOath:oath,inventory:{silver:10,heartsRestored:0,relics:['hewn-hammer']},
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room.id,[drop]]],currentDrops:[drop],
    propHp:[],chamberSeconds:0,chamberContacts:0};
  assert.deepEqual(parseRunSnapshot(snapshot)?.patronOath,oath);
  assert.equal(parseRunSnapshot({...snapshot,generation:7}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,patronOath:{...oath,progress:3}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,patronOath:{...oath,entryHits:7}}),undefined);
  assert.equal(parseRunSnapshot({...snapshot,currentDrops:[{...drop,collected:false}]}),undefined);
});
