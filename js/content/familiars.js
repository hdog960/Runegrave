export const FAMILIARS = {
    raven: { name: 'Knot Raven', range: 133, interval: 2.6, damage: 1.6, infusion: { element: 'spectral', stacks: 1 },
        ink: '#dbc9f1', offset: [-19, -7], hunt: 'near' },
    hound: { name: 'Grave Hound', range: 70, interval: 1.85, damage: 2.2, infusion: { element: 'bleed', stacks: 1 },
        ink: '#dcad89', offset: [19, 8], hunt: 'near' },
    moth: { name: 'Rime Moth', range: 110, interval: 2.3, damage: 1.4, infusion: { element: 'ice', stacks: 2 },
        ink: '#b1dce4', offset: [-15, 12], hunt: 'wounded' },
    boar: { name: 'Iron Boar', range: 50, interval: 2.8, damage: 2.6, infusion: { element: 'bleed', stacks: 1 },
        ink: '#c5b19c', offset: [12, -18], hunt: 'near', cleave: 2, push: true },
    otter: { name: 'Storm Otter', range: 148, interval: 3.2, damage: 1.5, infusion: { element: 'lightning', stacks: 1 },
        ink: '#e4d69c', offset: [16, 16], hunt: 'distant' },
    fox: { name: 'Ember Fox', range: 105, interval: 2.65, damage: 2, infusion: { element: 'fire', stacks: 1 },
        ink: '#e5a283', offset: [-23, -17], hunt: 'strong' }
};
export const familiarDefinition = (id) => FAMILIARS[id];
export const FAMILIAR_IDS = Object.keys(FAMILIARS);
export const isFamiliar = (id) => typeof id === 'string' && Object.hasOwn(FAMILIARS, id);
