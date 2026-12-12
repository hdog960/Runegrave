import { placePulsePads } from './frost.js';
export function placeRockfalls(world, reserved, guardian) {
    return placePulsePads(world, reserved, guardian ? [.30, .51, .73] : [.38, .67], 19, 'jotun-rockfall');
}
export function rockfallFlags(seconds, offset) {
    const period = 3.6;
    const phase = ((seconds + offset) % period + period) % period;
    return { warning: phase >= .7 && phase < 1.78, active: phase >= 1.78 && phase < 2.05 };
}
