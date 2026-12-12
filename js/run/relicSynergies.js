import { LAST_SAGA_SYNERGIES } from '../content/lastSagaSynergies.js';
import { FORGED_SYNERGIES } from '../content/forgedSynergies.js';
export const RELIC_SYNERGIES = [
    { relics: ['shade-loop', 'midnight-reflection'], name: 'Shadow Crossing', description: 'Returning bolts pierce another foe.',
        projectiles: [{ kind: 'pierce', amount: 1 }] },
    { relics: ['brokkr-temper', 'bellows-nail'], name: 'Bellows Return', description: 'Temper adds a ricochet and a second Fire stack per impact.',
        projectiles: [{ kind: 'bounce', amount: 1 }], infusions: [{ element: 'fire', stacks: 1 }] },
    { relics: ['mimirs-sight', 'oracle-stave'], name: 'Many Eyes', description: 'Seeking Soulbolts split on impact.',
        projectiles: [{ kind: 'split', amount: 1 }] },
    { relics: ['kindled-sluice', 'ice-tine'], name: 'Winter Steam', description: 'Fire and Ice volleys pierce and carry Lightning.',
        projectiles: [{ kind: 'pierce', amount: 1 }], infusions: [{ element: 'lightning', stacks: 1 }] },
    { relics: ['norns-hidden-coin', 'loom-clasp'], name: 'Spent Thread', description: 'Earn four extra silver after combat clears.',
        hooks: [{ event: 'room-clear', effect: 'bonus-silver', amount: 4 }] },
    ...FORGED_SYNERGIES,
    ...LAST_SAGA_SYNERGIES
];
export function activeRelicSynergies(owned) {
    return RELIC_SYNERGIES.filter(pair => pair.relics.every(id => owned.has(id)));
}
