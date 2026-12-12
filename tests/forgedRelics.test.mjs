import assert from 'node:assert/strict';
import test from 'node:test';
import { compileProjectileRules } from '../dist/js/combat/projectileRules.js';
import { MAX_BOLTS, SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { FAMILIARS } from '../dist/js/content/familiars.js';
import { FORGED_ACTIVES,FORGED_RELIC_GENERATION } from '../dist/js/content/forgedActives.js';
import { FORGED_RELICS } from '../dist/js/content/forgedRelics.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { FamiliarSquad,validFamiliarSave } from '../dist/js/run/familiarSquad.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { RunLoadout } from '../dist/js/run/loadout.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { RELIC_SYNERGIES } from '../dist/js/run/relicSynergies.js';

const floor={width:420,height:235,minX:16,maxX:404,minY:50,maxY:224,solids:[]};
const hero={x:105,y:130},aim={x:1,y:0};
const stateFor=(target,x,y)=>Object.assign(target,{x,y,hp:24,maxHp:24});
const encounter=()=>new HostileEncounter(floor,'crypt',hero,{id:'familiar-aim',strength:1,waves:[['sentinel','sentinel']]});
const advance=(combat,frames,firing=false)=>{for(let index=0;index<frames;index++)combat.update(1/120,hero,aim,firing);};

test('forged orbiter rounds a bend, while a cleave stops short and hits through a close fan',()=>{
  const curved=new SoulboltCombat(floor,hero,false);
  curved.setProjectileRules(compileProjectileRules([{kind:'orbit',amount:1}]));
  assert.ok(curved.fire(hero,aim));
  advance(curved,36);
  assert.ok(curved.bolts[0].y>hero.y+40&&curved.bolts[0].dy>.95);
  const melee=new SoulboltCombat(floor,hero,false),battle=encounter();
  const [close,far]=battle.enemies;
  stateFor(close,hero.x+55,hero.y+16);
  stateFor(far,hero.x+103,hero.y);
  melee.setProjectileRules(compileProjectileRules([{kind:'cleave',amount:1},{kind:'pierce',amount:1}]));
  melee.setHostileHitHandler((...args)=>battle.hitAt(...args),()=>battle.enemies);
  advance(melee,1,true);
  assert.ok(close.hp<24);
  assert.equal(far.hp,24);
  assert.equal(melee.beams.length,3);
  assert.ok(melee.beams.every(beam=>beam.cleave));
  assert.equal(melee.state.activeBolts,0);
  assert.equal(melee.state.pooledSlots,MAX_BOLTS);
});

test('four companions choose their own targets and preserve their independent rests',()=>{
  for(const [id,expected] of [['moth',[1]],['boar',[0,1]],['otter',[0,1]],['fox',[1]]]){
    const battle=encounter(),[near,far]=battle.enemies;
    stateFor(near,hero.x+25,hero.y+10);
    const distance=id==='boar'?38:76;
    stateFor(far,hero.x+distance,hero.y-4);
    far.hp=12;far.maxHp=32;
    const health=[near.hp,far.hp];
    const companions=new FamiliarSquad();
    companions.sync([id],hero);
    companions.step(1/120,hero,floor,battle);
    assert.deepEqual(battle.enemies.flatMap((enemy,index)=>enemy.hp<health[index]?[index]:[]),expected,id);
    if(id==='otter'){
      assert.ok(far.elements.effects.lightning);
      assert.equal(near.elements,undefined);
    }
    const snapshot=companions.save();
    assert.ok(validFamiliarSave(snapshot));
    assert.equal(snapshot[id],FAMILIARS[id].interval);
    companions.restore(snapshot);
    assert.deepEqual(companions.save(),snapshot);
    const hits=battle.enemies.map(enemy=>enemy.hp);
    companions.step(1/120,hero,floor,battle);
    assert.deepEqual(battle.enemies.map(enemy=>enemy.hp),hits);
  }
});

test('forged items stay in eligible source pools and the six active relics validate their charges',()=>{
  const context={floor:3,character:'wayfarer',veteran:true,owned:[]};
  assert.equal(FORGED_RELICS.length,56);
  assert.equal(FORGED_ACTIVES.length,4);
  for(const item of FORGED_RELICS){
    const [source]=item.pools;
    assert.ok(eligibleRelics(source,{...context,generation:FORGED_RELIC_GENERATION}).some(relic=>relic.id===item.id));
    assert.ok(!eligibleRelics(source,{...context,generation:FORGED_RELIC_GENERATION-1}).some(relic=>relic.id===item.id));
  }
  for(const item of RELIC_REGISTRY.activeItems){
    const loadout=new RunLoadout();
    loadout.equip({slot:'active',id:item.id});
    assert.ok(loadout.spendCharge());
    for(let index=0;index<item.cost-1;index++){
      loadout.recharge();
      assert.equal(loadout.activeReady,false);
    }
    loadout.recharge();
    assert.equal(loadout.activeReady,true);
  }
});

test('45 authored synergies require both owned relics and carry through save and real reward events',()=>{
  const forged=RELIC_SYNERGIES.filter(pair=>pair.relics.every(id=>(RELIC_REGISTRY.get(id)?.eligibility?.minGeneration??1)<=FORGED_RELIC_GENERATION));
  assert.equal(forged.length,45);
  assert.equal(new Set(forged.map(item=>item.relics.toSorted().join('/'))).size,45);
  for(const pair of forged){
    const inventory=new FirstSoulInventory(),health=new MortalHearts(6);
    const [first,second]=pair.relics;
    inventory.acquire(first,health);
    assert.ok(!inventory.synergies().includes(pair));
    inventory.acquire(second,health);
    assert.ok(inventory.synergies().includes(pair));
    const restored=new FirstSoulInventory();
    restored.restore(inventory.state);
    assert.ok(restored.synergies().includes(pair));
    assert.deepEqual(restored.projectileRules(),inventory.projectileRules());
    assert.deepEqual(restored.infusions(),inventory.infusions());
  }
  const inventory=new FirstSoulInventory(),health=new MortalHearts(6);
  inventory.acquire('chalk-dust-remedy',health);
  inventory.acquire('eir-thread',health);
  health.hurt(5,'test-wound');
  inventory.rewardEvent('prop-break',health);
  assert.equal(health.state.units,9);
  assert.equal(health.protection.spirit,1);
});
