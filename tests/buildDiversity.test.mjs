import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SYNERGY_RELICS } from '../dist/js/content/synergyRelics.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { MAX_BOLTS, SoulboltCombat } from '../dist/js/combat/soulbolts.js';

const dt=1/120;
const world={width:420,height:280,minX:16,maxX:404,minY:42,maxY:264,solids:[]};
const hero={x:170,y:150};
const waves=[['coal-wyrm','root-mender'],['grave-lancer','oath-leech'],['tarn-warden','cold-watcher']];
const builds=[
  ['adder-triskelion','glacial-conductor','chorus-seal','prism-of-dawn','iron-wings','hollow-rod','viper-wire'],
  ['barrow-hounds-jaw','amber-sleigh','hunters-cord','spark-compass','hail-nail','sky-sunder','mead-braid']
];

function simulate(items){
  const health=new MortalHearts(12),inventory=new FirstSoulInventory();
  for(const id of items)inventory.acquire(id,health);
  const encounter=new HostileEncounter(world,'crypt',hero,{id:'diversity-test',waves,strength:2,rank:'ironclad'});
  const bolts=new SoulboltCombat(world,hero,false);
  bolts.setProfile(inventory.profile());
  bolts.setInfusions(inventory.infusions());
  bolts.setProjectileRules(inventory.projectileRules());
  bolts.setHostileHitHandler((p,radius,damage,dir,infusions,ignored)=>encounter.hitAt(p,radius,damage,dir,infusions,ignored),
    ()=>encounter.enemies);
  let frames=0,peak=0;
  const seen=new Set();
  for(;frames<2400&&encounter.snapshot.phase==='locked'&&!health.state.dead;frames++){
    const target=encounter.enemies.find(enemy=>enemy.alive);
    const aim=target?{x:target.x-hero.x,y:target.y-hero.y}:{x:0,y:0};
    bolts.update(dt,hero,aim,Boolean(target));
    health.step(dt);
    encounter.step(dt,hero,health);
    peak=Math.max(peak,bolts.state.activeBolts);
    for(const enemy of encounter.enemies)for(const element of Object.keys(enemy.elements?.effects??{}))seen.add(element);
  }
  assert.equal(encounter.snapshot.phase,'gate');
  assert.ok(!health.state.dead);
  assert.ok(peak<=MAX_BOLTS);
  return {frames,peak,hits:bolts.state.hits,health:health.state.units,seen:[...seen].sort()};
}

test('the 21 added relics use real combat and resource interactions with distinct effect signatures',()=>{
  assert.equal(SYNERGY_RELICS.length,21);
  const signatures=new Set();
  for(const {id,infusions,projectiles,hooks} of SYNERGY_RELICS){
    assert.ok(RELIC_REGISTRY.get(id),id);
    const effects=[...infusions??[],...projectiles??[],...hooks];
    assert.ok(effects.length>=2,id);
    signatures.add(JSON.stringify(effects.map(effect=>JSON.stringify(effect)).sort()));
  }
  assert.equal(signatures.size,21);
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  assert.equal(read('../dist/js/content/synergyRelics.js'),read('../js/content/synergyRelics.js'));
  assert.ok(read('../dist/sw.js').includes('./js/content/synergyRelics.js'));
});

test('two high-synergy builds clear the same ranked encounter without unbounded projectiles or order drift',()=>{
  const complete=builds.map(items=>{
    const result=simulate(items);
    assert.deepEqual(simulate(items.toReversed()),result);
    assert.ok(result.hits>=8);
    assert.ok(result.seen.length>=3);
    return result;
  });
  assert.notDeepEqual(complete[0],complete[1]);
});
