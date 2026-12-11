import { COMBAT_STATS, RELIC_REGISTRY } from '../content/relicRegistry.js';
const n = (value) => Number(value.toFixed(1)).toString();
const delta = (from, to) => `${n(from)} → ${n(to)}`;
const statDescription = {
    damage: (from, to) => `SOULBOLT DAMAGE  ${delta(from, to)} PER HIT`,
    cooldown: (from, to) => `FIRE INTERVAL  ${n(from * 1000)}ms → ${n(to * 1000)}ms`,
    speed: (from, to) => `SHOT SPEED  ${delta(from, to)}`,
    range: (from, to) => `SHOT RANGE  ${delta(from, to)}`,
    knockback: (from, to) => `KNOCKBACK FORCE  ${delta(from, to)}`
};
export function describeRelicImpact(id, before, after) {
    const relic = RELIC_REGISTRY.require(id);
    const lines = COMBAT_STATS.filter(stat => before.profile[stat] !== after.profile[stat])
        .map(stat => statDescription[stat](before.profile[stat], after.profile[stat]));
    if (before.heartContainers !== after.heartContainers) {
        lines.push(`MAX HEART CAPACITY  ${before.heartContainers} → ${after.heartContainers}`);
    }
    const roomHealing = relic.hooks.filter(hook => hook.event === 'room-clear').reduce((sum, hook) => sum + hook.amount, 0);
    const healed = (after.healedUnits ?? after.heartUnits) - (before.healedUnits ?? before.heartUnits);
    if (roomHealing) {
        lines.push(`HEALED ${n(healed / 2)} HEART NOW · +${roomHealing === 1 ? '½' : n(roomHealing / 2)} PER ROOM CLEAR`);
    }
    else if (healed && before.heartContainers === after.heartContainers) {
        lines.push(`MORTAL HEALTH  ${delta(before.heartUnits / 2, after.heartUnits / 2)} HEARTS`);
    }
    const silver = relic.hooks.filter(hook => hook.event === 'collect-silver').reduce((sum, hook) => sum + hook.amount, 0);
    if (silver)
        lines.push(`SILVER BONUS  0 → +${silver} ON EVERY FUTURE SILVER PICKUP`);
    return lines.join(' · ') || relic.description;
}
