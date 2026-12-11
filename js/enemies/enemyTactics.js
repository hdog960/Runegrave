export const ASH_DASH = { speed: 142, duration: .36 };
const LEAD_SECONDS = .65;
/** Intercept a moving target at a fixed bolt speed. Long-range leads stop at the forecast horizon. */
export function predictiveAim(origin, target, velocity, shotSpeed) {
    const x = target.x - origin.x, y = target.y - origin.y;
    const a = shotSpeed ** 2 - velocity.x ** 2 - velocity.y ** 2;
    const b = 2 * (x * velocity.x + y * velocity.y);
    const distance = x * x + y * y;
    const flight = a > 0 ? Math.min(LEAD_SECONDS, (b + Math.sqrt(b * b + 4 * a * distance)) / (2 * a)) : 0;
    const dx = x + velocity.x * flight, dy = y + velocity.y * flight;
    const length = Math.hypot(dx, dy);
    return length > 1e-8 ? { x: dx / length, y: dy / length } : { x: 0, y: 1 };
}
