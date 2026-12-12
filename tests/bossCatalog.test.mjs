import { FATEBOUND_BOSSES } from '../dist/js/content/fateboundBosses.js';
import { THREAD_BOSSES } from '../dist/js/content/threadGuardians.js';
import { CROWN_BOSSES } from '../dist/js/content/crownGuardians.js';
import { CHALLENGE_IDS, HOARD_TRIAL, FORSAKEN_HOARD, challengeDefinition } from '../dist/js/content/challenges.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOSS_CATALOG, BOSS_IDS, DEFAULT_BOSS, bossPhaseAt } from '../dist/js/content/bossCatalog.js';
import { HostileEncounter } from '../dist/js/enemies/encounters.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { makeRootvaultWorld, isPositionFree } from '../dist/js/physics/world.js';
import { JOTUN_BOSSES } from '../dist/js/content/jotunBosses.js';
import { makeChamberWorld } from '../dist/js/run/roomGeometry.js';
import { placeFloorDoors } from '../dist/js/run/floorDoors.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { threatStatus } from '../dist/js/scene/threatReadout.js';

const dt=1/120;
const hero={x:211,y:101};
const open={...makeRootvaultWorld(420,285),solids:[]};

function finishWarning(battle,enemy,health){
  const planned=enemy.bossCast;
  for(const shots of [planned.shots,...(planned.followup?[planned.followup.shots]:[])]){
    const angle=Math.atan2(enemy.dy,enemy.dx);
    const before=battle.snapshot.shots;
    while(enemy.state==='warning'&&enemy.windup>dt*2){
      battle.step(dt,hero,health);
      assert.equal(battle.snapshot.shots,before,'warning must precede damage');
    }
    for(let i=0;i<4&&battle.snapshot.shots===before;i++)battle.step(dt,hero,health);
    assert.equal(battle.snapshot.shots-before,shots.length);
    const spawned=battle.snapshot.projectiles.slice(-shots.length);
    for(const [i,shot] of shots.entries()){
      const actual=spawned[i];
      assert.equal(actual.damage,shot.damage);
      assert.equal(actual.speed,shot.speed);
      assert.ok(Math.abs(actual.dx-Math.cos(angle+shot.offset))<1e-8);
    }
  }
  assert.equal(enemy.state,'recover');
  return planned.id;
}

test('all seeded boss identities are reachable and stable across replay', () => {
  const seen=new Set();
  for(let i=0;i<300;i++){
    const seed=`boss-${i}`;
    for(const [number,branch] of [[1],[2],[3],[2,'frost-crossing'],[3,'asgard'],[4,'asgard'],[4,'gjoll-below'],[3,'serpents-coil'],[4,'serpents-coil'],[5,'crown'],[6,'crown'],[7,'crown'],[8,'first-thread'],[9,'first-thread'],[10,'first-thread']]){
      const first=createFloorGraph(seed,number,undefined,undefined,branch);
      const second=createFloorGraph(seed,number,undefined,undefined,branch);
      const room=first.rooms[first.boss];
      assert.equal(room.boss,second.rooms[second.boss].boss);
      assert.ok(BOSS_IDS.includes(room.boss));
      assert.equal(room.kind,'boss');
      seen.add(room.boss);
      const champion=Object.values(first.rooms).find(space=>space.kind==='miniboss');
      if(champion)seen.add(champion.boss);
      const oathGuardian=Object.values(first.rooms).find(space=>space.kind==='oath-arena');
      if(oathGuardian)seen.add(oathGuardian.boss);
      const celestial=Object.values(first.rooms).find(space=>space.kind==='celestial-guardian');
      if(celestial)seen.add(celestial.boss);
    }
    const frost=createFloorGraph(seed,1,'niflheim');
    seen.add(frost.rooms[frost.boss].boss);
    const forge=createFloorGraph(seed,1,'svartalfheim');
    seen.add(forge.rooms[forge.boss].boss);
    for(const realm of ['alfheim','vanaheim','muspelheim','jotunheim']){
      const forest=createFloorGraph(seed,1,realm);
      seen.add(forest.rooms[forest.boss].boss);
    }
  }
  for(const [number,route] of [[2,undefined],[3,undefined],[4,'asgard'],[7,'crown']]){
    const floor=createFloorGraph('fatebound-bosses',number,undefined,undefined,route,'fatebound');
    seen.add(floor.rooms[floor.boss].boss);
  }
  for(const id of [...CHALLENGE_IDS,HOARD_TRIAL,FORSAKEN_HOARD])seen.add(challengeDefinition(id).boss);
  assert.deepEqual(seen,new Set(BOSS_IDS));
  assert.equal(seen.size,101);
});

test('every boss advertises and executes its actual scheduled projectile patterns', () => {
  for(const id of BOSS_IDS){
    const definition=BOSS_CATALOG[id];
    for(const phase of definition.phases){
      const battle=new HostileEncounter(open,'warden',hero,undefined,'north',id);
      const enemy=battle.enemies[0];
      Object.assign(enemy,{x:210,y:178,phase:bossPhaseAt(phase.maxHealth,definition)});
      const health=new MortalHearts(12);
      for(const planned of phase.attacks){
        enemy.cooldown=0;
        battle.step(dt,hero,health);
        assert.equal(enemy.state,'warning');
        assert.equal(battle.snapshot.bossId,id);
        assert.match(threatStatus('warden',battle.snapshot).label,new RegExp(definition.short));
        assert.equal(finishWarning(battle,enemy,health),planned.id);
        enemy.windup=0;
        battle.step(dt,hero,health);
        assert.equal(enemy.state,'idle');
        battle.projectiles.length=0;
      }
    }
  }
});

test('bosses spawn legally in compact rooms, transition on real damage, and unlock the exit once', () => {
  for(const id of BOSS_IDS){
    // Jötunn guardians always use Giant’s Hall. Its world geometry stays fixed when
    // the camera shrinks, so probe its real arrival as well as the legacy arena.
    const giant=Object.hasOwn(JOTUN_BOSSES,id);
    const crownIndex=Object.keys(CROWN_BOSSES).indexOf(id),threadIndex=Object.keys(THREAD_BOSSES).indexOf(id);
    const crownFloor=crownIndex>=0?createFloorGraph('boss-camera',crownIndex+5,undefined,undefined,'crown'):
      threadIndex>=0?createFloorGraph('boss-camera',threadIndex+8,undefined,undefined,'first-thread'):undefined;
    const hardIndex=Object.keys(FATEBOUND_BOSSES).indexOf(id);
    const hardRoute=hardIndex>=0?[[2,undefined],[3,undefined],[4,'asgard'],[7,'crown']][hardIndex]:undefined;
    const hardFloor=hardRoute&&createFloorGraph('boss-camera',hardRoute[0],undefined,undefined,hardRoute[1],'fatebound');
    const crownRoom=crownFloor?.rooms[crownFloor.boss]??hardFloor?.rooms[hardFloor.boss];
    const geometry=crownRoom?.geometry??(giant?'giants-hall':undefined);
    const world=geometry?makeChamberWorld(geometry):makeRootvaultWorld(420,148);
    const entry=crownRoom?Object.keys(crownRoom.doors)[0]:giant?'west':'north';
    const start=geometry?placeFloorDoors(world,[entry])[0].arrival:{x:207,y:95};
    const battle=new HostileEncounter(world,'warden',start,undefined,entry,id);
    const enemy=battle.enemies[0];
    const definition=BOSS_CATALOG[id];
    assert.ok(isPositionFree(world,enemy,enemy.radius));
    assert.equal(enemy.hp,definition.hp);
    assert.equal(battle.canLeave(battle.exit),false);
    for(const [index,phase] of definition.phases.entries()){
      if(index===0)continue;
      const target=Math.floor(definition.hp*phase.maxHealth);
      assert.ok(battle.hitAt(enemy,3,enemy.hp-target,{x:1,y:0}));
      assert.equal(battle.snapshot.bossPhase,index+1);
    }
    battle.hitAt(enemy,3,enemy.hp,{x:1,y:0});
    assert.equal(battle.snapshot.bossDefeated,true);
    assert.equal(battle.snapshot.kills,1);
    assert.equal(battle.canLeave(battle.exit),true);
    assert.equal(battle.hitAt(enemy,3,1,{x:1,y:0}),null);
  }
  assert.equal(new HostileEncounter(open,'warden',hero).snapshot.bossId,DEFAULT_BOSS);
});

test('boss catalog and authored alternate artwork are mirrored and precached', () => {
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['content/bossCatalog','enemies/bossArt']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
});

test('a boss damaged into a new phase finishes its already telegraphed attack', () => {
  const battle=new HostileEncounter(open,'warden',hero,undefined,'north','cinder-jarl');
  const enemy=battle.enemies[0];
  Object.assign(enemy,{x:210,y:178,cooldown:0});
  const health=new MortalHearts(12);
  battle.step(dt,hero,health);
  assert.equal(enemy.bossCast.id,'hearth-ring');
  battle.hitAt(enemy,3,20,{x:1,y:0});
  assert.equal(enemy.phase,2);
  assert.equal(finishWarning(battle,enemy,health),'hearth-ring');
  enemy.windup=0;
  battle.step(dt,hero,health);
  enemy.cooldown=0;
  battle.step(dt,hero,health);
  assert.equal(enemy.bossCast.id,'furnace-bloom');
});

test('an expanded guardian restores a pending follow-up without repeating its first cast',()=>{
  const battle=new HostileEncounter(open,'warden',hero,undefined,'north','winter-cairn');
  const [boss]=battle.enemies;
  const health=new MortalHearts(12);
  Object.assign(boss,{x:210,y:178,cooldown:0});
  battle.step(dt,hero,health);
  boss.windup=0;
  battle.step(dt,hero,health);
  assert.equal(boss.bossBurst,true);
  assert.equal(boss.state,'warning');
  const followup=boss.bossCast.followup;
  const resumed=new HostileEncounter(open,'warden',hero,undefined,'north','winter-cairn');
  resumed.restore(battle.exportSave(),{x:open.width,y:open.height});
  const [restored]=resumed.enemies;
  assert.equal(restored.bossBurst,true);
  restored.windup=0;
  resumed.step(dt,hero,health);
  assert.equal(restored.state,'recover');
  assert.deepEqual(resumed.projectiles.map(shot=>shot.speed),followup.shots.map(shot=>shot.speed));
});
