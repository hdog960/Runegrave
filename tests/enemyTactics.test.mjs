import test from 'node:test';
import assert from 'node:assert/strict';
import { HostileEncounter, MAX_ENCOUNTER_ENEMIES } from '../dist/js/enemies/encounters.js';
import { ENEMY_RANKS } from '../dist/js/enemies/enemyRanks.js';
import { DEPTH_ENEMIES } from '../dist/js/content/deepEnemies.js';
import { makeRootvaultWorld, isPositionFree } from '../dist/js/physics/world.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { encounterPlan } from '../dist/js/run/firstSoul.js';
import { threatStatus } from '../dist/js/scene/threatReadout.js';

const step=1/120;
const world=makeRootvaultWorld(420,235);
const hero={x:143,y:133};
const encounter=(waves,rank)=>new HostileEncounter(world,'crypt',hero,{id:'tactics-audit',waves,strength:1,rank});
const strike=(battle,enemy,damage=100,direction={x:0,y:0})=>battle.hitAt(enemy,3,damage,direction);

test('a predictive shot leads actual player movement and follows its locked warning direction',()=>{
  const battle=encounter([['thread-seer']]);
  const health=new MortalHearts();
  const [seer]=battle.enemies;
  Object.assign(seer,{x:250,y:hero.y,cooldown:1});
  battle.step(step,{...hero,y:hero.y-.5},health);
  seer.cooldown=0;
  battle.step(step,hero,health);
  assert.equal(seer.state,'warning');
  assert.equal(battle.projectiles.length,0);
  const warning={dx:seer.dx,dy:seer.dy};
  assert.ok(warning.dx<-.9&&warning.dy>.15);
  seer.windup=step;
  battle.step(step,{...hero,y:hero.y-2},health);
  const [bolt]=battle.projectiles;
  assert.equal(bolt.speed,DEPTH_ENEMIES['thread-seer'].shotSpeed);
  assert.ok(Math.hypot(bolt.dx-warning.dx,bolt.dy-warning.dy)<1e-8);
});

test('a split pending at save time produces two legal children and holds the exit until they fall',()=>{
  const battle=encounter([['shard-husk']],'ironclad');
  const health=new MortalHearts();
  assert.ok(strike(battle,battle.enemies[0]));
  const resumed=encounter([['shard-husk']],'ironclad');
  resumed.restore(battle.exportSave(),{x:world.width,y:world.height});
  assert.equal(resumed.enemies[0].rank,'ironclad');
  resumed.step(step,hero,health);
  const children=resumed.enemies.filter(enemy=>enemy.alive);
  assert.deepEqual(children.map(enemy=>enemy.variant),['husk-shard','husk-shard']);
  assert.ok(children.every(child=>!child.rank&&isPositionFree(world,child,child.radius)));
  assert.equal(new Set(children.map(child=>child.id)).size,2);
  assert.equal(resumed.snapshot.phase,'locked');
  for(const child of children)assert.ok(strike(resumed,child));
  resumed.step(step,hero,health);
  assert.equal(resumed.enemies.length,3);
  assert.equal(resumed.snapshot.phase,'gate');
});

test('reinforcements reserve capacity for later authored enemies',()=>{
  const wave=['shard-husk','shard-husk','knot-weaver'];
  const battle=encounter([wave,wave,wave]);
  const health=new MortalHearts();
  for(let waveNumber=1;waveNumber<=3;waveNumber++){
    assert.equal(battle.snapshot.wave,waveNumber);
    const weaver=battle.enemies.filter(enemy=>enemy.alive&&enemy.variant==='knot-weaver').at(-1);
    assert.ok(weaver);
    Object.assign(weaver,{state:'warning',windup:0});
    battle.step(step,hero,health);
    for(let i=0;i<5&&battle.snapshot.wave===waveNumber&&battle.snapshot.phase==='locked';i++){
      for(const enemy of battle.enemies.filter(enemy=>enemy.alive))strike(battle,enemy);
      battle.step(step,hero,health);
    }
  }
  assert.equal(battle.snapshot.phase,'gate');
  assert.equal(battle.enemies.length,MAX_ENCOUNTER_ENEMIES);
  assert.equal(battle.snapshot.kills,battle.enemies.length);
});

test('the ranked behaviors appear on the seeded route and alter live movement and impact',()=>{
  const first=Object.values(createFloorGraph('ranked',1,undefined,19).rooms);
  const second=Object.values(createFloorGraph('ranked',2,undefined,19).rooms);
  assert.ok(first.filter(room=>room.kind==='combat').every(room=>!room.rank));
  assert.equal(first.find(room=>room.kind==='gauntlet').rank,'quickened');
  assert.deepEqual(new Set(second.flatMap(room=>room.rank?[room.rank]:[])),new Set(Object.keys(ENEMY_RANKS)));
  for(const room of second.filter(room=>room.rank&&room.kind==='combat')){
    assert.equal(encounterPlan(room.encounter,room.rank).rank,room.rank);
    assert.ok([5,8].includes(room.depth));
  }
  const tiers=[undefined,'ironclad','quickened'].map(rank=>encounter([['ash-hound']],rank));
  const results=tiers.map(battle=>{
    const [enemy]=battle.enemies;
    Object.assign(enemy,{x:250,y:hero.y});
    const maxHp=enemy.maxHp;
    strike(battle,enemy,1,{x:1,y:0});
    const push=enemy.x-250;
    const start=enemy.x;
    battle.step(step,hero,new MortalHearts());
    return {maxHp,push,move:start-enemy.x,cooldown:enemy.cooldown,
      label:threatStatus('crypt',battle.snapshot).label};
  });
  const [standard,elite,champion]=results;
  assert.ok(elite.maxHp>standard.maxHp);
  assert.ok(elite.push<standard.push);
  assert.ok(champion.move>standard.move);
  assert.ok(champion.cooldown<standard.cooldown);
  assert.equal(champion.label,ENEMY_RANKS.quickened.label);
});
