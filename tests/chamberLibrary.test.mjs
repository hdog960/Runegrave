import assert from 'node:assert/strict';
import test from 'node:test';
import { walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { isPositionFree } from '../dist/js/physics/world.js';
import { LIBRARY_ARENAS,LIBRARY_VARIANTS,ROOM_LIBRARY_GENERATION } from '../dist/js/run/chamberLibrary.js';
import { quoteStation,roomStations } from '../dist/js/run/economy.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph,isCrackedChamber } from '../dist/js/run/floorGraph.js';
import { makeChamberWorld,placeChamberPads } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const routes=[[1],[2],[3],[2,'frost-crossing'],[3,'asgard'],[4,'gjoll-below'],[3,'serpents-coil'],
  [4,'serpents-coil'],[5,'crown'],[8,'first-thread'],[9,'first-thread']];
const realms=['niflheim','svartalfheim','alfheim','vanaheim','muspelheim','jotunheim'];

test('all 26 new layouts have individual geometry, reachable four-way arrivals and legal hazards',()=>{
  const signatures=new Set();
  for(const [id,definition] of Object.entries(LIBRARY_VARIANTS)){
    const world=makeChamberWorld(id);
    signatures.add(JSON.stringify([definition.shape,definition.fixtures,definition.sockets]));
    const doors=placeFloorDoors(world,['north','south','east','west']);
    for(const from of doors){
      assert.ok(isPositionFree(world,from.arrival),id);
      for(const to of doors)assert.ok(walkableRoute(world,from.arrival,to.point).length>1,`${id} ${from.direction}/${to.direction}`);
    }
    const reserved=doors.flatMap(door=>[door.arrival,door.point]);
    const pads=placeChamberPads(id,world,reserved);
    assert.equal(pads.length,definition.sockets.length,id);
    for(const pad of pads){
      assert.ok(isPositionFree(world,pad),id);
      assert.ok(reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>30),id);
    }
  }
  assert.equal(signatures.size,26);
});

test('the live floor generator offers all layouts in combat, arenas, or the two new rare rooms',()=>{
  const seen=new Set(),specials=new Map();
  for(let index=0;index<130;index++){
    const seed=`room-library-${index}`;
    const floors=[
      ...routes.map(([number,branch])=>createFloorGraph(seed,number,undefined,ROOM_LIBRARY_GENERATION,branch)),
      ...realms.map(realm=>createFloorGraph(seed,1,realm,ROOM_LIBRARY_GENERATION))
    ];
    for(const floor of floors){
      for(const room of Object.values(floor.rooms)){
        if(!Object.hasOwn(LIBRARY_VARIANTS,room.geometry??''))continue;
        seen.add(room.geometry);
        if(LIBRARY_ARENAS.includes(room.geometry))assert.ok(room.kind==='boss'||room.kind==='miniboss');
        if(room.rare==='cistern'||room.rare==='taxed-cache')specials.set(room.rare,{seed,floor,room});
      }
    }
  }
  assert.deepEqual(seen,new Set(Object.keys(LIBRARY_VARIANTS)));
  for(const [rare,{seed,floor,room}] of specials){
    const [action]=roomStations(room);
    const locked=rare==='taxed-cache';
    const before={action,uses:0};
    const wallet={silver:10,key:0,bomb:0,donated:0},rng={int:()=>0};
    assert.equal(isCrackedChamber(room),locked);
    assert.equal(quoteStation(before,wallet,rng).ok,!locked);
    const quote=quoteStation(before,{...wallet,key:1},rng);
    assert.ok(quote.ok&&quote.uses===1);
    assert.equal(quote.price,locked?1:5);
    assert.equal(quote.gift.kind,locked?'cursed':'spirit');
    assert.equal(quoteStation({action,uses:1},{...wallet,key:1},rng).ok,false);
    const world=makeChamberWorld(room.geometry);
    const spent={id:`${room.id}:station:${action}`,kind:'station',x:world.width*.5,y:world.height*.6,amount:1,
      collected:true,station:{action,uses:1}};
    const branch=floor.chapter==='rootvault'||floor.chapter==='ashen-vault'?undefined:
      floor.chapter==='frost-crossing'?'frost-crossing':undefined;
    const snapshot={attempt:'library-station',seed,room:room.id,floorNumber:floor.number,branch,generation:ROOM_LIBRARY_GENERATION,
      outcome:'running',actor:{x:160,y:120},world:{x:world.width,y:world.height},health:new MortalHearts().exportSave(),
      inventory:{silver:5,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:locked?[room.id]:[],
      hoardUnlocked:false,cleared:[[room.id,[spent]]],currentDrops:[spent],propHp:[],chamberSeconds:0,chamberContacts:0};
    assert.equal(parseRunSnapshot(snapshot)?.currentDrops[0].station.uses,1,rare);
  }
  assert.equal(specials.size,2);
});
