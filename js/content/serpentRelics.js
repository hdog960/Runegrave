import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';
const serpent = (pool, ...spec) => ({ ...relic(...spec), pools: [pool] });
export const SERPENT_RELICS = [
    serpent('serpent-chambers', 'salt-marrow', 'Salt Marrow', 'forge', 'Gain a Bone Heart. Short Soulbolts build Poison.', { hooks: [gain('bone', 2)], infusions: [imbue('poison')], modifiers: [scale('range', .9)] }),
    serpent('serpent-chambers', 'tidal-pin', 'Tidal Pin', 'forge', 'Fast Soulbolts ricochet and carry Lightning.', { projectiles: [rune('bounce')], infusions: [imbue('lightning')], modifiers: [scale('speed', 1.13)] }),
    serpent('serpent-chambers', 'shed-ribbon', 'Shed Ribbon', 'forge', 'Split your Soulbolts and heal half a Heart after battle.', { hooks: [clear('heal', 1)], projectiles: [rune('split')] }),
    serpent('serpent-chambers', 'fang-sheath', 'Fang Sheath', 'forge', 'Charge heavier Soulbolts that build Poison.', { projectiles: [rune('charge')], modifiers: [add('damage', .85)], infusions: [imbue('poison')] }),
    serpent('serpent-chambers', 'green-keel', 'Green Keel', 'forge', 'Slow piercing shots travel farther and deliver Spectral.', { projectiles: [rune('pierce')], infusions: [imbue('spectral')], modifiers: [scale('range', 1.2), scale('speed', .85)] }),
    serpent('serpent-chambers', 'jaw-latch', 'Jaw Latch', 'forge', 'Gain a Cursed Heart and fire returning bolts.', { hooks: [gain('cursed', 2)], projectiles: [rune('return')] }),
    serpent('serpent-chambers', 'molted-fiber', 'Molted Fiber', 'forge', 'Seeking Soulbolts travel farther and apply Poison.', { projectiles: [rune('homing')], infusions: [imbue('poison')], modifiers: [scale('range', 1.16)] }),
    serpent('serpent-chambers', 'weight-of-silt', 'Weight of Silt', 'forge', 'Shots hit harder and bounce. Clearing combat earns silver.', { hooks: [clear('bonus-silver', 2)], projectiles: [rune('bounce')], modifiers: [add('damage', .6)] }),
    serpent('serpent-heart-chambers', 'pulse-buckle', 'Pulse Buckle', 'forge', 'Soulbolts return with Poison and Lightning.', { projectiles: [rune('return')], infusions: [imbue('poison'), imbue('lightning')] }),
    serpent('serpent-heart-chambers', 'salt-tongue', 'Salt Tongue', 'forge', 'Split harder-hitting short shots into a cluster.', { projectiles: [rune('split')], modifiers: [add('damage', .75), scale('range', .86)] }),
    serpent('serpent-heart-chambers', 'rib-sigil', 'Rib Sigil', 'forge', 'Gain a filled Bone Heart. Piercing Soulbolts build Spectral.', { hooks: [gain('bone', 2)], projectiles: [rune('pierce')], infusions: [imbue('spectral')] }),
    serpent('serpent-heart-chambers', 'vascular-thread', 'Vascular Thread', 'forge', 'Gain half a Spirit Heart on a clear. Bolts ricochet.', { hooks: [clear('spirit', 1)], projectiles: [rune('bounce')] }),
    serpent('serpent-heart-chambers', 'lattice-shard', 'Lattice Shard', 'forge', 'Charge a piercing bolt for heavier damage.', { projectiles: [rune('charge'), rune('pierce')], modifiers: [add('damage', .72)] }),
    serpent('serpent-heart-chambers', 'amber-valve', 'Amber Valve', 'forge', 'Bind a Cursed Heart. Fast bolts kindle enemies.', { hooks: [gain('cursed', 2)], infusions: [imbue('fire')], modifiers: [scale('speed', 1.13)] }),
    serpent('serpent-heart-chambers', 'poison-tally', 'Poison Tally', 'forge', 'Spread a wider volley of Poison bolts. Each clear pays silver.', { hooks: [clear('bonus-silver', 2)], projectiles: [rune('multishot')], infusions: [imbue('poison')] }),
    serpent('serpent-heart-chambers', 'coiled-salt', 'Coiled Salt', 'forge', 'Restore half a Heart after combat. Soulbolts reach farther.', { hooks: [clear('heal', 1)], modifiers: [scale('range', 1.14)] }),
    serpent('serpent-heart-hoard', 'valve-of-tides', 'Valve of Tides', 'treasure', 'Gain a Mortal container. Ricocheting bolts apply Poison and Frost.', { hooks: [gain('add-container', 1)], projectiles: [rune('bounce')], infusions: [imbue('poison'), imbue('ice')] }, 4),
    serpent('serpent-heart-hoard', 'green-chambers', 'Green Chambers', 'treasure', 'Bind Spirit protection and shoot two Poison stacks with splitting bolts.', { hooks: [gain('spirit', 4)], projectiles: [rune('split')], infusions: [imbue('poison', 2)] }, 4),
    serpent('serpent-hoard', 'heart-current', 'Heart Current', 'treasure', 'Gain a Mortal container and a filled Bone Heart. Bolts travel faster.', { hooks: [gain('add-container', 1), gain('bone', 2)], modifiers: [scale('speed', 1.19)] }, 4),
    serpent('serpent-hoard', 'living-crest', 'Living Crest', 'treasure', 'Gain Spirit protection after combat. Seeking bolts deliver two Poison stacks.', { hooks: [clear('spirit', 1)], projectiles: [rune('homing')], infusions: [imbue('poison', 2)] }, 4),
    serpent('ending', 'broken-coil', 'Broken Coil', 'treasure', 'Earned from the Serpent’s Coil. Soulbolts ricochet and carry Poison.', { projectiles: [rune('bounce')], infusions: [imbue('poison')] }, 4)
];
