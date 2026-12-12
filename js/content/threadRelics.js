import { UNWRITTEN_LOOM_GENERATION } from '../run/firstThread.js';
import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';
const threads = (...spec) => ({
    ...relic(...spec), pools: ['thread-chambers'], eligibility: { minGeneration: 35 }
});
const treasure = (...spec) => ({
    ...relic(...spec), pools: ['thread-hoard'], eligibility: { minGeneration: 35 }
});
const remembered = (...spec) => ({
    ...relic(...spec), pools: ['thread-artifact'], eligibility: { minGeneration: 35 }
});
export const THREAD_RELICS = [
    remembered('shuttle-pin', 'First Shuttle Pin', 'secret', 'Gain half a Spirit Heart. Soulbolts apply Spectral.', { hooks: [gain('spirit', 1)], infusions: [imbue('spectral')] }, 4),
    remembered('broken-measure', 'Broken Measure', 'secret', 'Soulbolts travel farther and apply Ice.', { infusions: [imbue('ice')], modifiers: [scale('range', 1.16)] }, 4),
    remembered('unbound-thread', 'Unbound Thread', 'secret', 'One silver after combat. Seeking Soulbolts apply Charm.', { hooks: [clear('bonus-silver', 1)], projectiles: [rune('homing')], infusions: [imbue('charm')] }, 4),
    threads('unfired-brass', 'Unfired Brass', 'forge', 'A charge fires a stronger bolt that pierces the first enemy.', { projectiles: [rune('charge'), rune('pierce')], modifiers: [add('damage', .37)] }),
    threads('bent-minute', 'Bent Minute', 'specialty', 'Fast Ice bolts bounce from chamber walls.', { infusions: [imbue('ice')], projectiles: [rune('bounce')], modifiers: [scale('cooldown', .94)] }),
    threads('ash-before-fire', 'Ash Before Fire', 'forge', 'Soulbolts carry both Fire and Spectral.', { infusions: [imbue('fire'), imbue('spectral')], modifiers: [scale('speed', 1.12)] }),
    threads('silent-anvil', 'Silent Anvil', 'forge', 'Gain half a Bone Heart. Soulbolts push farther and split.', { hooks: [gain('bone', 1)], projectiles: [rune('split')], modifiers: [scale('knockback', 1.14)] }),
    threads('unlit-petal', 'Unlit Petal', 'light', 'A sweeping beam applies Poison.', { projectiles: [rune('beam')], infusions: [imbue('poison')] }),
    threads('starless-dew', 'Starless Dew', 'growth', 'Heal half a Heart after battle. Soulbolts carry Charm.', { hooks: [clear('heal', 1)], infusions: [imbue('charm')] }),
    threads('pale-ovule', 'Pale Ovule', 'growth', 'A quick returning Soulbolt applies Bleed.', { projectiles: [rune('return')], infusions: [imbue('bleed')], modifiers: [scale('speed', 1.23)] }),
    treasure('green-clock', 'Green Clock', 'treasure', 'Gain a Mortal container. Fast split bolts apply Lightning.', { hooks: [gain('add-container', 1)], projectiles: [rune('split')], infusions: [imbue('lightning')], modifiers: [scale('speed', 1.15)] }, 4),
    treasure('tongs-of-rime', 'Tongs of Rime', 'treasure', 'A piercing beam applies Ice and pushes farther.', { projectiles: [rune('beam'), rune('pierce')], infusions: [imbue('ice', 2)], modifiers: [scale('knockback', 1.18)] }, 4),
    { ...relic('loom-witness', 'Loom Witness', 'secret', 'A returning bolt applies Spectral. An unwounded clear grants half a Spirit Heart.', { projectiles: [rune('return')], infusions: [imbue('spectral')],
            hooks: [{ event: 'clean-clear', effect: 'spirit', amount: 1 }] }, 4),
        pools: ['thread-artifact'], eligibility: { minGeneration: UNWRITTEN_LOOM_GENERATION } },
    { ...relic('thread-unbroken', 'Thread Unbroken', 'divine', 'Returning Soulbolts carry Ice and Spectral. Open a chest to gain half an Eternal Heart.', { projectiles: [rune('return')], infusions: [imbue('ice'), imbue('spectral')],
            hooks: [{ event: 'chest-open', effect: 'eternal', amount: 1 }] }, 4),
        pools: ['ending'], eligibility: { minGeneration: UNWRITTEN_LOOM_GENERATION } }
];
