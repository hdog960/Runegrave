import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_CATALOG } from '../dist/js/content/bossCatalog.js';
import { CHALLENGE_IDS,challengeDefinition,isChallenge } from '../dist/js/content/challenges.js';
import { LAST_TRIAL_GENERATION,LAST_TRIALS } from '../dist/js/content/lastTrials.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { runSlot } from '../dist/js/platform/runSaves.js';
import { createChallengeFloor } from '../dist/js/run/challengeFloor.js';
import { mergeCodex } from '../dist/js/run/codex.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { RunLoadout } from '../dist/js/run/loadout.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

test('all 40 curated trials have valid three-wave courses, eight new lock recipes and separate save slots',()=>{
  assert.equal(CHALLENGE_IDS.length,40);
  const signatures=new Set(),slots=new Set();
  for(const [id,trial] of Object.entries(LAST_TRIALS)){
    const floor=createChallengeFloor(id);
    assert.ok(isChallenge(trial.requires)&&!LAST_TRIALS[trial.requires]);
    const boss=floor.rooms[floor.boss];
    assert.equal(boss.boss,trial.boss);
    assert.ok(BOSS_CATALOG[boss.boss]);
    const arena=floor.rooms['1,0'];
    assert.equal(arena.encounter.waves.length,3);
    assert.equal(arena.geometry,trial.geometry);
    assert.equal(arena.relic.id,trial.arenaRelic);
    const loadout=new RunLoadout();
    for(const gear of trial.gear??[])loadout.equip(gear);
    assert.ok(RELIC_REGISTRY.get(trial.starterRelic));
    signatures.add(JSON.stringify([trial.seed,trial.waves,trial.boss]));
    slots.add(runSlot(trial.seed,trial.hero??'wayfarer',id));
    assert.throws(()=>createChallengeFloor(id,LAST_TRIAL_GENERATION-1),/unavailable/);
  }
  assert.equal(signatures.size,8);
  assert.equal(slots.size,8);
});

test('new trial marks unlock trophies on current descents and preserve historic source eligibility',()=>{
  const base={floor:2,character:'wayfarer',owned:[],veteran:true};
  for(const [id,trial] of Object.entries(LAST_TRIALS)){
    const reward=RELIC_REGISTRY.require(trial.rewardRelic);
    assert.equal(reward.name,challengeDefinition(id).reward);
    assert.equal(reward.eligibility.lateTrial.id,id);
    const latest={...base,generation:LAST_TRIAL_GENERATION};
    const earlier={...base,generation:LAST_TRIAL_GENERATION-1};
    assert.ok(!eligibleRelics(reward.pools[0],latest).some(item=>item.id===reward.id));
    assert.ok(eligibleRelics(reward.pools[0],earlier).some(item=>item.id===reward.id));
    assert.ok(!eligibleRelics('specialty',earlier).some(item=>item.id===reward.id));
    assert.ok(eligibleRelics('specialty',{...latest,challenges:[id]}).some(item=>item.id===reward.id));
    const floor=createChallengeFloor(id);
    const victory={attempt:`won-${id}`,seed:trial.seed,room:floor.boss,generation:LAST_TRIAL_GENERATION,
      outcome:'complete',character:trial.hero,boss:trial.boss,challenge:id,actor:{x:190,y:121},world:{x:420,y:235},
      health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
      loadout:{},revealed:[],hoardUnlocked:false,cleared:[[floor.boss,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
    assert.ok(parseRunSnapshot(victory),id);
    assert.ok(mergeCodex(undefined,victory,Date.UTC(2026,11,12)).marks[trial.hero??'wayfarer'].includes(`challenge:${id}`));
  }
});
