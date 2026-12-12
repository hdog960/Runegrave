import test from 'node:test';
import assert from 'node:assert/strict';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { makeRootvaultWorld } from '../dist/js/physics/world.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { ELITE_CHAMPIONS } from '../dist/js/content/eliteBosses.js';
import { ELITE_BOSS_ART } from '../dist/js/enemies/eliteBossArt.js';
import { ELITE_ENEMY_ART } from '../dist/js/enemies/eliteEnemyArt.js';
import { campaignPath } from '../dist/js/run/routeGraph.js';

const dt=1/120;
test('a two-charge hunter gives a new warning before changing course, including after restore',()=>{
  const world={...makeRootvaultWorld(420,285),solids:[]};
  const initial={x:230,y:102},alternate={x:250,y:166};
  const plan={id:'two-charge-hunter',waves:[['barrow-rider']],strength:1};
  const battle=new HostileEncounter(world,'crypt',initial,plan);
  const health=new MortalHearts(12);
  const first=battle.enemies[0];
  Object.assign(first,{x:145,y:103,cooldown:0});
  battle.step(dt,initial,health);
  assert.equal(first.state,'warning');
  const before={x:first.dx,y:first.dy};
  for(let frame=0;frame<500&&!(first.state==='warning'&&first.variantUses===1);frame++)battle.step(dt,alternate,health);
  assert.equal(first.state,'warning');
  assert.equal(first.variantUses,1);
  assert.ok(Math.abs(first.dy-before.y)>.25);
  assert.equal(battle.snapshot.shots,0);
  const clone=new HostileEncounter(world,'crypt',alternate,plan);
  clone.restore(battle.exportSave(),{x:world.width,y:world.height});
  const guard=clone.enemies[0];
  assert.equal(guard.state,'warning');
  for(let frame=0;frame<360&&guard.state!=='recover';frame++)clone.step(dt,alternate,new MortalHearts(12));
  assert.equal(guard.state,'recover');
  assert.equal(clone.snapshot.shots,2);
});

test('the original champions and the new elites remain playable, with original silhouettes',()=>{
  const seen=new Set();
  for(const branch of [undefined,'frost-crossing','asgard','gjoll-below','serpents-coil']){
    for(const [index,step] of campaignPath(26,branch).entries()){
      const named=ELITE_CHAMPIONS[step.chapter];
      for(let i=0;i<80;i++){
        const floor=createFloorGraph(`elite-ledger-${i}`,index+1,undefined,26,step.branch);
        const guard=Object.values(floor.rooms).find(room=>room.kind==='miniboss');
        if(guard&&named.includes(guard.boss))seen.add(guard.boss);
      }
    }
  }
  assert.deepEqual(seen,new Set(Object.values(ELITE_CHAMPIONS).flat()));
  assert.equal(new Set(Object.values(ELITE_BOSS_ART).map(portrait=>portrait.rows.join('/'))).size,18);
  assert.equal(new Set(Object.values(ELITE_ENEMY_ART).map(rows=>rows.join('/'))).size,40);
});
