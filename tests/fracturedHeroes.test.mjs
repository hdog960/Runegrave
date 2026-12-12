import test from 'node:test';
import assert from 'node:assert/strict';
import { availableCharacters } from '../dist/js/content/characters.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { availableFusion, availableHearthOffering } from '../dist/js/run/fracturedHeroes.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { runSlot } from '../dist/js/platform/runSaves.js';

function snapshot(hero){
  const {health,inventory,tactics}=hero.systems;
  const seed='fractured-restore',room=createFloorGraph(seed).start;
  return {attempt:seed,seed,room,character:hero.id,generation:FLOOR_GENERATION,outcome:'running',
    actor:{x:175,y:110},world:{x:420,y:235},health:health.exportSave(),inventory:inventory.state,tactics:tactics.exportSave(),
    supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],
    chamberSeconds:0,chamberContacts:0};
}

test('each Fractured counterpart belongs to one existing hero and a distinct save slot',()=>{
  assert.deepEqual(availableCharacters({}),['wayfarer','eira']);
  assert.deepEqual(availableCharacters({}, {}, [], {fracturedVargr:true}),['wayfarer','eira','fractured-vargr']);
  assert.deepEqual(availableCharacters({}, {}, [], {fracturedEira:true}),['wayfarer','eira','fractured-eira']);
  assert.equal(new Set(['wayfarer','eira','fractured-vargr','fractured-eira'].map(id=>runSlot('descent',id))).size,4);
});

test('Vargr replaces two ingredients atomically, preserves a strict material capacity, and restores the crafted relic',()=>{
  const hero={id:'fractured-vargr',systems:createHeroSystems('fractured-vargr',true)};
  const {inventory,health}=hero.systems;
  for(const id of ['hugin-lens','eir-thread','shieldroot','raven-hoard','storm-feather'])assert.ok(inventory.acquire(id,health));
  assert.equal(inventory.hasRelicSpace,false);
  assert.equal(inventory.acquire('wyrd-fang',health),false);
  const recipe=availableFusion(inventory.state.relics);
  const previous=inventory.state.relics;
  assert.equal(inventory.fuse(['hugin-lens','hugin-lens'],recipe.result,health),false);
  assert.deepEqual(inventory.state.relics,previous);
  assert.ok(inventory.fuse(recipe.components,recipe.result,health));
  assert.deepEqual(inventory.state.relics,['shieldroot','raven-hoard','storm-feather','wyrd-skein']);
  assert.equal(inventory.projectileRules().homing,1);
  assert.ok(inventory.acquire('wyrd-fang',health));
  const saved=snapshot(hero);
  const restored=parseRunSnapshot(saved);
  assert.ok(restored);
  assert.deepEqual(restored.inventory,saved.inventory);
  assert.equal(parseRunSnapshot({...saved,character:'wayfarer'}),undefined);
  assert.equal(parseRunSnapshot({...saved,generation:20}),undefined);
  const over={...saved.inventory,relics:[...saved.inventory.relics,'skald-drum']};
  assert.equal(parseRunSnapshot({...saved,inventory:over}),undefined);
});

test('Eira blocks ordinary mending and preserves both paid hearth offerings',()=>{
  const id='fractured-eira',systems=createHeroSystems(id,true);
  const {inventory,health}=systems;
  health.hurt(8,'bad-blow');
  assert.equal(health.heal(2),0);
  assert.equal(health.canHeal,false);
  assert.deepEqual(health.healWithOverflow(3),{healed:0,converted:0});
  const damage=inventory.profile().damage;
  for(let index=0;index<2;index++){
    assert.ok(health.spendContainer());
    assert.ok(inventory.acquire(availableHearthOffering(inventory.state.relics),health));
    assert.equal(health.heal(1,'ritual'),1);
  }
  assert.equal(health.state.containers,4);
  assert.ok(inventory.profile().damage>damage&&inventory.projectileRules().pierce===1);
  assert.equal(availableHearthOffering(inventory.state.relics),undefined);
  const saved=snapshot({id,systems});
  const restored=parseRunSnapshot(saved);
  assert.ok(restored);
  const next=createHeroSystems(id,true);
  next.restore(restored);
  assert.deepEqual(next.health.state,saved.health.mortal);
  assert.deepEqual(next.inventory.state,saved.inventory);
  assert.equal(next.health.heal(2),0);
});

test('Fractured Skadi releases real bolts only inside the precision window',async()=>{
  const {SoulboltCombat}=await import('../dist/js/combat/soulbolts.js');
  const {makeRootvaultWorld}=await import('../dist/js/physics/world.js');
  const combat=new SoulboltCombat(makeRootvaultWorld(420,285),{x:100,y:105},false);
  createHeroSystems('fractured-skadi',true).configureCombat(combat);
  const aim={x:1,y:0},hero={x:100,y:105};
  for(const [duration,notice,shots] of [[20,'HOLD',0],[50,'RELEASE NOW',1],[90,'MISSED · RELEASE',1]]){
    for(let tick=0;tick<duration;tick++)combat.update(1/120,hero,aim,true);
    assert.equal(combat.precisionReadout,notice);
    combat.update(1/120,hero,aim,false);
    assert.equal(combat.state.shots,shots);
  }
  assert.equal(combat.precisionReadout,undefined);
});

test('Brynja points a separate shield, reflects an incoming bolt, and saves raised state',async()=>{
  const {SoulboltCombat}=await import('../dist/js/combat/soulbolts.js');
  const {makeRootvaultWorld}=await import('../dist/js/physics/world.js');
  const id='fractured-brynja',systems=createHeroSystems(id,true),{tactics}=systems;
  const origin={x:100,y:105},aim={x:1,y:0},front={x:134,y:105},behind={x:70,y:105};
  assert.equal(tactics.shieldContact(origin,aim,front,true),undefined);
  tactics.switchShield();
  assert.equal(tactics.shieldContact(origin,aim,behind,true),undefined);
  assert.equal(tactics.shieldContact(origin,aim,front,false),'block');
  assert.equal(tactics.shieldContact(origin,aim,front,true),'reflect');
  assert.equal(tactics.shieldContact(origin,aim,front,true),'block');
  const combat=new SoulboltCombat({...makeRootvaultWorld(420,285),solids:[]},origin,false);
  assert.ok(combat.reflectShot(origin,aim,4));
  assert.equal(combat.bolts.find(bolt=>bolt.active)?.damage,4);
  const saved=snapshot({id,systems});
  const parsed=parseRunSnapshot(saved);
  assert.ok(parsed);
  const restored=createHeroSystems(id,true);
  restored.restore(parsed);
  assert.ok(restored.tactics.shieldRaised);
  assert.equal(restored.tactics.shieldContact(origin,aim,front,true),'block');
  for(let tick=0;tick<60;tick++)restored.tactics.step(1/120,false);
  assert.equal(restored.tactics.shieldContact(origin,aim,front,true),'reflect');
  assert.equal(parseRunSnapshot({...saved,character:'brynja'}),undefined);
});

test('Hrafn changes only the prize in one future battle and restores that same choice',async()=>{
  const {nextForetellingRoom,drawForetelling,applyForetelling}=await import('../dist/js/run/foretelling.js');
  const id='fractured-hrafn',systems=createHeroSystems(id,true);
  const saved=snapshot({id,systems}),floor=createFloorGraph(saved.seed);
  const recent=new Set([floor.start,floor.rooms[floor.start].doors.east]);
  const target=nextForetellingRoom(floor,recent);
  assert.equal(target.depth,2);
  const eligibility={floor:1,character:id,generation:FLOOR_GENERATION,owned:[],veteran:false};
  const choice=drawForetelling(floor,target,eligibility);
  assert.deepEqual(drawForetelling(floor,target,eligibility),choice);
  assert.notEqual(choice.reward,target.relic.id);
  const changed=applyForetelling(floor,choice);
  assert.ok(changed);
  for(const room of Object.values(floor.rooms)){
    const next=changed.rooms[room.id];
    assert.deepEqual(next,room.id===choice.room?{...room,relic:next.relic}:room);
  }
  assert.deepEqual(parseRunSnapshot({...saved,foretelling:choice})?.foretelling,choice);
  assert.equal(parseRunSnapshot({...saved,foretelling:{...choice,room:floor.boss}}),undefined);
  assert.equal(parseRunSnapshot({...saved,foretelling:choice,character:'hrafn'}),undefined);
});

test('Sigrun moves in bounded spectral pulses, respects walls, and retains recovery through a save',async()=>{
  const {makeRootvaultWorld}=await import('../dist/js/physics/world.js');
  const id='fractured-sigrun',systems=createHeroSystems(id,true),{movement}=systems;
  const world={...makeRootvaultWorld(420,285),solids:[]};
  const velocity={x:110,y:0};
  let actor={x:100,y:105};
  for(let tick=0;tick<23;tick++)actor=movement.step(world,actor,velocity,1/120);
  assert.ok(actor.x>120&&movement.airborne);
  assert.equal(movement.spectralReadout,'STEP RECOVERING');
  const stopped=actor;
  for(let tick=0;tick<8;tick++)actor=movement.step(world,actor,velocity,1/120);
  assert.deepEqual(actor,stopped);
  const saved=snapshot({id,systems});
  const restored=parseRunSnapshot({...saved,spectralStep:movement.pulseState});
  assert.ok(restored);
  const next=createHeroSystems(id,true).movement;
  next.restorePulse(restored.spectralStep);
  assert.equal(next.spectralReadout,'STEP RECOVERING');
  for(let tick=0;tick<480;tick++)actor=next.step(world,actor,velocity,1/120);
  assert.ok(actor.x<=world.width-9);
  assert.equal(parseRunSnapshot({...saved,spectralStep:.2,character:'sigrun'}),undefined);
});

test('Fractured Ulf surges after four wounds and restores that surge independently of standard Ulf',()=>{
  const id='fractured-ulf',systems=createHeroSystems(id,true),{tactics}=systems;
  const standard=createHeroSystems('ulf',true).tactics;
  for(let wound=0;wound<4;wound++){
    tactics.wounded();standard.wounded();
    assert.equal(tactics.surging,wound===3);
  }
  assert.ok(tactics.boost(false)>standard.boost(false));
  assert.equal(standard.surging,false);
  const saved=snapshot({id,systems});
  const restored=parseRunSnapshot(saved);
  assert.ok(restored);
  const other=createHeroSystems(id,true);
  other.restore(restored);
  assert.ok(other.tactics.surging);
  for(let step=0;step<80;step++)other.tactics.step(1/120,false);
  assert.equal(other.tactics.surging,false);
  assert.equal(other.tactics.exportSave().rage,2);
  assert.equal(parseRunSnapshot({...saved,character:'ulf'}),undefined);
});

test('Nótt maintains separate body positions and can return to the real body when the shadow breaks',async()=>{
  const {makeRootvaultWorld}=await import('../dist/js/physics/world.js');
  const id='fractured-nott',systems=createHeroSystems(id,true),{movement}=systems;
  const world={...makeRootvaultWorld(420,285),solids:[]};
  const actor={x:100,y:110},shadow={x:155,y:110};
  movement.reset(shadow);
  assert.deepEqual(movement.switchBodies(world,actor),shadow);
  assert.equal(movement.activeBody,'echo');
  const moved=movement.step(world,shadow,{x:60,y:0},1/120);
  assert.ok(moved.x>shadow.x);
  const saved={...snapshot({id,systems}),bodies:movement.save(),shadowIntegrity:1};
  const parsed=parseRunSnapshot(saved);
  assert.ok(parsed);
  const other=createHeroSystems(id,true).movement;
  assert.ok(other.restore(world,parsed.bodies));
  assert.deepEqual(other.switchBodies(world,moved,true),actor);
  assert.equal(other.activeBody,'body');
  assert.equal(parseRunSnapshot({...saved,shadowIntegrity:0}),undefined);
  assert.equal(parseRunSnapshot({...saved,character:'nott'}),undefined);
});

test('Brokkr dismantles a material relic, spends bounded scrap, and restores real forged effects',async()=>{
  const {RuneSalvage,canSalvage}=await import('../dist/js/run/runeSalvage.js');
  const {RELIC_REGISTRY}=await import('../dist/js/content/relicRegistry.js');
  const id='fractured-brokkr',systems=createHeroSystems(id,true),{health,inventory}=systems;
  const scrap=new RuneSalvage(),material=RELIC_REGISTRY.require('hugin-lens');
  assert.ok(canSalvage(material));
  assert.equal(scrap.spend(1),false);
  assert.ok(scrap.dismantle(material)>0);
  if(scrap.amount<4)scrap.dismantle(material);
  const recipe=scrap.nextRecipe(inventory.state.relics);
  const previous=scrap.amount;
  assert.ok(scrap.spend(recipe.cost));
  assert.ok(inventory.acquire(recipe.id,health));
  assert.equal(scrap.amount,previous-recipe.cost);
  assert.ok(inventory.profile().damage>systems.definition.profile.damage);
  assert.equal(scrap.nextRecipe(inventory.state.relics).id,'runic-ferrule');
  const save={...snapshot({id,systems}),salvageScrap:scrap.amount||undefined};
  assert.ok(parseRunSnapshot(save));
  assert.equal(parseRunSnapshot({...save,inventory:{...save.inventory,relics:[recipe.id,material.id]}}),undefined);
  assert.equal(parseRunSnapshot({...save,salvageScrap:100}),undefined);
});

test('Mimir’s projection has a distinct tether and saves a physical body without a shadow resource',async()=>{
  const {makeRootvaultWorld}=await import('../dist/js/physics/world.js');
  const id='fractured-mimir',systems=createHeroSystems(id,true),{movement}=systems;
  const world={...makeRootvaultWorld(420,285),solids:[]};
  const body={x:115,y:105},projection={x:160,y:105};
  movement.reset(projection);
  let actor=movement.switchBodies(world,body);
  assert.deepEqual(actor,projection);
  for(let tick=0;tick<300;tick++)actor=movement.step(world,actor,{x:110,y:0},1/120);
  assert.ok(actor.x>body.x+131&&actor.x<=body.x+138);
  assert.deepEqual(movement.restingPosition,body);
  const saved={...snapshot({id,systems}),bodies:movement.save()};
  assert.ok(parseRunSnapshot(saved));
  assert.equal(parseRunSnapshot({...saved,shadowIntegrity:2}),undefined);
  assert.equal(parseRunSnapshot({...saved,character:'mimir'}),undefined);
  assert.deepEqual(movement.switchBodies(world,actor),body);
});
