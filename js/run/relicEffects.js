import { SOULBOLT_STATS } from '../combat/soulbolts.js';
import { COMBAT_STATS } from '../content/relicRegistry.js';
/** Apply adds, then multipliers, then limits, in canonical relic order. */
export function relicCombatProfile(owned) {
    const modifiers = [...owned].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).flatMap(item => item.modifiers);
    const profile = { damage: SOULBOLT_STATS.damage, cooldown: SOULBOLT_STATS.cooldown, speed: SOULBOLT_STATS.speed,
        range: SOULBOLT_STATS.range, knockback: SOULBOLT_STATS.knockback };
    for (const stat of COMBAT_STATS) {
        let add = 0, multiplier = 1;
        for (const modifier of modifiers) {
            if (modifier.stat !== stat)
                continue;
            if (modifier.operation === 'add')
                add += modifier.value;
            else
                multiplier *= modifier.value;
        }
        const scaled = (profile[stat] + add) * multiplier;
        const minimum = stat === 'cooldown' ? .04 : .01;
        profile[stat] = Number.isNaN(scaled) ? minimum : Math.max(minimum, Math.min(1000, scaled));
    }
    return profile;
}
export function applyRelicHealing(hooks, health) {
    let healed = 0;
    for (const hook of hooks) {
        if (hook.effect === 'heal')
            healed += health.heal(hook.amount);
        else
            for (let i = 0; i < hook.amount; i++)
                if (!health.addContainer())
                    break;
    }
    return healed;
}
