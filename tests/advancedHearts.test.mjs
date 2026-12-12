import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { deeperHeart, FEATHER_SECONDS, LAST_FEATHER } from '../dist/js/run/deeperOaths.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const clearGrace=health=>{for(let frame=0;frame<120;frame++)health.step(1/120);};

test('new protection types absorb damage and only full spent hearts trigger retaliation',()=>{
  const health=new MortalHearts(3);
  for(const kind of ['spirit','cursed','oath','golden','rot','eternal'])assert.equal(health.grantProtection(kind,2),2);
  assert.equal(health.grantProtection('eternal',1),0);
  assert.equal(health.hurt(5,'probe'),'hurt');
  assert.equal(health.state.units,6);
  assert.equal(health.takeCurseRetaliation(),1);
  assert.deepEqual(health.takeSpecialBreaks(),{oath:0,golden:0,rot:0});
  clearGrace(health);
  health.hurt(5,'probe');
  assert.deepEqual(health.takeSpecialBreaks(),{oath:1,golden:1,rot:1});
  assert.deepEqual(health.takeSpecialBreaks(),{oath:0,golden:0,rot:0});
  assert.equal(health.protection.eternal,2);
});

test('a complete Eternal Heart becomes Mortal capacity and a damaged heart becomes Spirit',()=>{
  const health=new MortalHearts(3);
  health.grantProtection('eternal',2);
  assert.ok(health.carryEternalForward());
  assert.equal(health.state.containers,4);
  assert.ok(!Object.hasOwn(health.protection,'eternal'));
  health.grantProtection('eternal',2);
  health.hurt(1,'test');
  assert.equal(health.carryEternalForward(),false);
  assert.equal(health.protection.spirit,1);
  assert.equal(health.state.containers,4);
});

test('Rot applies the production Poison effect and an Oath trade cannot kill',()=>{
  const health=new MortalHearts(1);
  assert.equal(health.offerMortalHearts(2),false);
  assert.equal(health.protection.oath,undefined);
  const world=makeRootvaultWorld(420,235);
  const fight=new HostileEncounter(world,'crypt',{x:90,y:145},{id:'rot-burst',waves:[['draugr']],strength:1});
  const enemy=fight.enemies[0];
  assert.equal(fight.rotBurst(enemy,1),1);
  assert.ok(fight.snapshot.enemies[0].elements.effects.poison);
});

test('the deeper hearts and Feather stay scoped to their current chapters and save generation',()=>{
  for(const [biome,depth,kind] of [['asgard',4,'eternal'],['jotunheim',7,'golden'],['helheim',7,'rot']]){
    assert.deepEqual(deeperHeart(biome,depth),{kind,amount:2});
    assert.equal(deeperHeart(biome,depth+1),undefined);
  }
  assert.equal(RELIC_REGISTRY.require(LAST_FEATHER).name,'Valkyrie’s Last Feather');
  const seed='feather-audit';
  const valaskjalf=createFloorGraph(seed,4,undefined,18,'asgard');
  assert.ok(Object.values(valaskjalf.rooms).some(room=>room.kind==='secret'&&room.relic?.id===LAST_FEATHER));
  const prior=createFloorGraph(seed,4,undefined,17,'asgard');
  assert.equal(Object.values(prior.rooms).some(room=>room.relic?.id===LAST_FEATHER),false);
  const party=new MortalHearts(3);
  party.grantProtection('golden',2);
  const saved={attempt:'kept-feather',seed,generation:18,branch:'asgard',floorNumber:4,room:valaskjalf.start,
    outcome:'running',actor:{x:180,y:115},world:{x:420,y:235},health:party.exportSave(),inventory:{silver:0,heartsRestored:0,relics:[LAST_FEATHER]},
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    chamberSeconds:0,chamberContacts:0,featherSpent:true,spectralSeconds:FEATHER_SECONDS};
  assert.equal(parseRunSnapshot(saved)?.featherSpent,true);
  assert.equal(parseRunSnapshot({...saved,generation:17}),undefined);
  assert.equal(parseRunSnapshot({...saved,spectralSeconds:FEATHER_SECONDS+.1}),undefined);
  assert.equal(parseRunSnapshot({...saved,inventory:{silver:0,heartsRestored:0,relics:[]}}),undefined);
  const sw=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  assert.ok(sw.includes('./js/run/deeperOaths.js'));
});
