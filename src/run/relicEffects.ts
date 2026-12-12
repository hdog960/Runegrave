import { SOULBOLT_STATS, type CombatProfile } from '../combat/soulbolts.js';
import { COMBAT_STATS, type CombatModifier, type RelicDefinition, type RelicHook } from '../content/relicRegistry.js';
import type { MortalHearts } from '../health/mortalHearts.js';

/** Apply adds, then multipliers, then limits, in canonical relic order. */
export function relicCombatProfile(owned:readonly RelicDefinition[],base:CombatProfile=SOULBOLT_STATS,
  synergyModifiers:readonly CombatModifier[]=[]):CombatProfile {
  const modifiers=[...owned].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0).flatMap(item=>item.modifiers).concat(synergyModifiers);
  const profile:Record<keyof CombatProfile,number>={damage:base.damage,cooldown:base.cooldown,speed:base.speed,
    range:base.range,knockback:base.knockback};
  for(const stat of COMBAT_STATS){
    let add=0,multiplier=1;
    for(const modifier of modifiers){
      if(modifier.stat!==stat)continue;
      if(modifier.operation==='add')add+=modifier.value;
      else multiplier*=modifier.value;
    }
    const scaled=(profile[stat]+add)*multiplier;
    const minimum=stat==='cooldown'?.04:.01;
    profile[stat]=Number.isNaN(scaled)?minimum:Math.max(minimum,Math.min(1000,scaled));
  }
  return profile;
}

export type RewardEvent=Exclude<RelicHook['event'],'collect-silver'>;
type RewardHook=Extract<RelicHook,{event:RewardEvent}>;
export function applyRelicRewards(hooks:readonly RewardHook[],health:MortalHearts):Readonly<{healed:number;silver:number}> {
  let healed=0,silver=0;
  for(const hook of hooks){
    switch(hook.effect){
      case 'heal': healed+=health.heal(hook.amount);break;
      case 'add-container':
        for(let i=0;i<hook.amount;i++)if(!health.addContainer())break;
        break;
      case 'bonus-silver': silver+=hook.amount;break;
      default: health.grantProtection(hook.effect,hook.amount);
    }
  }
  return {healed,silver};
}

export const materialPools:readonly string[]=['shop','hoard','deep-hoard','rootvault','deep-rootvault'];
export function isSimpleRelic(relic:RelicDefinition):boolean {
  return relic.modifiers.length>0&&!relic.economy&&!relic.hooks.length&&!relic.forms?.length&&!relic.familiar&&
    !relic.infusions?.length&&!relic.projectiles?.length&&!relic.eligibility?.exclusiveGroup&&
    relic.pools.some(pool=>materialPools.includes(pool));
}
