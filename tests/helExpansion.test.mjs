import test from 'node:test';
import assert from 'node:assert/strict';
import { HEL_EXPANSION_ENEMIES } from '../dist/js/content/helExpansionEnemies.js';
import { hollowChoirFlags } from '../dist/js/health/helHazards.js';
import { MortalHearts, DAMAGE_GRACE_SECONDS } from '../dist/js/health/mortalHearts.js';
import { HEL_REVIVAL_TERMS } from '../dist/js/run/helSurety.js';
import { createFloorGraph, requiresReveal } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('expanded halls hide a surety crypt and sample distinct spectral threats and floor effects',()=>{
  const found=new Set(),foes=new Set();
  for(let index=0;index<130;index++){
    const seed=`hel-ledger-${index}`,floor=createFloorGraph(seed,3);
    const crypt=Object.values(floor.rooms).find(room=>room.kind==='surety-crypt');
    assert.ok(crypt&&requiresReveal(crypt));
    assert.equal(Object.keys(crypt.doors).length,1);
    assert.equal(Object.values(createFloorGraph(seed,3,undefined,13).rooms).some(room=>room.kind==='surety-crypt'),false);
    found.add(floor.condition);
    Object.values(floor.rooms).filter(room=>room.kind==='combat').flatMap(room=>room.encounter.waves.flat()).forEach(foe=>foes.add(foe));
  }
  assert.deepEqual(found,new Set(['gjoll-lights','hollow-choir']));
  assert.ok(Object.keys(HEL_EXPANSION_ENEMIES).every(foe=>foes.has(foe)));
  for(const time of [1.1,2.23])assert.deepEqual(hollowChoirFlags(time,0),{warning:true,active:false});
  for(const time of [1.5,2.73])assert.deepEqual(hollowChoirFlags(time,0),{warning:false,active:true});
});

test('a paid pact restores its exact Mortal amount after lethal damage',()=>{
  for(const term of Object.values(HEL_REVIVAL_TERMS)){
    const health=new MortalHearts(3);
    assert.equal(health.revive(term.halfHearts),false);
    assert.equal(health.hurt(6,'hel-wight'),'dead');
    assert.equal(health.heal(6),0);
    assert.equal(health.revive(term.halfHearts),true);
    assert.equal(health.state.units,term.halfHearts);
    assert.equal(health.state.grace,DAMAGE_GRACE_SECONDS);
    assert.equal(health.hurt(1,'hel-wight'),'blocked');
  }
});

test('the crypt records the paid choice and accepts spectral time only after it is spent',()=>{
  const seed='hel-ledger-0';
  const floor=createFloorGraph(seed,3);
  const crypt=Object.values(floor.rooms).find(room=>room.kind==='surety-crypt');
  const choice={id:'crypt:silver',x:170,y:125,kind:'station',amount:1,collected:true,station:{action:'silver-surety',uses:1}};
  const checkpoint={attempt:'surety-checkpoint',generation:14,seed,room:crypt.id,floorNumber:3,outcome:'running',
    actor:{x:180,y:125},world:{x:500,y:225},health:new MortalHearts().exportSave(),
    inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
    revealed:[crypt.id],hoardUnlocked:false,cleared:[[crypt.id,[choice]]],currentDrops:[choice],propHp:[],
    chamberSeconds:0,chamberContacts:0,revivalPact:'silver-surety'};
  assert.equal(parseRunSnapshot(checkpoint)?.revivalPact,'silver-surety');
  assert.equal(parseRunSnapshot({...checkpoint,revivalPact:'spent',spectralSeconds:3.5})?.spectralSeconds,3.5);
  for(const change of [{spectralSeconds:3.5},{revivalPact:undefined},{revivalPact:'mortal-surety'},{generation:13},
    {revivalPact:'spent',spectralSeconds:13}])assert.equal(parseRunSnapshot({...checkpoint,...change}),undefined);
});
