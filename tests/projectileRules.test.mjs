import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SoulboltCombat, SOULBOLT_STATS, MAX_BOLTS } from '../dist/js/combat/soulbolts.js';
import { compileProjectileRules, PROJECTILE_LIMITS } from '../dist/js/combat/projectileRules.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';

const world={width:420,height:235,minX:16,maxX:404,minY:50,maxY:224,solids:[]};
const wall={kind:'box',id:'test-wall',x:201,y:69,width:15,height:135};
const origin={x:102,y:132},east={x:1,y:0},tick=1/120;
const rule=(kind,amount=1)=>({kind,amount});
const step=(combat,ticks,firing=false,hero=origin,aim=east)=>{
  for(let i=0;i<ticks;i++)combat.update(tick,hero,aim,firing);
};
const engine=(modifiers,space=world)=>{
  const combat=new SoulboltCombat(space,origin,false);
  combat.setProjectileRules(compileProjectileRules(modifiers));
  return combat;
};
const target=(id,x,y)=>({id,kind:'effigy',x,y,radius:9,hp:40,maxHp:40,alive:true,flash:0,respawn:0});
const neutral={x:0,y:0};

test('projectile relics cover every rule and compose in a bounded order-independent profile',()=>{
  const modifiers=RELIC_REGISTRY.items.flatMap(item=>item.projectiles??[]);
  assert.deepEqual(new Set(modifiers.map(item=>item.kind)),new Set(Object.keys(PROJECTILE_LIMITS)));
  const all=Array.from({length:8},()=>modifiers).flat();
  assert.deepEqual(compileProjectileRules(all),PROJECTILE_LIMITS);
  assert.deepEqual(compileProjectileRules(all.toReversed()),compileProjectileRules(all));
});

test('homing steers toward a visible opponent and pierce hits each enemy once',()=>{
  const guided=engine([rule('homing',3)]);
  guided.targets.push(target('side',218,101));
  assert.ok(guided.fire(origin,east));
  step(guided,110);
  assert.ok(guided.targets[0].hp<40);
  const combat=engine([rule('pierce')]);
  const fight=new HostileEncounter(world,'crypt',origin,{id:'piercing-test',strength:1,waves:[['sentinel','sentinel']]});
  Object.assign(fight.enemies[0],{x:178,y:origin.y});
  Object.assign(fight.enemies[1],{x:231,y:origin.y});
  combat.setHostileHitHandler((p,radius,damage,_direction,infusions,ignored)=>fight.hitAt(p,radius,damage,neutral,infusions,ignored),
    ()=>fight.enemies);
  const impacts=[];
  combat.on('impact',event=>{if(event.targetId)impacts.push(event.targetId);});
  assert.ok(combat.fire(origin,east));
  step(combat,115);
  assert.deepEqual(impacts,fight.enemies.map(enemy=>enemy.id));
  assert.deepEqual(fight.enemies.map(enemy=>enemy.hp),[6,6]);
});

test('ricochets reflect on the true solid and returning bolts can strike again on the return leg',()=>{
  const bounced=engine([rule('bounce')],{...world,solids:[wall]});
  assert.ok(bounced.fire(origin,east));
  step(bounced,62);
  const bounce=bounced.bolts.find(bolt=>bolt.active);
  assert.ok(bounce.x<wall.x&&bounce.dx<0);
  assert.equal(bounce.flight.bounces,0);
  const returning=engine([rule('return'),rule('pierce')]);
  returning.targets.push(target('twice',193,origin.y));
  assert.ok(returning.fire(origin,east));
  step(returning,170);
  assert.equal(returning.targets[0].hp,40-2*SOULBOLT_STATS.damage);
  assert.equal(returning.state.activeBolts,0);
});

test('holding and releasing charge commits one stronger shot, and multishot creates a real symmetric spread',()=>{
  const combat=engine([rule('charge'),rule('multishot',2)]);
  step(combat,51,true);
  assert.equal(combat.state.shots,0);
  assert.ok(combat.charging>.34);
  combat.update(tick,origin,east,false);
  const shots=combat.bolts.filter(bolt=>bolt.active);
  assert.equal(shots.length,3);
  assert.ok(shots.every(bolt=>bolt.damage>SOULBOLT_STATS.damage));
  assert.ok(Math.abs(shots[0].dy+shots[2].dy)<1e-10);
  assert.ok(Math.abs(shots[1].dy)<1e-10);
  assert.equal(combat.charging,0);
});

test('a piercing beam reaches visible targets immediately and stops at the same collision as a bolt',()=>{
  const combat=engine([rule('beam'),rule('pierce',2),rule('bounce')],{...world,solids:[wall]});
  combat.targets.push(target('clear',156,origin.y),target('behind',245,origin.y));
  combat.update(tick,origin,east,true);
  assert.equal(combat.targets[0].hp,38);
  assert.equal(combat.targets[1].hp,40);
  assert.equal(combat.state.activeBolts,0);
  assert.equal(combat.beams.length,1);
  const [beam]=combat.beams;
  assert.ok(beam.to.x<=wall.x&&beam.to.x>combat.targets[0].x);
  step(combat,20);
  assert.equal(combat.beams.length,0);
});

test('split children inherit elements while recursion and concurrent projectile counts stay bounded',()=>{
  const combat=engine([rule('split',2),rule('multishot',4),rule('bounce',3)],{...world,solids:[wall]});
  combat.setProfile({...SOULBOLT_STATS,cooldown:.04,speed:770});
  combat.setInfusions([{element:'fire',stacks:1}]);
  let observed=false;
  for(let i=0;i<1100;i++){
    step(combat,1,true);
    assert.ok(combat.state.activeBolts<=MAX_BOLTS);
    for(const b of combat.bolts.filter(bolt=>bolt.active&&bolt.damage<SOULBOLT_STATS.damage)){
      observed=true;
      assert.equal(b.flight.rules.split,0);
      assert.equal(b.flight.rules.multishot,0);
      assert.deepEqual(b.infusions,[{element:'fire',stacks:1}]);
    }
  }
  assert.ok(observed);
});

test('projectile modifiers are included in both static layouts',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['combat/projectileRules','content/projectileRelics']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});
