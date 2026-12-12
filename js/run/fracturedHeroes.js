export const FRACTURED_GENERATION = 21;
export const FRACTURED_HEROES = {
    'fractured-vargr': { standard: 'wayfarer', endingReward: 'vargrs-knot', rules: { relicCapacity: 5 } },
    'fractured-eira': { standard: 'eira', endingReward: 'eiras-ember', rules: { recovery: 'ritual-only' } }
};
export function isFracturedHero(id) {
    return typeof id === 'string' && Object.hasOwn(FRACTURED_HEROES, id);
}
export const FUSION_RECIPES = [
    { components: ['hugin-lens', 'eir-thread'], result: 'wyrd-skein' },
    { components: ['shieldroot', 'raven-hoard'], result: 'iron-braid' },
    { components: ['storm-feather', 'wyrd-fang'], result: 'thunder-braid' }
];
export function availableFusion(relics) {
    return FUSION_RECIPES.find(recipe => !relics.includes(recipe.result) && recipe.components.every(id => relics.includes(id)));
}
export const HEARTH_OFFERINGS = ['banked-hearth', 'hearth-debt'];
export function availableHearthOffering(relics) {
    return HEARTH_OFFERINGS.find(id => !relics.includes(id));
}
