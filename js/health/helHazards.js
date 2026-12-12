import { placePulsePads } from './frost.js';
export function deadLightFlags(seconds, offset) {
    const period = 3.6;
    const phase = ((seconds + offset) % period + period) % period;
    return { warning: phase >= .62 && phase < 1.67, active: phase >= 1.67 && phase < 2.29 };
}
export function placeDeadLights(world, reserved) {
    return placePulsePads(world, reserved, [.43, .67], 17, 'dead-light');
}
export function undertowFlags(seconds, offset) {
    const period = 4.5;
    const phase = ((seconds + offset) % period + period) % period;
    return { warning: phase >= .72 && phase < 1.92, active: phase >= 1.92 && phase < 2.58 };
}
export function placeUndertow(world, reserved, guardian) {
    return placePulsePads(world, reserved, guardian ? [.29, .49, .72] : [.37, .68], 18, 'gjoll-undertow');
}
export function hollowChoirFlags(seconds, offset) {
    const period = 4.2;
    const phase = ((seconds + offset) % period + period) % period;
    return { warning: phase >= .53 && phase < 1.38 || phase >= 1.70 && phase < 2.54,
        active: phase >= 1.38 && phase < 1.70 || phase >= 2.54 && phase < 2.94 };
}
