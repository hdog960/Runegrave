import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLOOR_CONDITIONS, floorCondition } from '../dist/js/run/floorConditions.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { floorChartNodes } from '../dist/js/platform/floorChart.js';
import { drawRoomDrops } from '../dist/js/run/lootArt.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';

test('seeded chapters select defined, reproducible curses and blessings',()=>{
  const found=new Set();
  for(let i=0;i<500;i++)for(const floor of [1,2,3]){
    const seed=`condition-${i}`;
    const condition=createFloorGraph(seed,floor).condition;
    assert.equal(createFloorGraph(seed,floor).condition,condition);
    assert.ok(floorCondition(condition).label);
    found.add(condition);
    found.add(createFloorGraph(seed,1,'niflheim').condition);
    found.add(createFloorGraph(seed,1,'svartalfheim').condition);
    found.add(createFloorGraph(seed,1,'alfheim').condition);
    found.add(createFloorGraph(seed,1,'vanaheim').condition);
    found.add(createFloorGraph(seed,1,'muspelheim').condition);
    found.add(createFloorGraph(seed,1,'jotunheim').condition);
    found.add(createFloorGraph(seed,3,undefined,undefined,'asgard').condition);
    found.add(createFloorGraph(seed,4,undefined,undefined,'gjoll-below').condition);
    found.add(createFloorGraph(seed,4,undefined,undefined,'serpents-coil').condition);
  }
  assert.deepEqual(found,new Set(Object.keys(FLOOR_CONDITIONS)));
  assert.ok(FLOOR_CONDITIONS['restless-embers'].emberRate>1);
  assert.ok(FLOOR_CONDITIONS['rime-mist'].mist>0);
  assert.equal(FLOOR_CONDITIONS['eir-mercy'].heal,1);
  assert.equal(FLOOR_CONDITIONS['fehu-favor'].silver,2);
});

test('charted doors expand from visits, concealed rooms stay hidden, and the curse hides the chart',()=>{
  const floor=createFloorGraph('condition-5');
  const cache=Object.values(floor.rooms).find(room=>room.kind==='secret');
  const host=Object.values(cache.doors)[0];
  const visited=new Set([floor.start,host]);
  assert.ok(floorChartNodes(floor,host,visited,new Set()).every(node=>node.room.id!==cache.id));
  const revealed=new Set([cache.id]);
  const nodes=floorChartNodes(floor,host,visited,revealed);
  assert.ok(nodes.find(node=>node.room.id===host).current);
  assert.equal(nodes.find(node=>node.room.id===cache.id).visited,false);
  assert.ok(nodes.length>2);
  const hidden=floorChartNodes({...floor,condition:'veiled-map'},host,visited,revealed);
  assert.deepEqual(hidden.map(node=>node.room.id),[host]);
});

test('blind-rune artwork reveals prices but conceals the item name, rune, and mechanical effect',()=>{
  const relic=RELIC_REGISTRY.require('bright-skein');
  const drop={id:'shop-relic',kind:'relic',relic,x:140,y:134,amount:1,collected:false,offer:{source:'shop',price:22}};
  const render=hidden=>{
    const written=[];
    const g=new Proxy({fillText:text=>written.push(text),createRadialGradient:()=>({addColorStop(){}})},
      {get:(target,key)=>target[key]??(()=>{})});
    drawRoomDrops(g,[drop],0,undefined,true,offer=>offer.price,hidden);
    return written;
  };
  assert.ok(render(false).some(line=>line.includes(relic.name)));
  const hidden=render(true);
  assert.ok(hidden.includes('USE · 22 SILVER'));
  assert.ok(hidden.some(line=>line.includes('UNIDENTIFIED')));
  assert.ok(hidden.every(line=>!line.includes(relic.name)&&line!==relic.rune&&line!==relic.description));
});

test('floor condition and chart code ship in both static layouts',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['run/floorConditions','platform/floorChart']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
