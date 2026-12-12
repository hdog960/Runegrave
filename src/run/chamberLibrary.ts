import type { FloorBiome } from '../content/realmCatalog.js';
import type { RoomShape } from './roomGeometry.js';

export const ROOM_LIBRARY_GENERATION=43;
type Fixture=readonly [number,number,number,number];
type Socket=readonly [number,number];
type Layout=Readonly<{shape:RoomShape;title:string;weight:number;fixtures:readonly Fixture[];sockets:readonly Socket[]}>;
const room=(title:string,shape:RoomShape,fixtures:readonly Fixture[],sockets:readonly Socket[]=[]):Layout=>
  ({title,shape,weight:4,fixtures,sockets});

export const LIBRARY_VARIANTS={
  'three-burial-arches':room('Three Burial Arches','wide',[[.28,.45,26,52],[.47,.31,50,22],[.73,.61,27,44]],[[.49,.68]]),
  'stone-over-water':room('Stone over Water','double',[[.35,.36,43,23],[.67,.49,31,55],[.36,.73,46,19]],[[.54,.26],[.66,.72]]),
  'split-floe-hall':room('Split Floe Hall','wide',[[.31,.37,42,24],[.54,.72,37,20],[.75,.42,34,32]]),
  'pitch-of-white-stone':room('Pitch of White Stone','long',[[.33,.32,38,19],[.52,.55,27,35],[.72,.70,42,20]]),
  'empty-striking-bed':room('Empty Striking Bed','standard',[[.29,.43,29,29],[.54,.69,54,19],[.70,.37,28,34]]),
  'span-of-crucibles':room('Span of Crucibles','wide',[[.27,.67,34,34],[.48,.36,38,28],[.70,.65,25,35]]),
  'gloss-of-noon':room('Gloss of Noon','double',[[.29,.31,31,40],[.53,.52,38,30],[.75,.69,28,36]]),
  'window-over-the-glen':room('Window over the Glen','long',[[.36,.34,39,24],[.66,.43,35,45],[.44,.71,32,29]]),
  'rootscar-steps':room('Rootscar Steps','standard',[[.29,.60,32,32],[.51,.37,48,28],[.75,.63,23,41]]),
  'loam-under-moss':room('Loam under Moss','double',[[.31,.32,40,22],[.70,.40,54,26],[.45,.71,36,21]]),
  'double-vent-prow':room('Double-Vent Prow','wide',[[.35,.34,50,19],[.55,.62,33,28],[.74,.41,27,23]]),
  'clinker-isle':room('Clinker Isle','double',[[.33,.46,50,20],[.57,.31,34,31],[.68,.71,41,24]]),
  'the-tilted-ledge':room('The Tilted Ledge','long',[[.28,.36,26,50],[.50,.67,48,20],[.72,.40,39,26]]),
  'a-stair-cut-in-scree':room('A Stair Cut in Scree','wide',[[.34,.29,46,23],[.52,.57,37,30],[.71,.73,43,19]]),
  'vaults-of-the-eldest':room('Vaults of the Eldest','standard',[[.27,.42,31,34],[.67,.38,39,20],[.59,.74,37,22]],[[.40,.65]]),
  'birch-bones-at-gjoll':room('Birch Bones at Gjöll','double',[[.30,.70,47,29],[.51,.42,29,41],[.72,.58,37,37]],[[.32,.31],[.67,.30]]),
  'ceiling-without-stars':room('Ceiling without Stars','long',[[.33,.32,37,29],[.52,.62,55,21],[.72,.43,29,31]]),
  'throneside-gallery':room('Throneside Gallery','wide',[[.28,.45,25,45],[.54,.69,49,21],[.73,.37,42,27]]),
  'grooves-in-the-scallop':room('Grooves in the Scallop','standard',[[.32,.36,32,30],[.61,.41,39,17],[.57,.70,35,29]]),
  'salt-over-vertebrae':room('Salt over Vertebrae','long',[[.30,.42,38,35],[.55,.31,35,20],[.72,.70,35,32]]),

  'ancient-cistern':room('Ancient Cistern','double',[[.32,.39,40,35],[.68,.39,40,35],[.48,.70,59,20]]),
  'taxed-cache':room('Taxed Cache','long',[[.33,.39,26,51],[.68,.38,26,51],[.53,.73,53,19]]),
  'long-rune-arena':room('Long Rune Arena','long',[[.29,.44,29,38],[.72,.61,36,26]]),
  'low-wheel-arena':room('Low Wheel Arena','wide',[[.32,.62,37,29],[.55,.30,38,22],[.71,.56,36,27]]),
  'riven-pediment-arena':room('Riven Pediment Arena','double',[[.28,.33,40,32],[.71,.33,36,28],[.55,.74,43,23]]),
  'three-fords-arena':room('Three Fords Arena','standard',[[.34,.31,36,20],[.65,.40,24,41],[.42,.70,41,18]])
} as const;

export const LIBRARY_BIOMES={
  midgard:['three-burial-arches','stone-over-water'],niflheim:['split-floe-hall','pitch-of-white-stone'],
  svartalfheim:['empty-striking-bed','span-of-crucibles'],alfheim:['gloss-of-noon','window-over-the-glen'],
  vanaheim:['rootscar-steps','loam-under-moss'],muspelheim:['double-vent-prow','clinker-isle'],
  jotunheim:['the-tilted-ledge','a-stair-cut-in-scree'],helheim:['vaults-of-the-eldest','birch-bones-at-gjoll'],
  asgard:['ceiling-without-stars','throneside-gallery'],serpent:['grooves-in-the-scallop','salt-over-vertebrae']
} as const satisfies Record<FloorBiome,readonly (keyof typeof LIBRARY_VARIANTS)[]>;

export const LIBRARY_ARENAS=['long-rune-arena','low-wheel-arena','riven-pediment-arena','three-fords-arena'] as const;
