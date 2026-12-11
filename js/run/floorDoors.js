import { reachableFloor } from '../enemies/encounters.js';
import { safeSpawn } from '../physics/world.js';
import { DOOR_OFFSET } from './floorGraph.js';
export const FLOOR_DOOR_RADIUS = 14;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function nearest(points, target) {
    let best = points[0];
    if (!best)
        throw new Error('No reachable floor position');
    for (const point of points)
        if (distance(point, target) < distance(best, target))
            best = point;
    return best;
}
export function placeFloorDoors(world, directions) {
    const floor = reachableFloor(world, safeSpawn(world));
    const middleY = (world.minY + world.maxY) / 2;
    const targets = {
        north: { x: world.width * .38, y: world.minY + 10 },
        south: { x: world.width * .62, y: world.maxY - 10 },
        west: { x: world.minX + 19, y: middleY },
        east: { x: world.maxX - 19, y: middleY }
    };
    const doors = [];
    for (const direction of directions) {
        const spaced = floor.filter(point => doors.every(door => distance(point, door.point) >= 42));
        doors.push({ direction, point: nearest(spaced, targets[direction]) });
    }
    const approaches = floor.filter(point => doors.every(door => distance(point, door.point) > FLOOR_DOOR_RADIUS + 10));
    return doors.map(({ direction, point }) => {
        const [dx, dy] = DOOR_OFFSET[direction];
        return { direction, point, arrival: nearest(approaches, { x: point.x - dx * 31, y: point.y - dy * 31 }) };
    });
}
