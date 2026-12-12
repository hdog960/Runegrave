import { TALISMANS } from '../content/talismans.js';
const EMPTY = [];
export const talismanEffects = (item) => item ? TALISMANS[item.id].effects : EMPTY;
export function drawTalisman(source, generation, rng, held) {
    const eligible = Object.entries(TALISMANS).filter(([id, item]) => id !== held && item.source === source && item.minGeneration <= generation);
    if (!eligible.length)
        return;
    return { slot: 'talisman', id: eligible[rng.int(eligible.length)][0] };
}
export function talismanPrice(price, venue, effects) {
    const discount = effects.find(effect => effect.kind === 'discount' && effect.venue === venue);
    return discount?.kind === 'discount' ? Math.max(Math.min(1, price), price - discount.amount) : price;
}
export function talismanProfile(profile, effects) {
    const next = { ...profile };
    for (const effect of effects)
        if (effect.kind === 'stat') {
            next[effect.stat] = Math.min(1000, Math.max(effect.stat === 'cooldown' ? .04 : .01, next[effect.stat] * effect.multiplier));
        }
    return next;
}
export function applyTalismanReward(effects, trigger, health, inventory, supplies) {
    for (const effect of effects) {
        if (!('trigger' in effect) || effect.trigger !== trigger)
            continue;
        switch (effect.kind) {
            case 'income':
                inventory.awardSilver(effect.amount);
                break;
            case 'mend':
                health.heal(effect.amount);
                break;
            case 'protection':
                health.grantProtection(effect.heart, effect.amount);
                break;
            case 'supply':
                supplies.collect(effect.supply, effect.amount);
                break;
        }
    }
}
