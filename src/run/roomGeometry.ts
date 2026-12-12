import { LIBRARY_VARIANTS } from './chamberLibrary.js';
import { reachableFloor } from '../enemies/encounters.js';
import { isPositionFree, makeRootvaultWorld, safeSpawn, type CollisionWorld, type Solid, type Vec2 } from '../physics/world.js';

export type RoomShape = 'standard' | 'long' | 'wide' | 'double';
type Fixture = readonly [x: number, y: number, width: number, height: number];
type Socket = readonly [x: number, y: number];
const DIMENSIONS: Readonly<Record<RoomShape, readonly [number, number]>> = {
  standard: [420, 235], long: [365, 305], wide: [500, 225], double: [510, 315]
};
const STANDARD_VARIANTS = {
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

const SPECIAL_VARIANTS={
  'pillar-passage':{shape:'long',title:'Pillar Passage',weight:4,fixtures:[[.32,.36,31,42],[.68,.47,31,42],[.40,.72,36,19]],sockets:[[.57,.26],[.52,.69]]},
  'ring-of-witnesses':{shape:'double',title:'Ring of Witnesses',weight:4,fixtures:[[.35,.35,26,30],[.67,.35,26,30],[.35,.67,26,30],[.67,.67,26,30]],sockets:[[.49,.48],[.79,.58]]},
  'broken-procession':{shape:'wide',title:'Broken Procession',weight:4,fixtures:[[.35,.34,63,22],[.65,.66,63,22]],sockets:[[.46,.67],[.59,.33]]},
  'chain-crossing':{shape:'double',title:'Chain Crossing',weight:4,fixtures:[[.27,.43,42,36],[.69,.38,35,33],[.48,.71,38,35]],sockets:[[.48,.32],[.71,.68]]},
  'cairn-wheel':{shape:'wide',title:'Cairn Wheel',weight:4,fixtures:[[.41,.47,35,34],[.59,.47,35,34]],sockets:[[.32,.68],[.70,.34]]},
  'iron-choir':{shape:'standard',title:'Iron Choir',weight:4,fixtures:[[.43,.30,35,22],[.59,.70,35,22]],sockets:[[.34,.66],[.67,.36]]}
} as const satisfies Record<string, {shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const ASGARD_VARIANTS={
  'span-buttresses':{shape:'wide',title:'Span Buttresses',weight:6,fixtures:[[.23,.37,26,42],[.43,.68,56,16],[.72,.37,27,40]],sockets:[]},
  'gilt-steps':{shape:'long',title:'Gilt Steps',weight:5,fixtures:[[.37,.38,38,24],[.61,.53,38,24],[.32,.70,24,29]],sockets:[]},
  'raven-balcony':{shape:'double',title:'Raven Balcony',weight:4,fixtures:[[.29,.39,62,18],[.71,.39,62,18],[.50,.67,48,23]],sockets:[]},
  'folded-court':{shape:'standard',title:'Folded Court',weight:5,fixtures:[[.36,.34,24,36],[.68,.34,30,20],[.61,.73,39,18]],sockets:[]}
} as const satisfies Record<string, {shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const ASGARD_ARENAS={
  'sky-stair-arena':{shape:'wide',title:'Sky Stair',weight:1,fixtures:[[.29,.43,24,39],[.69,.62,24,39]],sockets:[]},
  'empty-throne-arena':{shape:'double',title:'The Empty Throne',weight:1,fixtures:[[.32,.58,25,40],[.68,.58,25,40]],sockets:[]}
} as const satisfies Record<string, {shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const NASTROND_VARIANTS={
  'beached-skiff':{shape:'wide',title:'Beached Skiff',weight:6,fixtures:[[.28,.43,54,20],[.68,.31,26,35],[.73,.73,43,17]],sockets:[]},
  'shore-cut':{shape:'long',title:'Shore Cut',weight:5,fixtures:[[.26,.44,40,32],[.68,.63,37,24]],sockets:[]},
  'unpaid-pier':{shape:'double',title:'Unpaid Pier',weight:4,fixtures:[[.29,.30,60,26],[.50,.72,39,26],[.73,.33,39,22]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const NASTROND_ARENA={
  'tally-stone-arena':{shape:'wide',title:'Tally Stone',weight:1,fixtures:[[.30,.41,28,33],[.72,.62,28,33]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const RARE_VARIANTS={
  'wyrd-knot':{shape:'double',title:'Wyrd Chamber',weight:1,fixtures:[[.35,.37,28,27],[.64,.37,28,27],[.50,.72,38,24]],sockets:[]},
  'twin-rune-steps':{shape:'standard',title:'Rune Reversal',weight:1,fixtures:[[.47,.26,47,18],[.52,.72,46,19]],sockets:[]},
  'buried-crawlspace':{shape:'long',title:'Buried Crawlspace',weight:1,fixtures:[[.40,.33,31,35],[.53,.55,36,27],[.72,.75,19,35]],sockets:[]},
  'veiled-market':{shape:'wide',title:'Veiled Trader',weight:1,fixtures:[[.29,.25,46,19],[.68,.46,18,34],[.29,.74,46,19]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const CHECKPOINT_VARIANTS={
  'moss-vault':{shape:'standard',title:'Moss Vault',weight:4,fixtures:[[.27,.28,30,16],[.49,.66,40,24],[.74,.40,19,30]],sockets:[]},
  'broken-iron-way':{shape:'wide',title:'Broken Iron Way',weight:4,fixtures:[[.36,.36,40,20],[.64,.63,36,20]],sockets:[[.49,.45],[.73,.34]]},
  'winter-barrows':{shape:'long',title:'Winter Barrows',weight:4,fixtures:[[.28,.44,29,45],[.48,.67,24,28],[.73,.40,36,24]],sockets:[]},
  'door-of-rime':{shape:'standard',title:'Door of Rime',weight:4,fixtures:[[.31,.62,25,26],[.59,.38,39,30]],sockets:[[.34,.36],[.70,.61]]},
  'furnace-crossing':{shape:'wide',title:'Furnace Crossing',weight:4,fixtures:[[.43,.35,52,22],[.57,.68,45,27]],sockets:[]},
  'under-iron-arches':{shape:'long',title:'Under Iron Arches',weight:4,fixtures:[[.34,.35,22,48],[.68,.63,22,45]],sockets:[[.61,.27],[.47,.67]]},
  'prismatic-dais':{shape:'standard',title:'Prismatic Dais',weight:4,fixtures:[[.27,.26,28,28],[.51,.64,44,24],[.73,.41,25,31]],sockets:[]},
  'sunlight-steps':{shape:'long',title:'Sunlight Steps',weight:4,fixtures:[[.38,.35,36,24],[.54,.50,22,18],[.67,.68,42,25]],sockets:[[.33,.56],[.67,.32]]},
  'briar-causeway':{shape:'standard',title:'Briar Causeway',weight:4,fixtures:[[.42,.31,51,24],[.58,.64,51,26]],sockets:[]},
  'loam-hollows':{shape:'double',title:'Loam Hollows',weight:4,fixtures:[[.28,.38,18,37],[.71,.39,37,27],[.55,.72,37,20]],sockets:[[.43,.34],[.47,.56]]},
  'spent-ferry':{shape:'wide',title:'Spent Ferry',weight:4,fixtures:[[.42,.28,64,22],[.61,.65,47,24]],sockets:[]},
  'echoing-crypt':{shape:'long',title:'Echoing Crypt',weight:4,fixtures:[[.31,.32,27,30],[.65,.43,30,29],[.43,.72,24,31]],sockets:[[.27,.56],[.71,.60]]},
  'spear-promenade':{shape:'wide',title:'Spear Promenade',weight:4,fixtures:[[.27,.48,27,47],[.55,.32,30,22],[.73,.57,30,32]],sockets:[]},
  'struck-gallery':{shape:'double',title:'Struck Gallery',weight:4,fixtures:[[.34,.32,49,23],[.57,.68,49,24],[.74,.35,20,31]],sockets:[[.42,.50],[.30,.68]]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const DEEP_REALM_VARIANTS={
  'flint-hall':{shape:'wide',title:'Flint Hall',weight:4,fixtures:[[.26,.31,31,27],[.66,.57,56,21],[.74,.30,35,18]],sockets:[[.44,.60]]},
  'riven-mound':{shape:'long',title:'Riven Mound',weight:4,fixtures:[[.32,.40,38,33],[.51,.70,29,27],[.72,.44,33,24]],sockets:[[.47,.33]]},
  'frost-fen':{shape:'wide',title:'Frost Fen',weight:4,fixtures:[[.28,.44,36,25],[.54,.30,56,19],[.69,.72,28,34]],sockets:[]},
  'ice-cloister':{shape:'double',title:'Ice Cloister',weight:4,fixtures:[[.30,.33,22,45],[.70,.33,22,45],[.48,.70,49,22]],sockets:[]},
  'quench-yard':{shape:'standard',title:'Quench Yard',weight:4,fixtures:[[.26,.64,41,22],[.48,.39,34,39],[.73,.56,32,19]],sockets:[]},
  'rail-lock':{shape:'long',title:'Rail Lock',weight:4,fixtures:[[.34,.31,54,19],[.66,.60,54,19]],sockets:[[.48,.37],[.53,.70]]},
  'glare-terrace':{shape:'wide',title:'Glare Terrace',weight:4,fixtures:[[.29,.37,51,19],[.47,.64,23,23],[.74,.45,42,32]],sockets:[]},
  'glass-race':{shape:'long',title:'Glass Race',weight:4,fixtures:[[.31,.29,29,23],[.57,.49,43,17],[.71,.73,29,23]],sockets:[[.38,.66]]},
  'burr-cut':{shape:'double',title:'Burr Cut',weight:4,fixtures:[[.30,.34,21,36],[.63,.39,49,19],[.53,.69,30,32]],sockets:[]},
  'dogrose-pool':{shape:'standard',title:'Dogrose Pool',weight:4,fixtures:[[.28,.63,49,19],[.52,.38,39,26],[.74,.67,22,33]],sockets:[[.35,.35]]},
  'ember-chapel':{shape:'double',title:'Ember Chapel',weight:4,fixtures:[[.37,.34,42,28],[.64,.62,49,23],[.38,.75,27,27]],sockets:[]},
  'coal-basin':{shape:'wide',title:'Coal Basin',weight:4,fixtures:[[.26,.47,44,20],[.50,.32,40,26],[.71,.61,44,22]],sockets:[]},
  'loom-terraces':{shape:'long',title:'Loom Terraces',weight:4,fixtures:[[.32,.39,49,26],[.68,.61,57,26]],sockets:[[.60,.33]]},
  'stone-spindles':{shape:'wide',title:'Stone Spindles',weight:4,fixtures:[[.30,.33,22,48],[.53,.66,20,37],[.74,.40,20,45]],sockets:[]},
  'toll-weir':{shape:'standard',title:'Toll Weir',weight:4,fixtures:[[.29,.35,30,23],[.53,.55,53,22],[.75,.70,31,25]],sockets:[]},
  'broken-net':{shape:'long',title:'Broken Net',weight:4,fixtures:[[.28,.58,24,36],[.48,.31,45,20],[.70,.60,43,25]],sockets:[[.48,.72]]},
  'lamp-porch':{shape:'wide',title:'Lamp Porch',weight:4,fixtures:[[.28,.33,25,39],[.50,.63,18,37],[.72,.34,25,39]],sockets:[]},
  'golden-nave':{shape:'double',title:'Golden Nave',weight:4,fixtures:[[.32,.38,34,19],[.69,.38,34,19],[.51,.70,60,26]],sockets:[]},
  'jaw-step':{shape:'standard',title:'Jaw Step',weight:4,fixtures:[[.30,.36,30,19],[.53,.61,29,32],[.72,.46,52,19]],sockets:[]},
  'suture-walk':{shape:'long',title:'Suture Walk',weight:4,fixtures:[[.27,.41,21,35],[.52,.32,33,19],[.67,.71,48,24]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const MUSPEL_VARIANTS={
  'ember-cistern':{shape:'wide',title:'Ember Cistern',weight:6,fixtures:[[.31,.38,52,22],[.72,.62,51,25]],sockets:[]},
  'quenchway':{shape:'long',title:'Quenchway',weight:5,fixtures:[[.33,.33,25,38],[.63,.58,34,22],[.44,.75,34,24]],sockets:[]},
  'ash-terraces':{shape:'double',title:'Ash Terraces',weight:5,fixtures:[[.35,.31,49,24],[.67,.47,31,28],[.35,.71,41,24]],sockets:[]},
  'slag-barge':{shape:'standard',title:'Slag Barge',weight:4,fixtures:[[.37,.28,36,18],[.49,.54,48,20],[.71,.68,34,27]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const MUSPEL_ARENA={'crown-of-scales':{shape:'wide',title:'Crown of Scales',weight:1,
  fixtures:[[.31,.58,18,33],[.72,.43,18,33]],sockets:[]}} as const satisfies
  Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const JOTUN_VARIANTS={
  'collapsed-aqueduct':{shape:'wide',title:'Collapsed Aqueduct',weight:6,fixtures:[[.29,.36,61,22],[.68,.69,70,24]],sockets:[]},
  'burden-stairs':{shape:'long',title:'Burden Stairs',weight:5,fixtures:[[.28,.28,34,58],[.71,.60,35,67]],sockets:[]},
  'abandoned-lift':{shape:'double',title:'Abandoned Lift',weight:6,fixtures:[[.33,.36,59,35],[.67,.36,59,35],[.50,.72,51,21]],sockets:[]},
  'scree-cut':{shape:'standard',title:'Scree Cut',weight:5,fixtures:[[.29,.50,34,47],[.68,.34,50,23],[.72,.74,43,22]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const JOTUN_ARENAS={
  'giants-hall':{shape:'wide',title:'Giant’s Hall',weight:1,fixtures:[[.27,.36,30,34],[.73,.64,30,34]],sockets:[]},
  'cairn-gate':{shape:'double',title:'Cairn Gate',weight:1,fixtures:[[.26,.28,35,26],[.74,.28,35,26],[.28,.72,45,22],[.72,.72,45,22]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const HEL_ECHO_VARIANTS={
  'drowned-archive':{shape:'double',title:'Drowned Archive',weight:5,fixtures:[[.25,.34,56,24],[.70,.35,37,29],[.51,.74,48,16]],sockets:[]},
  'pilgrims-reach':{shape:'wide',title:'Pilgrims’ Reach',weight:6,fixtures:[[.33,.35,29,31],[.63,.66,35,28]],sockets:[]},
  'veil-chapel':{shape:'long',title:'Veil Chapel',weight:5,fixtures:[[.35,.34,47,25],[.60,.68,47,27]],sockets:[]},
  'seam-vault':{shape:'standard',title:'Seam Vault',weight:5,fixtures:[[.29,.38,23,37],[.72,.57,22,34]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const HEL_HIDDEN_ARENAS={
  'surety-crypt':{shape:'wide',title:'Surety Crypt',weight:1,fixtures:[[.20,.33,23,43],[.80,.33,23,43],[.51,.69,33,19]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const CELESTIAL_VARIANTS={
  'sun-spokes':{shape:'wide',title:'Sun Spokes',weight:5,fixtures:[[.31,.37,24,41],[.67,.63,24,41]],sockets:[]},
  'vault-ring':{shape:'double',title:'Vault Ring',weight:5,fixtures:[[.35,.32,28,29],[.65,.32,28,29],[.35,.68,27,29],[.65,.68,27,29]],sockets:[]},
  'measured-ascent':{shape:'long',title:'Measured Ascent',weight:5,fixtures:[[.33,.31,44,20],[.69,.69,44,20],[.52,.50,26,23]],sockets:[]},
  'sun-wheel':{shape:'standard',title:'Sun Wheel',weight:5,fixtures:[[.32,.35,35,18],[.62,.67,36,21]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const CELESTIAL_SHRINES={
  'meridian-shrine':{shape:'wide',title:'Meridian Sanctuary',weight:1,fixtures:[[.25,.33,27,25],[.74,.33,28,25]],sockets:[]},
  'orbit-shrine':{shape:'double',title:'Vault Sanctuary',weight:1,fixtures:[[.24,.36,29,37],[.76,.36,29,37],[.50,.70,29,27]],sockets:[]},
  'glass-meridian':{shape:'wide',title:'Glass Meridian',weight:1,fixtures:[[.28,.67,21,28],[.72,.34,21,28]],sockets:[]},
  'advocates-court':{shape:'double',title:'Advocate’s Court',weight:1,fixtures:[[.30,.31,23,28],[.70,.31,23,28],[.30,.71,23,28],[.70,.71,23,28]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const SERPENT_VARIANTS={
  'sediment-door':{shape:'standard',title:'Sediment Door',weight:5,fixtures:[[.36,.40,31,22],[.67,.65,29,20]],sockets:[]},
  'vein-bridge':{shape:'wide',title:'Vein Bridge',weight:6,fixtures:[[.30,.29,41,29],[.70,.70,41,29]],sockets:[]},
  'white-ribs':{shape:'long',title:'White Ribs',weight:6,fixtures:[[.28,.31,24,57],[.68,.65,25,56]],sockets:[]},
  'farmed-silt':{shape:'double',title:'Farmed Silt',weight:4,fixtures:[[.29,.34,35,34],[.67,.34,36,34],[.48,.70,56,22]],sockets:[]},
  'molted-filaments':{shape:'wide',title:'Molted Filaments',weight:4,fixtures:[[.28,.65,50,21],[.54,.37,28,39],[.75,.64,30,29]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const SERPENT_ARENAS={
  'jaw-hinge':{shape:'wide',title:'Jaw Hinge',weight:1,fixtures:[[.29,.41,25,30],[.70,.66,21,28]],sockets:[]},
  'heart-lattice':{shape:'double',title:'Heart Lattice',weight:1,fixtures:[[.30,.34,23,33],[.72,.34,23,34],[.40,.72,29,25],[.73,.71,25,30]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;

const REALITY_LOOM={
  'reality-loom':{shape:'double',title:'Reality Loom',weight:1,fixtures:[[.27,.28,25,35],[.71,.28,25,35],[.49,.70,34,20]],sockets:[]}
} as const satisfies Record<string,{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
export const ROOM_VARIANTS={...LIBRARY_VARIANTS,...STANDARD_VARIANTS,...SPECIAL_VARIANTS,...ASGARD_VARIANTS,...ASGARD_ARENAS,...NASTROND_VARIANTS,...NASTROND_ARENA,
  ...RARE_VARIANTS,...CHECKPOINT_VARIANTS,...DEEP_REALM_VARIANTS,...MUSPEL_VARIANTS,...MUSPEL_ARENA,...JOTUN_VARIANTS,...JOTUN_ARENAS,...HEL_ECHO_VARIANTS,...HEL_HIDDEN_ARENAS,...CELESTIAL_VARIANTS,...CELESTIAL_SHRINES,...SERPENT_VARIANTS,...SERPENT_ARENAS,...REALITY_LOOM};
export type RoomGeometryId=keyof typeof ROOM_VARIANTS;
export const ROOM_GEOMETRY_IDS=Object.keys(STANDARD_VARIANTS) as (keyof typeof STANDARD_VARIANTS)[];
export const SERPENT_GEOMETRY_IDS=Object.keys(SERPENT_VARIANTS) as (keyof typeof SERPENT_VARIANTS)[];
export const CELESTIAL_GEOMETRY_IDS=Object.keys(CELESTIAL_VARIANTS) as (keyof typeof CELESTIAL_VARIANTS)[];
export const HEL_ECHO_GEOMETRY_IDS=Object.keys(HEL_ECHO_VARIANTS) as (keyof typeof HEL_ECHO_VARIANTS)[];
export const JOTUN_GEOMETRY_IDS=Object.keys(JOTUN_VARIANTS) as (keyof typeof JOTUN_VARIANTS)[];
export const MUSPEL_GEOMETRY_IDS=Object.keys(MUSPEL_VARIANTS) as (keyof typeof MUSPEL_VARIANTS)[];
export const SPECIAL_GEOMETRY_IDS=Object.keys(SPECIAL_VARIANTS) as (keyof typeof SPECIAL_VARIANTS)[];
export const ASGARD_GEOMETRY_IDS=Object.keys(ASGARD_VARIANTS) as (keyof typeof ASGARD_VARIANTS)[];
export const NASTROND_GEOMETRY_IDS=Object.keys(NASTROND_VARIANTS) as (keyof typeof NASTROND_VARIANTS)[];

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
