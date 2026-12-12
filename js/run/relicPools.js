import { RARITY_WEIGHTS, RELIC_REGISTRY } from '../content/relicRegistry.js';
import { pickWeighted } from './encounterSelection.js';
export const RELIC_SOURCE_LABELS = {
    treasure: 'HOARD', boss: 'GUARDIAN', shop: 'MERCHANT', secret: 'SECRET CACHE', divine: 'DIVINE SHRINE', covenant: 'COVENANT',
    specialty: 'RANK TROPHY', forge: 'FORGE', light: 'LIGHTWELL', growth: 'GROVE SHRINE', miniboss: 'CHAMPION TROPHY', gauntlet: 'GAUNTLET PRIZE', wyrd: 'WYRD RELIC'
};
const QUALITY_WEIGHTS = [8, 7, 6, 5, 4];
export function relicPoolWeight(relic, fortune = 0) {
    const rarityBonus = relic.rarity === 'rare' ? 2 : relic.rarity === 'uncommon' ? 1 : 0;
    return RARITY_WEIGHTS[relic.rarity] * QUALITY_WEIGHTS[relic.quality] + fortune * rarityBonus;
}
export function eligibleRelics(pool, context) {
    const owned = new Set(context.owned);
    const groups = new Set(context.owned.map(id => RELIC_REGISTRY.get(id)?.eligibility?.exclusiveGroup).filter(Boolean));
    return RELIC_REGISTRY.forPool(pool).filter(relic => {
        if (owned.has(relic.id))
            return false;
        const rule = relic.eligibility;
        const trial = rule?.lateTrial;
        if (trial && ((context.generation ?? Infinity) >= trial.generation
            ? !context.challenges?.includes(trial.id) : pool === 'specialty'))
            return false;
        return !rule || context.floor >= (rule.minFloor ?? 1) && (!rule.character || rule.character === context.character) &&
            (context.generation === undefined || context.generation >= (rule.minGeneration ?? 1)) &&
            (context.wyrdDonated ?? 0) >= (rule.wyrdDonated ?? 0) && (!rule.veteran || context.veteran) && (!rule.exclusiveGroup || !groups.has(rule.exclusiveGroup)) &&
            (!rule.challenge || context.challenges?.includes(rule.challenge) === true);
    });
}
export function drawRelicFromPool(pool, context, rng) {
    const eligible = eligibleRelics(pool, context);
    return eligible.length ? pickWeighted(eligible, relic => relicPoolWeight(relic, context.fortune), rng) : undefined;
}
export function forgeStock(pool, context, rng) {
    const available = eligibleRelics(pool, context);
    if ((context.generation ?? 0) < 29 || available.length <= 4)
        return available;
    const staples = available.filter(relic => relic.id === 'dwarf-forged-edge' || relic.id === 'quenched-rivet');
    const rotation = available.filter(relic => !staples.includes(relic));
    while (staples.length < 4 && rotation.length) {
        const choice = pickWeighted(rotation, relic => relicPoolWeight(relic, context.fortune), rng);
        rotation.splice(rotation.indexOf(choice), 1);
        staples.push(choice);
    }
    return staples;
}
export function relicOfferPrice(source, relic) {
    if (source === 'shop')
        return 10 + relic.quality * 4;
    if (source === 'covenant')
        return 6 + relic.quality * 3;
    if (source === 'forge')
        return relic.id === 'dwarf-forged-edge' ? 17 : 13;
    return 0;
}
export function matchesRoomOffer(room, relic, offer, generation) {
    return offer.source === room.relicSource && room.offerPool !== undefined && relic.pools.includes(room.offerPool) &&
        (generation === undefined || generation >= (relic.eligibility?.minGeneration ?? 1)) &&
        offer.price === relicOfferPrice(offer.source, relic);
}
