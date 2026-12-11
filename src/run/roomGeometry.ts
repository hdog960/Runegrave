import { reachableFloor } from '../enemies/encounters.js';
import { isPositionFree, makeRootvaultWorld, safeSpawn, type CollisionWorld, type Solid, type Vec2 } from '../physics/world.js';

export type RoomShape = 'standard' | 'long' | 'wide' | 'double';
type Fixture = readonly [x: number, y: number, width: number, height: number];
type Socket = readonly [x: number, y: number];
const DIMENSIONS: Readonly<Record<RoomShape, readonly [number, number]>> = {
  standard: [420, 235], long: [365, 305], wide: [500, 225], double: [510, 315]
};
export const ROOM_VARIANTS = {
  'twin-plinths': { shape: 'standard', title: 'Twin Plinths', weight: 6, fixtures: [[.37,.53,25,22],[.63,.53,25,22]], sockets: [] },
  'broken-shield': { shape: 'standard', title: 'Broken Shield', weight: 5, fixtures: [[.47,.32,48,16],[.60,.70,24,24]], sockets: [] },
  'procession': { shape: 'long', title: 'Procession Hall', weight: 5, fixtures: [[.32,.36,29,45],[.67,.66,29,45]], sockets: [] },
  'ember-stair': { shape: 'long', title: 'Ember Stair', weight: 3, fixtures: [[.67,.33,52,17],[.33,.72,40,19]], sockets: [[.49,.47]] },
  'oath-gallery': { shape: 'wide', title: 'Oath Gallery', weight: 5, fixtures: [[.28,.48,26,52],[.71,.48,26,52]], sockets: [] },
  'furnace-span': { shape: 'wide', title: 'Furnace Span', weight: 3, fixtures: [[.52,.38,42,28]], sockets: [[.35,.64],[.68,.62]] },
  'split-vault': { shape: 'double', title: 'Split Vault', weight: 3, fixtures: [[.50,.26,38,54],[.50,.74,38,54],[.24,.50,25,20],[.75,.50,25,20]], sockets: [] },
  'waystone-crossing': { shape: 'standard', title: 'Waystone Crossing', weight: 7, fixtures: [[.30,.68,34,15],[.64,.34,23,30],[.71,.63,22,19]], sockets: [] },
  'long-ossuary': { shape: 'long', title: 'Long Ossuary', weight: 4, fixtures: [[.51,.31,25,24],[.47,.76,48,17]], sockets: [] },
  'great-hearth': { shape: 'double', title: 'Great Hearth', weight: 2, fixtures: [[.32,.37,30,29],[.68,.63,30,29],[.64,.22,31,19]], sockets: [[.51,.38],[.49,.67]] },
} as const satisfies Record<string, {shape: RoomShape; title: string; weight: number; fixtures: readonly Fixture[]; sockets: readonly Socket[]}>;

export type RoomGeometryId = keyof typeof ROOM_VARIANTS;
export const ROOM_GEOMETRY_IDS = Object.keys(ROOM_VARIANTS) as RoomGeometryId[];

export function makeChamberWorld(id: RoomGeometryId): CollisionWorld {
  const variant = ROOM_VARIANTS[id];
  const [width, height] = DIMENSIONS[variant.shape];
  const world = makeRootvaultWorld(width, height);
  const fixtures = variant.fixtures.map(([x,y,w,h], i): Solid => ({
    id: `chamber-stone:${i}`, kind: 'box',
    x: width*x-w/2, y: world.minY+(world.maxY-world.minY)*y-h/2,
    width: w, height: h
  }));
  return {...world, solids: [...world.solids, ...fixtures]};
}

export const CHAMBER_PAD_RADIUS = 12;
export function placeChamberPads(id: RoomGeometryId, world: CollisionWorld, reserved: readonly Vec2[]): readonly Vec2[] {
  const sockets = ROOM_VARIANTS[id].sockets;
  if (!sockets.length) return [];
  const options = reachableFloor(world, safeSpawn(world)).filter(point =>
    isPositionFree(world, point, CHAMBER_PAD_RADIUS+4) &&
    reserved.every(target => Math.hypot(point.x-target.x, point.y-target.y)>46));
  const placed: Vec2[] = [];
  for (const [x,y] of sockets) {
    const target = {x: world.width*x, y: world.minY+(world.maxY-world.minY)*y};
    let best: Vec2 | undefined;
    let closest = Infinity;
    for (const point of options) {
      const gap = Math.hypot(point.x-target.x, point.y-target.y);
      if (gap>=closest || placed.some(p => Math.hypot(point.x-p.x, point.y-p.y)<64)) continue;
      best = point;
      closest = gap;
    }
    if (!best) throw new Error(`No safe ember placement for ${id}`);
    placed.push(best);
  }
  return placed;
}

export function fitRoomFrame(pixelWidth: number, pixelHeight: number, width: number, height: number) {
  const scale = Math.min(pixelWidth/width, pixelHeight/height);
  return {scale, x: (pixelWidth-width*scale)/2, y: (pixelHeight-height*scale)/2};
}
