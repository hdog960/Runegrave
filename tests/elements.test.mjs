import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ELEMENTS, createElementalState, applyInfusions, elementalSpeed, isCharmed, tickElements, validElementalState } from '../dist/js/combat/elements.js';
import { SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { RELIC_REGISTRY, createRelicRegistry } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';

const world=makeRootvaultWorld(420,235),hero={x:145,y:133};
const tick=1/120;
const source=element=>({element,stacks:1});
const encounter=(...kinds)=>new HostileEncounter(world,'crypt',hero,{id:'element-audit',strength:1,waves:[kinds]});
const advance=(state,seconds,moving)=>Array.from({length:Math.round(seconds/tick)},()=>tickElements(state,tick,moving))
  .reduce((total,damage)=>total+damage,0);

test('all seven elements come from functional relics and real projectiles snapshot their infusions',()=>{
  const infused=RELIC_REGISTRY.items.filter(item=>item.infusions?.length);
  assert.deepEqual(new Set(infused.flatMap(item=>item.infusions.map(infusion=>infusion.element))),new Set(ELEMENTS));
  const fire=RELIC_REGISTRY.require('funeral-pyre');
  assert.throws(()=>createRelicRegistry([{...fire,infusions:[{element:'fire',stacks:20}]}]),/infusion/);
  const items=new FirstSoulInventory(),health=new MortalHearts();
  items.acquire(fire.id,health);
  const battle=encounter('draugr');
  const [enemy]=battle.enemies;
  Object.assign(enemy,{x:220,y:hero.y});
  const combat=new SoulboltCombat(world,hero,false);
  combat.setInfusions(items.infusions());
  combat.setHostileHitHandler((p,radius,damage,direction,infusions)=>battle.hitAt(p,radius,damage,direction,infusions));
  assert.ok(combat.fire(hero,{x:1,y:0}));
  combat.setInfusions([]);
  for(let i=0;i<60;i++)combat.update(tick,hero,{x:1,y:0},false);
  assert.equal(enemy.elements.effects.fire.stacks,1);
  const previous=enemy.hp;
  for(let i=0;i<80;i++)battle.step(tick,hero,health);
  assert.ok(enemy.hp<previous);
});

test('status stacks, duration, physical conditions, and resistances change effects',()=>{
  const fire=createElementalState(),resistant=createElementalState();
  for(let i=0;i<7;i++)applyInfusions(fire,[source('fire')],'draugr');
  applyInfusions(resistant,[source('fire')],'ash-hound');
  assert.equal(fire.effects.fire.stacks,3);
  assert.ok(resistant.effects.fire.remaining<fire.effects.fire.remaining);
  assert.ok(advance(fire,.9,false)>advance(resistant,.9,false));
  const bleed=createElementalState();
  applyInfusions(bleed,[source('bleed')],'draugr');
  const stationary=structuredClone(bleed);
  assert.ok(advance(bleed,1.2,true)>0);
  assert.equal(advance(stationary,1.2,false),0);
  const ice=createElementalState();
  applyInfusions(ice,[source('ice')],'draugr');
  assert.equal(elementalSpeed(ice),.84);
  advance(ice,2,false);
  assert.equal(elementalSpeed(ice),1);
  const charmed=createElementalState();
  applyInfusions(charmed,[source('charm')],'archer');
  const boss=createElementalState();
  applyInfusions(boss,[source('charm')],'ash-vowguard',true);
  assert.equal(isCharmed(boss),false);
  assert.equal(isCharmed(charmed),true);
  advance(charmed,.8,false);
  applyInfusions(charmed,[source('charm')],'archer');
  assert.equal(isCharmed(charmed),false);
  advance(charmed,1,false);
  applyInfusions(charmed,[source('charm')],'archer');
  assert.equal(isCharmed(charmed),true);
});

test('combustion and shatter compose predictably under a shared reaction cooldown',()=>{
  const first=createElementalState(),second=createElementalState();
  const pair=[source('poison'),source('fire')];
  assert.equal(applyInfusions(first,pair,'draugr').reactionDamage,2);
  assert.equal(applyInfusions(second,pair.toReversed(),'draugr').reactionDamage,2);
  assert.deepEqual(first,second);
  assert.equal(first.effects.poison,undefined);
  assert.equal(applyInfusions(first,pair,'draugr').reactionDamage,0);
  const ice=createElementalState();
  const combo=applyInfusions(ice,[source('lightning'),source('ice')],'draugr');
  assert.deepEqual(combo,{reactionDamage:1.5,arc:true});
  assert.equal(ice.effects.ice,undefined);
  assert.equal(applyInfusions(ice,[source('lightning')],'draugr').arc,false);
});

test('spectral marks, grounded lightning arcs, and charm affect live encounter state',()=>{
  const battle=encounter('draugr','archer','sentinel');
  const [marked,near,far]=battle.enemies;
  Object.assign(marked,{x:220,y:hero.y});
  Object.assign(near,{x:245,y:hero.y+7,state:'warning',windup:.001});
  Object.assign(far,{x:355,y:hero.y});
  battle.hitAt(marked,3,1,{x:0,y:0},[source('spectral')]);
  const hp=marked.hp,neighborHp=near.hp,farHp=far.hp;
  battle.hitAt(marked,3,1,{x:0,y:0},[source('lightning')]);
  assert.ok(Math.abs(marked.hp-(hp-2.2))<1e-10);
  assert.equal(battle.lightning.length,1);
  assert.equal(far.hp,farHp);
  assert.equal(near.hp,neighborHp-1.15);
  battle.hitAt(near,3,.4,{x:0,y:0},[source('charm')]);
  battle.step(tick,hero,new MortalHearts());
  assert.equal(near.state,'idle');
  assert.equal(battle.projectiles.length,0);
  const resumed=encounter('draugr','archer','sentinel');
  resumed.restore(battle.exportSave(),{x:world.width,y:world.height});
  assert.deepEqual(resumed.enemies[1].elements,near.elements);
  assert.ok(validElementalState(resumed.enemies[1].elements));
  assert.equal(validElementalState({reactionCooldown:0,effects:{charm:{stacks:7,remaining:2,untilTick:0}}}),false);
});

test('elemental rules and relic artwork metadata ship offline',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['combat/elements','content/elementalRelics']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
