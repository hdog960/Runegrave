import assert from 'node:assert/strict';
import { CHARACTER_CATALOG } from '../dist/js/content/characters.js';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MAX_BOLTS, SoulboltCombat } from '../dist/js/combat/soulbolts.js';
import { rngStream } from '../dist/js/core/rng.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { createFloorGraph, FLOOR_GENERATION } from '../dist/js/run/floorGraph.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createHeroSystems } from '../dist/js/run/heroSystems.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';

const dt=1/120;
const loomBuild=['wyrd-fang','hugin-lens','quenched-rivet','ash-anchor','shieldroot','eir-thread','glade-prism','grave-leash'];
const seeds=['owner-balance-17','owner-balance-26','owner-balance-41','owner-balance-93'];
function fight(room,character,kit){
  const hero=createHeroSystems(character,true);
  const {definition,health,inventory,tactics,movement}=hero;
  inventory.setGeneration(FLOOR_GENERATION);
  for(const id of [definition.starterRelic,...kit].filter(Boolean))inventory.acquire(id,health);
  const totals={wins:0,wounds:0,ticks:0,peakBolts:0};
  const world=makeChamberWorld(room.geometry);
  const entry=Object.keys(room.doors)[0];
  let actor=placeFloorDoors(world,[entry])[0].arrival;
  const enemies=new HostileEncounter(world,room.boss?'warden':'crypt',actor,room.encounter?
    encounterPlan(room.encounter,room.rank):undefined,entry,room.boss);
  const combat=new SoulboltCombat(world,actor,false);
  hero.configureCombat(combat);
  combat.setProfile(inventory.profile());
  combat.setInfusions(inventory.infusions());
  const projectileRules=inventory.projectileRules();
  combat.setProjectileRules(projectileRules);
  combat.setHostileHitHandler((...args)=>enemies.hitAt(...args),()=>enemies.enemies);
  combat.setBlastHandler((point,radius,damage)=>enemies.shockwave(point,radius,damage));
  combat.on('shot',()=>tactics.fired());
  let hand=1;
  for(let tick=0;tick<4800&&!health.state.dead&&!enemies.canLeave(enemies.exit);tick++){
    const live=enemies.enemies.filter(enemy=>enemy.alive);
    if(live.length){
      const target=live.reduce((near,candidate)=>Math.hypot(candidate.x-actor.x,candidate.y-actor.y)<
        Math.hypot(near.x-actor.x,near.y-actor.y)?candidate:near);
      const x=target.x-actor.x,y=target.y-actor.y,distance=Math.max(1,Math.hypot(x,y));
      const radial=distance<75?-.75:distance>155?.85:.15;
      const base=definition.speed*tactics.movementFactor*(definition.ability==='focus'&&distance>85&&distance<135?.15:.78);
      const next=movement.step(world,actor,{x:base*(x*radial-y*hand*.65)/distance,
        y:base*(y*radial+x*hand*.65)/distance},dt);
      const moving=Math.hypot(next.x-actor.x,next.y-actor.y)>.1;
      if(!moving&&tick%24===0)hand=-hand;
      actor=next;
      tactics.step(dt,moving);
      const firing=definition.ability==='precision'?combat.precisionReadout!=='RELEASE NOW':
        !projectileRules?.charge||tick%124<102;
      combat.update(dt,actor,{x:target.x-actor.x,y:target.y-actor.y},firing,tactics.boost(moving));
    }
    health.step(dt);
    enemies.step(dt,actor,health);
    totals.ticks++;
    if(tick%12===0)totals.peakBolts=Math.max(totals.peakBolts,combat.state.activeBolts);
  }
  totals.wins=Number(enemies.canLeave(enemies.exit)&&!health.state.dead);
  totals.wounds=health.state.hits;
  return totals;
}

const characterRuns=[];
for(const [seedIndex,seed] of seeds.entries()){
  const root=createFloorGraph(seed);
  const first=root.rooms[root.rooms[root.start].doors[root.rooms[root.start].forward]];
  const loom=createFloorGraph(seed,10,undefined,FLOOR_GENERATION,'first-thread');
  for(const character of Object.keys(CHARACTER_CATALOG)){
    const early=fight(first,character,[]);
    const late=fight(loom.rooms[loom.boss],character,loomBuild);
    characterRuns.push({seedIndex,character,early,late});
  }
}
const measure=(scenario)=>{
  const runs=characterRuns.map(row=>row[scenario]);
  const winTimes=runs.filter(run=>run.wins).map(run=>run.ticks*dt).sort((first,second)=>first-second);
  return {wins:winTimes.length,attempts:runs.length,medianClearSeconds:Number(winTimes[Math.floor(winTimes.length/2)].toFixed(2)),
    maxWounds:Math.max(...runs.map(run=>run.wounds)),peakBolts:Math.max(...runs.map(run=>run.peakBolts))};
};
const early=measure('early'),late=measure('late');
assert.ok(early.wins>early.attempts*.75,'Too many starting loadouts failed the first chamber');
assert.ok(late.wins>late.attempts*.5,'Too many modest late builds failed the Weaver');
assert.ok(late.medianClearSeconds>early.medianClearSeconds,'The Weaver should outlast a starting chamber');
assert.ok(Math.max(early.peakBolts,late.peakBolts)<=MAX_BOLTS);
console.log(JSON.stringify({early,late,heroes:Object.keys(CHARACTER_CATALOG).length,seeds:seeds.length}));
const outliers=Object.keys(CHARACTER_CATALOG).map(hero=>({
  hero,early:characterRuns.filter(run=>run.character===hero&&run.early.wins).length,
  late:characterRuns.filter(run=>run.character===hero&&run.late.wins).length
})).filter(hero=>hero.early!==seeds.length||hero.late!==seeds.length);
if(outliers.length)console.log('Pilot outcomes needing interpretation',JSON.stringify(outliers));

const encounterTiers=[[1,undefined],[2,undefined],[3,undefined],[7,'crown'],[10,'first-thread']];
const resources=[];
for(const [depth,branch] of encounterTiers){
  const pool=new Set(),bosses=new Set();
  let relicRewards=0;
  for(let index=0;index<120;index++){
    const graph=createFloorGraph('owner-economy-'+index,depth,undefined,FLOOR_GENERATION,branch);
    const boss=graph.rooms[graph.boss].boss;
    bosses.add(boss);
    for(const room of Object.values(graph.rooms)){
      if(room.kind==='combat'&&room.relic){
        relicRewards++;
        pool.add(room.relic.id);
      }
    }
  }
  assert.ok(relicRewards>=120*5);
  assert.ok(pool.size>=6);
  resources.push({depth,distinctRelics:pool.size,relicRewards,bossHealth:[...bosses].map(id=>BOSS_CATALOG[id].hp)});
}
console.log('Seeded reward and health sample',JSON.stringify(resources));

const random=rngStream('owner-combined-builds','relic-selections');
const relics=RELIC_REGISTRY.items.filter(relic=>!relic.pools.includes('thread-artifact'));
const representative=Object.keys(CHARACTER_CATALOG).filter(id=>!id.startsWith('fractured-'));
let cappedCadence=0;
for(let index=0;index<1024;index++){
  const hero=representative[index%representative.length];
  const items=new Set();
  const count=8+(index%17);
  while(items.size<count)items.add(relics[random.int(relics.length)].id);
  const profiles=[items,[...items].reverse()].map(order=>{
    const {inventory,health}=createHeroSystems(hero,true);
    inventory.setGeneration(FLOOR_GENERATION);
    for(const id of order)inventory.acquire(id,health);
    return {stats:inventory.profile(),projectiles:inventory.projectileRules()};
  });
  assert.deepEqual(profiles[0],profiles[1]);
  const {stats}=profiles[0];
  assert.ok(Object.values(stats).every(value=>Number.isFinite(value)&&value>0&&value<=1000));
  assert.ok(stats.cooldown>=.04);
  if(stats.cooldown===.04)cappedCadence++;
}
console.log('1,024 randomly combined inventories formed legal order-independent combat profiles. Cadence floor hits',cappedCadence);
