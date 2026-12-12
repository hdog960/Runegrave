import { SOULBOLT_STATS } from '../combat/soulbolts.js';
import { COMBAT_STATS } from '../content/relicRegistry.js';
/** Apply adds, then multipliers, then limits, in canonical relic order. */
export function relicCombatProfile(owned, base = SOULBOLT_STATS, synergyModifiers = []) {
    const modifiers = [...owned].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).flatMap(item => item.modifiers).concat(synergyModifiers);
    const profile = { damage: base.damage, cooldown: base.cooldown, speed: base.speed,
        range: base.range, knockback: base.knockback };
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
export function applyRelicRewards(hooks, health) {
    let healed = 0, silver = 0;
    for (const hook of hooks) {
        switch (hook.effect) {
            case 'heal':
                healed += health.heal(hook.amount);
                break;
            case 'add-container':
                for (let i = 0; i < hook.amount; i++)
                    if (!health.addContainer())
                        break;
                break;
            case 'bonus-silver':
                silver += hook.amount;
                break;
            default: health.grantProtection(hook.effect, hook.amount);
        }
    }
    return { healed, silver };
}
export const materialPools = ['shop', 'hoard', 'deep-hoard', 'rootvault', 'deep-rootvault'];
export function isSimpleRelic(relic) {
    return relic.modifiers.length > 0 && !relic.economy && !relic.hooks.length && !relic.forms?.length && !relic.familiar &&
        !relic.infusions?.length && !relic.projectiles?.length && !relic.eligibility?.exclusiveGroup &&
        relic.pools.some(pool => materialPools.includes(pool));
}
