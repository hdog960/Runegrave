export const MAX_SCRAP = 99;
export const RUNEFORGE_RECIPES = [
    { id: 'rune-rivet', cost: 4 },
    { id: 'runic-ferrule', cost: 6 },
    { id: 'bellows-core', cost: 8 }
];
export function canSalvage(relic) {
    return !relic.pools.some(pool => pool === 'celestial-quest' || pool === 'artifact-archive' || pool === 'fractured-craft' || pool === 'thread-artifact');
}
export class RuneSalvage {
    scrap = 0;
    get amount() { return this.scrap; }
    dismantle(relic) {
        if (!canSalvage(relic))
            return 0;
        const before = this.scrap;
        this.scrap = Math.min(MAX_SCRAP, this.scrap + 2 + relic.quality);
        return this.scrap - before;
    }
    nextRecipe(owned) { return RUNEFORGE_RECIPES.find(recipe => !owned.includes(recipe.id)); }
    spend(cost) {
        if (!Number.isSafeInteger(cost) || cost < 1 || cost > this.scrap)
            return false;
        this.scrap -= cost;
        return true;
    }
    restore(scrap = 0) {
        if (!Number.isSafeInteger(scrap) || scrap < 0 || scrap > MAX_SCRAP)
            throw new RangeError('Invalid saved rune scrap');
        this.scrap = scrap;
    }
}
