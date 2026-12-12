import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';
const chamber = (...spec) => ({
    ...relic(...spec), pools: ['crown-chambers'], eligibility: { minGeneration: 34 }
});
const hoard = (...spec) => ({
    ...relic(...spec), pools: ['crown-hoard'], eligibility: { minGeneration: 34 }
});
export const CROWN_RELICS = [
    chamber('root-tally', 'Root Tally', 'treasure', 'Spectral bolts travel farther and fight clears grant silver.', { infusions: [imbue('spectral')], modifiers: [scale('range', 1.12)], hooks: [clear('bonus-silver', 2)] }),
    chamber('evening-oar', 'Evening Oar', 'covenant', 'A returning Ice bolt hits harder.', { infusions: [imbue('ice')], projectiles: [rune('return')], modifiers: [add('damage', .34)] }),
    chamber('silt-arch', 'Silt Arch', 'treasure', 'Begin with Spirit protection and fire a piercing shot.', { hooks: [gain('spirit', 2)], projectiles: [rune('pierce')] }),
    chamber('ferry-clapper', 'Ferry Clapper', 'boss', 'A ricochet carries Lightning.', { infusions: [imbue('lightning')], projectiles: [rune('bounce')] }),
    chamber('ash-notebook', 'Ash Notebook', 'secret', 'Fire bolts charge for more damage.', { projectiles: [rune('charge')], infusions: [imbue('fire', 2)] }),
    chamber('ember-quill', 'Ember Quill', 'forge', 'Fast bursts seek enemies and burn.', { projectiles: [rune('homing')], infusions: [imbue('fire')], modifiers: [scale('speed', 1.16)] }),
    chamber('banked-token', 'Banked Token', 'shop', 'Silver piles pay two extra and Soulbolts push harder.', { hooks: [silver(2)], modifiers: [scale('knockback', 1.15)] }),
    chamber('white-coals', 'White Coals', 'forge', 'Split Soulbolts apply Fire and move faster.', { projectiles: [rune('split')], infusions: [imbue('fire')], modifiers: [scale('speed', 1.15)] }),
    chamber('hart-splinter', 'Hart Splinter', 'growth', 'Soulbolts spread Bleed and fly farther.', { projectiles: [rune('multishot')], infusions: [imbue('bleed')], modifiers: [scale('range', 1.12)] }),
    chamber('twig-lens', 'Twig Lens', 'light', 'A beam applies Poison and knocks foes away.', { projectiles: [rune('beam')], infusions: [imbue('poison')], modifiers: [scale('knockback', 1.14)] }),
    chamber('bough-watch', 'Bough Watch', 'miniboss', 'Gain half a Bone Heart. Heavy Soulbolts pierce.', { hooks: [gain('bone', 1)], projectiles: [rune('pierce')], modifiers: [add('damage', .45)] }),
    chamber('bark-skein', 'Bark Skein', 'divine', 'Battle clears mend half a Heart. Soulbolts apply Charm.', { hooks: [clear('heal', 1)], infusions: [imbue('charm')] }),
    chamber('hazel-iris', 'Hazel Iris', 'light', 'Seeking bolts carry Poison and fly farther.', { projectiles: [rune('homing')], infusions: [imbue('poison')], modifiers: [scale('range', 1.18)] }),
    chamber('loosened-rivet', 'Loosened Rivet', 'forge', 'Gain one silver after each fight and fire a strong ricochet.', { hooks: [clear('bonus-silver', 1)], projectiles: [rune('bounce', 2)] }),
    chamber('root-grudge', 'Root Grudge', 'covenant', 'Gain Cursed protection and apply stronger Bleed.', { hooks: [gain('cursed', 2)], infusions: [imbue('bleed', 2)] }),
    hoard('crown-shard', 'Crown Shard', 'treasure', 'Gain a Mortal container and split seeking Soulbolts.', { hooks: [gain('add-container', 1)], projectiles: [rune('split'), rune('homing')] }, 4),
    hoard('lost-spearhead', 'Lost Spearhead', 'treasure', 'Piercing bolts strike harder and apply Lightning.', { projectiles: [rune('pierce', 2)], infusions: [imbue('lightning')], modifiers: [add('damage', .56)] }, 4),
    { ...relic('rootkeepers-clasp', 'Rootkeeper’s Clasp', 'divine', 'Gain a Spirit Heart. Seeking Soulbolts carry Spectral.', { hooks: [gain('spirit', 2)], projectiles: [rune('homing')], infusions: [imbue('spectral'), imbue('poison')] }, 4),
        pools: ['ending'], eligibility: { minGeneration: 34 } }
];
