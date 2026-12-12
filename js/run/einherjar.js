import { FIXED_DT } from '../physics/fixedStep.js';
export const EINHERJAR_CHALLENGE = 'einherjar-gauntlet';
export const EINHERJAR_PREREQUISITE = 'ember-watch';
export const EINHERJAR_TICKS_PER_SECOND = 1 / FIXED_DT;
export const EINHERJAR_PAR = 45 * EINHERJAR_TICKS_PER_SECOND;
export const EINHERJAR_ARENAS = [
    { boss: 'tithe-keeper', geometry: 'ring-of-witnesses', relic: 'trial-brace' },
    { boss: 'rime-thegn', geometry: 'waystone-crossing', relic: 'hel-glass' },
    { boss: 'runebound-jarless', geometry: 'chain-crossing' }
];
export const validEinherjarTicks = (value) => typeof value === 'number' &&
    Number.isSafeInteger(value) && value >= 0;
export function einherjarTime(ticks) {
    const seconds = Math.floor(ticks / EINHERJAR_TICKS_PER_SECOND);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
