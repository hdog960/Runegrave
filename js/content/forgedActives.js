export const FORGED_RELIC_GENERATION = 39;
export const FORGED_ACTIVES = [
    { id: 'rime-bell-active', name: 'Bell of Still Air', rune: 'ᛁ', description: 'Ring against nearby foes to strike with Ice.', color: '#bedfe7',
        cost: 3, minGeneration: FORGED_RELIC_GENERATION, effect: { kind: 'shock', damage: 3, radius: 124, infusion: { element: 'ice', stacks: 2 } } },
    { id: 'boreal-pack', name: 'Boreal Pack', rune: 'ᚷ', description: 'Unwrap a bomb and a key when there is room to carry them.', color: '#c4bc93',
        cost: 4, minGeneration: FORGED_RELIC_GENERATION, effect: { kind: 'pack', amount: 1 } },
    { id: 'copper-quern', name: 'Copper Quern', rune: 'ᚠ', description: 'Grind two silver into one Heart of ritual healing.', color: '#e2a479',
        cost: 3, minGeneration: FORGED_RELIC_GENERATION, effect: { kind: 'ritual', cost: 2, healing: 2 } },
    { id: 'circling-ash-censer', name: 'Circling Ash Censer', rune: 'ᚲ', description: 'Ignite and Poison nearby foes at once.', color: '#e2a48e',
        cost: 4, minGeneration: FORGED_RELIC_GENERATION, effect: { kind: 'shock', damage: 2, radius: 104, infusion: { element: 'fire', stacks: 1 },
            followup: { element: 'poison', stacks: 2 } } }
];
