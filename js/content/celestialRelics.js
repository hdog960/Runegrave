import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';
const celestial = (pool, ...spec) => ({ ...relic(...spec), pools: [pool] });
export const CELESTIAL_RELICS = [
    celestial('celestial-quest', 'sun-lens', 'Sun Lens', 'divine', 'Opens the Glass Meridian and guides Soulbolts toward enemies.', { projectiles: [rune('homing')] }),
    celestial('celestial-quest', 'star-lens', 'Star Lens', 'divine', 'Opens the Advocate’s Court and lets Soulbolts pierce farther.', { projectiles: [rune('pierce')], modifiers: [scale('range', 1.11)] }),
    celestial('celestial-quest', 'meridian-sigil', 'Meridian Sigil', 'treasure', 'Shows the Vault Sanctuary your victory. Lightning bolts gain range, and each clear restores half a Heart.', { hooks: [clear('heal', 1)], infusions: [imbue('lightning')], modifiers: [scale('range', 1.13)] }, 4),
    celestial('celestial-quest', 'advocates-orbit', 'Advocate’s Orbit', 'treasure', 'Gain a filled Bone Heart. Soulbolts split, return, and deal more damage.', { hooks: [gain('bone', 2)], projectiles: [rune('return'), rune('split')], modifiers: [add('damage', .9)] }, 4)
];
