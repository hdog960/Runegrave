import { SOULBOLT_STATS, type CombatProfile } from '../combat/soulbolts.js';
import { COMBAT_STATS, type RelicDefinition, type RelicHook } from '../content/relicRegistry.js';
import type { MortalHearts } from '../health/mortalHearts.js';

/** Apply adds, then multipliers, then limits, in canonical relic order. */
export function relicCombatProfile(owned:readonly RelicDefinition[]):CombatProfile {
  const modifiers=[...owned].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0).flatMap(item=>item.modifiers);
  const profile:Record<keyof CombatProfile,number>={damage:SOULBOLT_STATS.damage,cooldown:SOULBOLT_STATS.cooldown,speed:SOULBOLT_STATS.speed,
    range:SOULBOLT_STATS.range,knockback:SOULBOLT_STATS.knockback};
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

type HealthHook=Extract<RelicHook,{event:'acquire'|'room-clear'}>;
export function applyRelicHealing(hooks:readonly HealthHook[],health:MortalHearts):number {
  let healed=0;
  for(const hook of hooks){
    if(hook.effect==='heal')healed+=health.heal(hook.amount);
    else for(let i=0;i<hook.amount;i++)if(!health.addContainer())break;
  }
  return healed;
}
