import { placePulsePads } from './frost.js';
export function deadLightFlags(seconds, offset) {
    const period = 3.6;
    const phase = ((seconds + offset) % period + period) % period;
    return { warning: phase >= .62 && phase < 1.67, active: phase >= 1.67 && phase < 2.29 };
}
export function placeDeadLights(world, reserved) {
    return placePulsePads(world, reserved, [.43, .67], 17, 'dead-light');
}
