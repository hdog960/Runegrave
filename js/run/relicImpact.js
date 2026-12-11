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
    for (const infusion of relic.infusions ?? [])
        lines.push(`SOULBOLTS APPLY ${infusion.element.toUpperCase()}`);
    if (relic.projectiles?.length)
        lines.push(relic.description);
    if (before.heartContainers !== after.heartContainers) {
        lines.push(`MAX HEART CAPACITY  ${before.heartContainers} → ${after.heartContainers}`);
    }
    const roomHealing = relic.hooks.filter(hook => hook.event === 'room-clear' && hook.effect === 'heal').reduce((sum, hook) => sum + hook.amount, 0);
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
    const silverNow = (after.silver ?? 0) - (before.silver ?? 0);
    if (silverNow)
        lines.push(`+${silverNow} SILVER NOW`);
    for (const kind of ['spirit', 'cursed', 'bone']) {
        const gained = kind === 'bone' ? (after.protection?.bone.length ?? 0) - (before.protection?.bone.length ?? 0) :
            (after.protection?.[kind] ?? 0) - (before.protection?.[kind] ?? 0);
        if (gained)
            lines.push(`+${kind === 'bone' ? gained : n(gained / 2)} ${kind.toUpperCase()} HEART`);
    }
    for (const hook of relic.hooks) {
        if (hook.event !== 'room-clear' || hook.effect === 'heal')
            continue;
        const label = hook.effect === 'bonus-silver' ? `${hook.amount} SILVER` : `${n(hook.amount / 2)} ${hook.effect.toUpperCase()} HEART`;
        lines.push(`+${label} PER ROOM CLEAR`);
    }
    return lines.join(' · ') || relic.description;
}
