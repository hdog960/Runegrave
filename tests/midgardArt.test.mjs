import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { midgardSite,paintMidgardStonework } from '../dist/js/scene/midgardArt.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';

function paint(world,site,seed){
  const marks=[];
  const g=new Proxy({fillStyle:'',strokeStyle:'',lineWidth:0,lineCap:''},{
    get:(target,key)=>target[key]??((...args)=>marks.push([key,...args,target.fillStyle,target.strokeStyle,target.lineWidth])),
    set:(target,key,value)=>{target[key]=value;return true;}
  });
  paintMidgardStonework(g,world,site,seed);
  return marks;
}

test('Midgard locations select distinct burial, grove, and forge art with reproducible variations',()=>{
  assert.equal(midgardSite(1,'IRON','combat'),'burial');
  assert.equal(midgardSite(2,'ROOT','combat'),'grove');
  assert.equal(midgardSite(1,undefined,'secret'),'grove');
  assert.equal(midgardSite(2,'ASH','combat'),'forge');
  const world=makeChamberWorld('long-ossuary');
  const builds=['burial','grove','forge'].map(site=>paint(world,site,'midgard-a'));
  assert.equal(new Set(builds.map(marks=>JSON.stringify(marks))).size,3);
  assert.deepEqual(builds[0],paint(world,'burial','midgard-a'));
  assert.notDeepEqual(builds[0],paint(world,'burial','midgard-b'));
  assert.deepEqual(builds[2][1].slice(0,5),['fillRect',0,0,world.width,world.height]);
});

test('the painted boxes and roots use the same geometry as movement and projectile collision',()=>{
  const world=makeChamberWorld('split-vault');
  const strokes=paint(world,'grove','collision');
  for(const solid of world.solids){
    if(solid.kind==='box'){
      const box=[solid.x,solid.y,solid.width,solid.height].map(Math.round);
      assert.ok(strokes.some(mark=>mark[0]==='fillRect'&&box.every((value,index)=>mark[index+1]===value)),solid.id);
    }else if(solid.kind==='capsule'){
      assert.ok(strokes.some(mark=>mark[0]==='lineTo'&&mark[1]===solid.bx&&mark[2]===solid.by&&mark.at(-1)===solid.radius*2),solid.id);
    }
  }
});

test('Midgard stonework provides the same static module on Pages and offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  assert.equal(read('../dist/js/scene/midgardArt.js'),read('../js/scene/midgardArt.js'));
  assert.ok(read('../dist/sw.js').includes('./js/scene/midgardArt.js'));
});
