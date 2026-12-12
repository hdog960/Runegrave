import test from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGE_IDS, challengeDefinition } from '../dist/js/content/challenges.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { createChallengeFloor } from '../dist/js/run/challengeFloor.js';
import { RunLoadout } from '../dist/js/run/loadout.js';
import { eligibleRelics } from '../dist/js/run/relicPools.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const fixtures={
  'hearth-shift':['eira','hearth-ribbon'],
  'counterwatch':['brynja','counter-seal'],
  'still-winter':['skadi','stilled-spiral'],
  'last-breath':['runa','wake-covenant'],
  'bell-and-thunder':['hroth','storm-braid']
};

test('five character trials each have a usable kit, three enemy waves, a guardian, and a unique reward',()=>{
  assert.ok(Object.keys(fixtures).every(id=>CHALLENGE_IDS.includes(id)));
  for(const [id,[hero,reward]] of Object.entries(fixtures)){
    const trial=challengeDefinition(id),floor=createChallengeFloor(id);
    assert.equal(trial.hero,hero);
    assert.equal(floor.rooms['1,0'].encounter.waves.length,3);
    assert.equal(floor.rooms[floor.boss].boss,trial.boss);
    assert.equal(RELIC_REGISTRY.require(reward).name,trial.reward);
    const loadout=new RunLoadout();
    for(const item of trial.gear)loadout.equip(item);
    assert.ok(Object.values(loadout.state).some(Boolean));
    if(hero==='hroth'){
      assert.equal(loadout.activeReady,false);
      loadout.recharge();
      assert.equal(loadout.activeReady,true);
    }
  }
});

test('each permanent reward requires its earned trial and the correct hero on a new descent',()=>{
  for(const [id,[hero,reward]] of Object.entries(fixtures)){
    const course={floor:3,character:hero,generation:17,owned:[],veteran:true,challenges:[id]};
    const contains=options=>eligibleRelics('specialty',{...course,...options}).some(relic=>relic.id===reward);
    assert.equal(contains({}),true);
    assert.equal(contains({challenges:[]}),false);
    assert.equal(contains({character:'wayfarer'}),false);
    assert.equal(contains({generation:16}),false);
  }
});

test('a saved trial requires its own hero across restores and backup imports',()=>{
  for(const [id,[hero]] of Object.entries(fixtures)){
    const trial=challengeDefinition(id);
    const checkpoint={attempt:'hero-trial',challenge:id,seed:trial.seed,character:hero,generation:17,room:'0,0',
      outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},health:new MortalHearts().exportSave(),
      inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
      hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
    assert.equal(parseRunSnapshot(checkpoint)?.character,hero);
    assert.equal(parseRunSnapshot({...checkpoint,character:'wayfarer'}),undefined);
  }
});
