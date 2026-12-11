import { placePulsePads } from './frost.js';
import { emberPadFlags, touchesActiveEmber } from './emberTrial.js';
import { HERO_RADIUS } from '../physics/world.js';
export function placeForgeHazards(world, reserved) {
    return placePulsePads(world, reserved, [.40, .66], 14, 'forge-hazard');
}
export const isPress = (pad) => pad.id.endsWith(':1');
export function forgeHazardFlags(seconds, pad) {
    if (!isPress(pad))
        return emberPadFlags(seconds, pad.phase);
    const phase = ((seconds + pad.phase) % 3.2 + 3.2) % 3.2;
    return { warning: phase >= .52 && phase < 1.25, active: phase >= 1.25 && phase < 1.68 };
}
export function forgeContact(pad, hero) {
    if (!isPress(pad))
        return touchesActiveEmber(pad, hero) ? 1 : 0;
    return pad.active && Math.abs(pad.x - hero.x) < pad.radius + HERO_RADIUS - 2 &&
        Math.abs(pad.y - hero.y) < pad.radius * .62 + HERO_RADIUS - 2 ? 2 : 0;
}
