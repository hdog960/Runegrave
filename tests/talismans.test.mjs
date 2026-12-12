import assert from 'node:assert/strict';
import test from 'node:test';
import { ELEMENTS } from '../dist/js/combat/elements.js';
import { PROJECTILE_LIMITS } from '../dist/js/combat/projectileRules.js';
import { SOULBOLT_STATS } from '../dist/js/combat/soulbolts.js';
import { RELIC_REGISTRY } from '../dist/js/content/relicRegistry.js';
import { TALISMAN_GENERATION,TALISMANS } from '../dist/js/content/talismans.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { codexSection } from '../dist/js/platform/sagaCodex.js';
import { CONSUMABLES } from '../dist/js/run/consumables.js';
import { FirstSoulInventory } from '../dist/js/run/firstSoul.js';
import { RunLoadout } from '../dist/js/run/loadout.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';
import { RunSupplies } from '../dist/js/run/supplies.js';
import { applyTalismanReward,drawTalisman,talismanEffects,talismanPrice,talismanProfile } from '../dist/js/run/talismanEffects.js';

const entries=Object.entries(TALISMANS);
test('150 talismans have distinct effects, normal sources and discoverable Codex entries',()=>{
  const names=new Set(),mechanics=new Set(),seen=new Set();
  for(const [id,item] of entries){
    assert.match(id,/^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!RELIC_REGISTRY.get(id)&&!RELIC_REGISTRY.activeItems.some(active=>active.id===id)&&!Object.hasOwn(CONSUMABLES,id));
    assert.ok(item.rune&&item.color&&item.description&&item.effects.length);
    names.add(item.name);
    mechanics.add(item.effects.map(effect=>JSON.stringify(effect)).sort().join('|'));
    if(item.source)assert.equal(item.minGeneration,TALISMAN_GENERATION);
  }
  assert.equal(entries.length,150);
  assert.equal(names.size,entries.length);
  assert.equal(mechanics.size,entries.length);
  for(const source of ['battle','guardian','hoard','hidden']){
    const expected=entries.filter(([,item])=>item.source===source);
    assert.equal(drawTalisman(source,TALISMAN_GENERATION-1,{int:()=>0}),undefined);
    for(let index=0;index<expected.length;index++){
      const draw=drawTalisman(source,TALISMAN_GENERATION,{int:length=>{assert.equal(length,expected.length);return index;}});
      assert.equal(draw.id,expected[index][0]);
      seen.add(draw.id);
    }
    assert.notEqual(drawTalisman(source,TALISMAN_GENERATION,{int:()=>0},expected[0][0]).id,expected[0][0]);
  }
  assert.equal(seen.size,148);
  const known=codexSection('items',{codex:{items:entries.map(([id])=>id),seen:[],defeated:[],history:[],marks:{}}});
  assert.equal(known.entries.filter(entry=>entry.state==='Talisman').length,150);
});

test('a talisman changes player state through its authored action and stops on replacement',()=>{
  for(const [id,item] of entries){
    const gear=new RunLoadout();
    gear.equip({slot:'talisman',id});
    const effects=talismanEffects(gear.state.talisman);
    for(const effect of effects){
      const health=new MortalHearts(6),inventory=new FirstSoulInventory(),supplies=new RunSupplies();
      health.hurt(5,'test-wound');
      if('trigger' in effect)applyTalismanReward(effects,effect.trigger,health,inventory,supplies);
      switch(effect.kind){
        case 'income':assert.equal(inventory.state.silver,effect.amount,id);break;
        case 'mend':assert.equal(health.state.units,7+effect.amount,id);break;
        case 'protection':assert.equal(effect.heart==='bone'?health.protection.bone[0]:health.protection[effect.heart],effect.amount,id);break;
        case 'supply':assert.equal(supplies.state[effect.supply==='key'?'keys':'bombs'],effect.amount,id);break;
        case 'pickup':assert.ok(effect.amount>0,id);break;
        case 'discount':
          assert.equal(talismanPrice(6,effect.venue,effects),6-effect.amount,id);
          assert.equal(talismanPrice(1,effect.venue,effects),1,id);
          assert.equal(talismanPrice(0,effect.venue,effects),0,id);
          break;
        case 'infusion':assert.ok(ELEMENTS.includes(effect.element),id);break;
        case 'projectile':assert.ok(Object.hasOwn(PROJECTILE_LIMITS,effect.rule),id);break;
        case 'stat':assert.equal(talismanProfile(SOULBOLT_STATS,effects)[effect.stat],SOULBOLT_STATS[effect.stat]*effect.multiplier,id);break;
      }
    }
    const replacement=id==='balm-pin'?'gilt-thread':'balm-pin';
    assert.deepEqual(gear.equip({slot:'talisman',id:replacement}),{slot:'talisman',id});
    assert.notEqual(talismanEffects(gear.state.talisman),effects);
    gear.restore({talisman:{slot:'talisman',id}});
    assert.deepEqual(talismanEffects(gear.state.talisman),effects);
  }
});

test('earlier campaign saves keep the original talismans and reject generation-ineligible equipment',()=>{
  const snapshot={attempt:'talisman-test',seed:'talisman-test',room:'0,0',generation:37,outcome:'running',actor:{x:180,y:110},
    world:{x:420,y:235},health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
    supplies:{keys:0,bombs:0},loadout:{talisman:{slot:'talisman',id:'gilt-thread'}},revealed:[],hoardUnlocked:false,cleared:[],
    currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
  assert.equal(parseRunSnapshot(snapshot).loadout.talisman.id,'gilt-thread');
  snapshot.loadout.talisman.id='ash-signet';
  assert.equal(parseRunSnapshot(snapshot),undefined);
  assert.equal(parseRunSnapshot({...snapshot,generation:TALISMAN_GENERATION}).loadout.talisman.id,'ash-signet');
});
