import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { LocalCoop } from '../dist/js/run/localCoop.js';

const still={x:0,y:0};
const idle={move:still,aim:still,firing:false,paused:false};
const frame=party=>party.step(1/120,[idle,idle]);

function clear(party){
  for(let frameNumber=0;frameNumber<24&&party.phase==='combat';frameNumber++){
    for(const foe of party.encounter.enemies.filter(foe=>foe.alive))party.encounter.hitAt(foe,0,100,{x:0,y:0},[]);
    frame(party);
  }
}

test('local seats move and fire independently with separate health and shared silver',()=>{
  const party=new LocalCoop('co-op-test',['wayfarer','eira']);
  const [first,second]=party.players;
  assert.equal(first.health.state.containers,3);
  assert.equal(second.health.state.containers,5);
  assert.notEqual(first.inventory,second.inventory);
  const firstStart={...first.point},secondStart={...second.point};
  for(let step=0;step<20;step++)party.step(1/120,[{...idle,move:{x:1,y:0}},{...idle,aim:{x:1,y:0},firing:true}]);
  assert.ok(first.point.x>firstStart.x);
  assert.deepEqual(second.point,secondStart);
  assert.equal(first.combat.state.shots,0);
  assert.ok(second.combat.state.shots>0);
  clear(party);
  assert.equal(party.phase,'gate');
  assert.equal(party.silver,6);
  second.point=party.prizePoint;
  assert.ok(party.use(1));
  assert.equal(second.inventory.state.relics.length,1);
  assert.equal(first.inventory.state.relics.length,0);
  assert.ok(first.health.hurt(2,'co-op-test')==='hurt');
  assert.ok(party.use(0));
  assert.equal(party.silver,1);
  assert.equal(first.health.state.units,first.health.state.maxUnits);
});

test('the co-op gate waits for living players and the final boss has scaled health',()=>{
  const party=new LocalCoop('co-op-gate',['brynja','skadi']);
  const [first,second]=party.players;
  for(let index=1;index<party.roomCount;index++){
    clear(party);
    assert.equal(party.room,index);
    first.point=party.door;
    frame(party);
    assert.equal(party.room,index);
    second.point=party.door;
    frame(party);
    assert.equal(party.room,index+1);
  }
  assert.equal(party.encounter.snapshot.bossId,'rootbound-warden');
  assert.ok(party.encounter.enemies[0].maxHp>BOSS_CATALOG['rootbound-warden'].hp);
  clear(party);
  assert.equal(party.phase,'victory');
});

test('hostile projectiles can hit the second hero without draining the first hero’s health',()=>{
  const party=new LocalCoop('co-op-targets',['wayfarer','eira']);
  const [first,second]=party.players;
  party.encounter.projectiles.push({id:999,x:second.point.x-4,y:second.point.y,dx:1,dy:0,
    speed:100,radius:3.4,damage:1,life:1});
  frame(party);
  assert.equal(first.health.state.hits,0);
  assert.equal(second.health.state.hits,1);
  assert.equal(second.health.state.units,9);
});

test('four seats revive one fallen ally and gift a relic without replaying its pickup',()=>{
  const party=new LocalCoop('four-seat-rootvault',['wayfarer','eira','skadi','brynja']);
  const [one,two,three,four]=party.players;
  assert.equal(party.players.length,4);
  assert.equal(new Set(party.players.map(player=>player.inventory)).size,4);
  const initial=party.players.map(player=>player.health.state.containers);
  assert.deepEqual(initial,[3,5,2,4]);
  for(let tick=0;tick<30&&party.phase==='combat';tick++){
    for(const foe of party.encounter.enemies.filter(foe=>foe.alive))party.encounter.hitAt(foe,0,100,{x:0,y:0},[]);
    party.step(1/120,[idle,idle,idle,idle]);
  }
  assert.equal(party.phase,'gate');
  assert.equal(party.silver,8);
  four.health.hurt(24,'lost-seat');
  assert.equal(four.health.state.dead,true);
  four.point={x:one.point.x+8,y:one.point.y};
  assert.ok(party.use(0));
  assert.equal(four.health.state.units,4);
  assert.equal(party.silver,2);
  two.inventory.acquire('shieldroot',two.health);
  const held=three.health.state.units;
  three.point={x:two.point.x+7,y:two.point.y};
  one.point={x:one.point.x-60,y:one.point.y};
  four.point={x:four.point.x-54,y:four.point.y};
  assert.ok(party.gift(1));
  assert.deepEqual(three.inventory.state.relics,['shieldroot']);
  assert.deepEqual(two.inventory.state.relics,[]);
  assert.equal(three.health.state.units,held);
  assert.equal(party.silver,2);
  for(const player of party.players)player.health.hurt(24,'party-fall');
  for(let tick=0;tick<125;tick++)four.health.step(1/120);
  four.health.hurt(24,'last-seat');
  party.step(1/120,[idle,idle,idle,idle]);
  assert.equal(party.phase,'defeat');
});
