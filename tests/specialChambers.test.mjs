import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter, walkableRoute } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { SPECIAL_GEOMETRY_IDS, makeChamberWorld, placeChamberPads } from '../dist/js/run/roomGeometry.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { drawSpecialChambers, gauntletPadFlags, SPECIAL_GAUNTLETS, SPECIAL_GUARDIANS } from '../dist/js/run/specialChambers.js';

test('each new chapter places two optional arena branches while old saved layouts retain their graph',()=>{
  const bosses=new Set(),gauntlets=new Set(),geometries=new Set();
  for(let i=0;i<600;i++)for(const number of [1,2,3]){
    const seed=`special-room-${i}`,floor=createFloorGraph(seed,number,undefined,12),old=createFloorGraph(seed,number,undefined,3);
    assert.equal(floor.boss,old.boss);
    const kinds=['gauntlet','miniboss'];
    const rooms=Object.values(floor.rooms);
    for(const kind of kinds){
      const result=rooms.filter(room=>room.kind===kind);
      assert.equal(result.length,1);
      const [room]=result;
      assert.equal(room.relicSource,kind);
      assert.equal(Object.keys(room.doors).length,1);
      const host=floor.rooms[Object.values(room.doors)[0]];
      assert.equal(host.depth,room.depth);
      assert.ok(Object.values(host.doors).includes(room.id));
      geometries.add(room.geometry);
      if(room.boss)bosses.add(room.boss);
      if(room.encounter)gauntlets.add(room.encounter.id);
    }
    assert.ok(Object.values(old.rooms).every(room=>!kinds.includes(room.kind)));
    for(const room of Object.values(old.rooms)){
      const actual=floor.rooms[room.id];
      assert.deepEqual(actual.boss,room.boss);
      assert.deepEqual(actual.encounter,room.encounter);
      assert.equal(actual.forward,room.forward);
    }
  }
  assert.deepEqual(bosses,new Set(SPECIAL_GUARDIANS));
  assert.deepEqual(gauntlets,new Set(SPECIAL_GAUNTLETS.map(chamber=>chamber.id)));
  assert.deepEqual(geometries,new Set(SPECIAL_GEOMETRY_IDS));
  assert.equal(BOSS_CATALOG['runebound-jarless'].phases.length,3);
  assert.ok(BOSS_CATALOG['runebound-jarless'].hp>BOSS_CATALOG['hearth-pursuer'].hp);
  const world=makeChamberWorld('iron-choir'),[door]=placeFloorDoors(world,['west']);
  for(const gauntlet of SPECIAL_GAUNTLETS){
    const battle=new HostileEncounter(world,'crypt',door.arrival,encounterPlan(gauntlet,'quickened'),'west');
    assert.equal(battle.snapshot.phase,'locked');
  }
  assert.ok(RELIC_REGISTRY.forPool('miniboss').some(relic=>relic.id==='bronze-scales'));
  assert.ok(RELIC_REGISTRY.forPool('gauntlet').some(relic=>relic.id==='trial-brace'));
});

test('every new geometry supports reciprocal doors, telegraphed spikes, and real legal reward areas',()=>{
  for(const geometry of SPECIAL_GEOMETRY_IDS){
    const world=makeChamberWorld(geometry),doors=placeFloorDoors(world,['north','east','south','west']);
    const reserved=doors.flatMap(door=>[door.arrival,door.point]);
    const pads=placeChamberPads(geometry,world,reserved);
    assert.equal(pads.length,2);
    for(const pad of pads)assert.ok(reserved.every(point=>Math.hypot(point.x-pad.x,point.y-pad.y)>46),geometry);
    for(const {arrival} of doors)for(const {point} of doors)assert.ok(walkableRoute(world,arrival,point).length>1,geometry);
  }
  assert.deepEqual(gauntletPadFlags(.6,0),{warning:true,active:false});
  assert.deepEqual(gauntletPadFlags(1.85,0),{warning:false,active:true});
  assert.deepEqual(gauntletPadFlags(2.2,0),{warning:false,active:false});
});

test('Frost Crossing shares the Ashen Vault optional arenas and uses its own seeded layout',()=>{
  const seed='frost-arena-audit';
  assert.deepEqual(drawSpecialChambers(seed,'frost-crossing'),drawSpecialChambers(seed,'ashen-vault'));
  const crossing=createFloorGraph(seed,2,undefined,5,'frost-crossing');
  const ash=createFloorGraph(seed,2,undefined,5);
  const gauntlet=Object.values(crossing.rooms).find(room=>room.kind==='gauntlet');
  assert.ok(['gauntlet-4','gauntlet-5','gauntlet-6'].includes(gauntlet.encounter.id));
  assert.notDeepEqual(crossing.rooms,ash.rooms);
});

test('both battles round trip in their active rooms and a miniboss never grants a campaign exit',()=>{
  const seed='special-save',floor=createFloorGraph(seed,1,undefined,4);
  for(const kind of ['miniboss','gauntlet']){
    const room=Object.values(floor.rooms).find(room=>room.kind===kind);
    const world=makeChamberWorld(room.geometry),direction=Object.keys(room.doors)[0];
    const [door]=placeFloorDoors(world,[direction]);
    const battle=new HostileEncounter(world,room.boss?'warden':'crypt',door.arrival,room.encounter?encounterPlan(room.encounter,room.rank):undefined,direction,room.boss);
    const health=new MortalHearts();
    const snapshot={attempt:'special-1',seed,generation:4,room:room.id,boss:room.boss,outcome:'running',
      actor:door.arrival,world:{x:world.width,y:world.height},health:health.exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
      supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,
      encounter:battle.exportSave()};
    assert.equal(parseRunSnapshot(snapshot).room,room.id);
    assert.equal(parseRunSnapshot({...snapshot,outcome:'complete',cleared:[[room.id,[]]]}),undefined);
  }
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/specialRelics','run/specialChambers','scene/specialChamberArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
