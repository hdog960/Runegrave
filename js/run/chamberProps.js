import { withinRuneBlast } from '../combat/runeBomb.js';
import { reachableFloor, walkableRoute } from '../enemies/encounters.js';
import { isPositionFree, safeSpawn } from '../physics/world.js';
export const propKindAt = (depth) => depth === 4 ? 'wardstone' : depth === 2 || depth === 7 ? 'crate' : undefined;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function worldWithProp(base, prop) {
    const withProp = [...base.solids, { id: prop.id, kind: 'circle', x: prop.point.x, y: prop.point.y, radius: prop.radius }];
    return { ...base, get solids() { return prop.hp > 0 ? withProp : base.solids; } };
}
export function placeChamberProp(base, id, kind, reserved) {
    const origin = safeSpawn(base);
    const radius = kind === 'crate' ? 10 : 12;
    const maxHp = kind === 'crate' ? 4 : 6;
    const desired = { x: base.width * .42, y: (base.minY + base.maxY) / 2 + 21 };
    const points = reachableFloor(base, origin).filter(point => isPositionFree(base, point, radius + 4) &&
        reserved.every(target => distance(point, target) > radius + 29));
    points.sort((a, b) => distance(a, desired) - distance(b, desired));
    for (const point of points) {
        const prop = { id, kind, point, radius, hp: maxHp, maxHp };
        const world = worldWithProp(base, prop);
        const anchor = reserved[0] ?? origin;
        if (reserved.every(target => walkableRoute(world, anchor, target).length))
            return prop;
    }
    throw new Error(`No connected position for ${kind}`);
}
export function hitChamberProp(prop, point, radius, damage) {
    if (prop.hp <= 0 || distance(point, prop.point) > prop.radius + radius)
        return null;
    const dealt = prop.kind === 'wardstone' ? 0 : Math.min(prop.hp, damage);
    prop.hp -= dealt;
    return { id: prop.id, damage: dealt, broken: prop.hp === 0 };
}
export function bombChamberProp(base, prop, origin) {
    if (prop.hp <= 0 || !withinRuneBlast(base, origin, prop.point))
        return false;
    prop.hp = 0;
    return true;
}
