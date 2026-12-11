export const FAMILIARS = {
    raven: { name: 'Knot Raven', range: 133, interval: 2.6, damage: 1.6, infusion: { element: 'spectral', stacks: 1 }, ink: '#dbc9f1' },
    hound: { name: 'Grave Hound', range: 70, interval: 1.85, damage: 2.2, infusion: { element: 'bleed', stacks: 1 }, ink: '#dcad89' }
};
export const FAMILIAR_IDS = Object.keys(FAMILIARS);
export const isFamiliar = (id) => typeof id === 'string' && Object.hasOwn(FAMILIARS, id);
