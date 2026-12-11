import { reachableFloor } from '../enemies/encounters.js';
import { safeSpawn, type CollisionWorld, type Vec2 } from '../physics/world.js';
import type { ExitDirection } from './wayfinding.js';
import { DOOR_OFFSET } from './floorGraph.js';

export const FLOOR_DOOR_RADIUS = 14;
export type FloorDoor = Readonly<{ direction: ExitDirection; point: Vec2; arrival: Vec2 }>;
const distance = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y);

function nearest(points: readonly Vec2[], target: Vec2): Vec2 {
  let best = points[0];
  if (!best) throw new Error('No reachable floor position');
  for (const point of points) if (distance(point, target) < distance(best, target)) best = point;
  return best;
}

export function placeFloorDoors(world: CollisionWorld, directions: readonly ExitDirection[]): FloorDoor[] {
  const floor = reachableFloor(world, safeSpawn(world));
  const middleY = (world.minY + world.maxY) / 2;
  const targets: Record<ExitDirection, Vec2> = {
    north: { x: world.width * .38, y: world.minY + 10 },
    south: { x: world.width * .62, y: world.maxY - 10 },
    west: { x: world.minX + 19, y: middleY },
    east: { x: world.maxX - 19, y: middleY }
  };
  const doors: { direction: ExitDirection; point: Vec2 }[] = [];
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
