import { LIBRARY_ARENAS, LIBRARY_BIOMES, ROOM_LIBRARY_GENERATION } from './chamberLibrary.js';
import { FINAL_GUARDIAN_GENERATION } from '../content/finalGuardians.js';
import { FINAL_REALM_GUARDIANS } from './guardianSources.js';
import { FINAL_CHAMBERS, FINAL_ENEMY_GENERATION } from './finalChambers.js';
import { FATEBOUND, FATEBOUND_GENERATION, fateboundGuardian, type CampaignDifficulty } from './fatebound.js';
import { UNWRITTEN_CHAMBERS, UNWRITTEN_GENERATION } from './unwrittenChambers.js';
import { FIRST_LIGHT_CHAMBERS, FIRST_THREAD_GENERATION, LOOM_CHAMBERS, UNSPUN_CHAMBERS, threadObjectIn } from './firstThread.js';
import { CROWN_ASH, CROWN_HALLS, CROWN_ROOT, isCrownChapter } from './crownChambers.js';
import { CAMPAIGN_CHAPTERS, campaignChapter, type CampaignBranch, type CampaignChapter } from './routeGraph.js';
import { ALFHEIM_BOSSES, NIFLHEIM_BOSSES, SVARTALFHEIM_BOSSES, VANAHEIM_BOSSES,
  type BossId } from '../content/bossCatalog.js';
import { isDepthEnemy } from '../content/deepEnemies.js';
import { rngStream, type SeededRng } from '../core/rng.js';
import { FIRST_SOUL_ROOMS, type FirstRoom } from './firstSoul.js';
import { RARITY_WEIGHTS, RELIC_REGISTRY, type RelicDefinition, type RelicPool, type RelicSource } from '../content/relicRegistry.js';
import { pickWeighted, selectEncounter } from './encounterSelection.js';
import { ASGARD_GEOMETRY_IDS, CELESTIAL_GEOMETRY_IDS, HEL_ECHO_GEOMETRY_IDS, JOTUN_GEOMETRY_IDS, MUSPEL_GEOMETRY_IDS, NASTROND_GEOMETRY_IDS, ROOM_GEOMETRY_IDS, SERPENT_GEOMETRY_IDS, ROOM_VARIANTS, type RoomGeometryId } from './roomGeometry.js';
import { drawSpecialChambers } from './specialChambers.js';
import { HEL_CHAMBERS, HEL_ECHO_CHAMBERS, NASTROND_CHAMBERS } from './helChambers.js';
import { CAUSEWAY_CHAMBERS, CELESTIAL_CAUSEWAY, CELESTIAL_THRONE, THRONE_CHAMBERS } from './asgardChambers.js';
import { ASHEN_ENCOUNTERS, ASHEN_ROOMS } from './ashChambers.js';
import type { EnemyRank } from '../enemies/enemyRanks.js';
import { campaignFloorSeed, campaignGuardian, drawGuardian, FLOOR_GENERATION, type FloorGeneration } from './campaign.js';
import { selectAlfheimCondition, selectFloorCondition, selectForgeCondition, selectNiflheimCondition, selectVanaheimCondition,
  type FloorConditionId } from './floorConditions.js';
import { challengeDefinition, isChallenge, type ChallengeId } from '../content/challenges.js';
import { isPlayableRealm, type FloorBiome, type PlayableRealmId } from '../content/realmCatalog.js';
import { createChallengeFloor } from './challengeFloor.js';
import { NIFLHEIM_ENCOUNTERS } from './niflheimChambers.js';
import { SVARTALFHEIM_ENCOUNTERS } from './svartalfheimChambers.js';
import { ALFHEIM_ENCOUNTERS,VANAHEIM_ENCOUNTERS } from './forestChambers.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';
import { hasOathPortal } from './sacrificeAltar.js';
import { ARTIFACT_GENERATION, type ArtifactStep } from './artifactQuest.js';
import { drawRareRoom, RARE_ROOMS, RARE_ROOM_GENERATION, reversedRunes, type RareRoomId } from './rareRooms.js';
import { CHECKPOINT_GENERATION, checkpointChambers, checkpointGeometry } from './checkpointChambers.js';
import { DEEP_REALM_GUARDIANS } from '../content/deepRealmBosses.js';
import { ELITE_CHAMBERS, ELITE_GENERATION } from './eliteChambers.js';
import { DEEP_REALM_CHAMBERS, DEEP_REALM_GENERATION, DEEP_REALM_GEOMETRY } from './deepRealmChambers.js';
import { REALITY_GENERATION } from './realityLoom.js';
import { DEEPER_OATHS_GENERATION, LAST_FEATHER } from './deeperOaths.js';
import { SERPENT_GULLET_CHAMBERS, SERPENT_HEART_CHAMBERS } from './serpentChambers.js';
import { CELESTIAL_GENERATION, CELESTIAL_SOURCES, type CelestialOffering } from './celestialSanctuary.js';
import { HEL_EXPANSION_GENERATION } from './helSurety.js';
import { cairnOrder, type JotunLever } from './jotunGate.js';
import { JOTUN_CHAMBERS } from './jotunChambers.js';
import { MUSPEL_CHAMBERS } from './muspelChambers.js';

export const OPPOSITE_DOOR: Readonly<Record<ExitDirection, ExitDirection>> = {
  north: 'south', south: 'north', east: 'west', west: 'east'
};
export const DOOR_OFFSET: Readonly<Record<ExitDirection, readonly [number, number]>> = {
  north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0]
};
const COMBAT_ROOMS = 8;
export { FLOOR_GENERATION, type FloorGeneration } from './campaign.js';
type RealmFloor=Readonly<{
  encounters:readonly FirstRoom[];
  depthBonus:number;
  condition:(floorSeed:string)=>FloorConditionId;
  bosses?:readonly BossId[];
  arena?:RoomGeometryId;
  geometries?:readonly RoomGeometryId[];
  shrine?:RelicSource;
  forge?:boolean;
  hoardPool?:RelicPool;
  chamberPool?:RelicPool;
  offerPools?:Readonly<Partial<Record<RelicSource,RelicPool>>>;
}>;
const ASGARD_FLOOR={condition:()=>'sky-seals',shrine:'divine',depthBonus:7,hoardPool:'asgard-hoard',
  geometries:[...ASGARD_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,6)],
  offerPools:{divine:'asgard-shrine'}} as const satisfies Omit<RealmFloor,'encounters'>;
const SERPENT_FLOOR={condition:()=>'serpent-current',depthBonus:6,arena:'jaw-hinge',shrine:'covenant',
  chamberPool:'serpent-chambers',hoardPool:'serpent-hoard',geometries:[...SERPENT_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,5)]} as const satisfies
  Omit<RealmFloor,'encounters'>;
const CROWN_FLOOR={depthBonus:7,hoardPool:'crown-hoard',chamberPool:'crown-chambers'} as const;
const NIFLHEIM_LAYOUTS=['door-of-rime','winter-barrows','waystone-crossing'] as const;
const THREAD_FLOOR={depthBonus:8,hoardPool:'thread-hoard',chamberPool:'thread-chambers'} as const;
const CHAPTER_FLOORS:Readonly<Partial<Record<CampaignChapter,RealmFloor>>>={
  'unwoven-halls':{...CROWN_FLOOR,encounters:CROWN_HALLS,condition:()=>'hollow-choir',arena:'drowned-archive',
    geometries:[...NASTROND_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,7)]},
  'fading-vault':{...CROWN_FLOOR,encounters:CROWN_ASH,condition:()=>'restless-embers',arena:'great-hearth',
    geometries:[...MUSPEL_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,6)]},
  'yggdrasil-crown':{...CROWN_FLOOR,encounters:CROWN_ROOT,condition:()=>'eir-mercy',arena:'ring-of-witnesses',
    geometries:[...ASGARD_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,7)]},
  'unspun-forge':{...THREAD_FLOOR,encounters:UNSPUN_CHAMBERS,condition:()=>'rime-mist',arena:'iron-choir',
    geometries:[...NIFLHEIM_LAYOUTS,...ROOM_GEOMETRY_IDS.slice(0,8)]},
  'green-before-light':{...THREAD_FLOOR,encounters:FIRST_LIGHT_CHAMBERS,condition:()=>'dawn-mending',arena:'loam-hollows',
    geometries:[...ASGARD_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,7)]},
  'unwritten-loom':{...THREAD_FLOOR,encounters:LOOM_CHAMBERS,condition:()=>'eir-mercy',arena:'ring-of-witnesses',
    geometries:[...CELESTIAL_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,7)]},
  'serpent-heart':{...SERPENT_FLOOR,encounters:SERPENT_HEART_CHAMBERS,depthBonus:7,arena:'heart-lattice',
    chamberPool:'serpent-heart-chambers',hoardPool:'serpent-heart-hoard'},
  valaskjalf:{...ASGARD_FLOOR,encounters:THRONE_CHAMBERS,depthBonus:8,
    chamberPool:'throne-chambers',hoardPool:'asgard-throne-hoard',arena:'empty-throne-arena'},
  'nastrond-shore':{encounters:NASTROND_CHAMBERS,condition:()=>'spectral-tide',shrine:'covenant',depthBonus:8,
    chamberPool:'nastrond-chambers',hoardPool:'nastrond-hoard',arena:'tally-stone-arena',
    geometries:[...NASTROND_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,7)],offerPools:{covenant:'nastrond-covenant'}}
};
const REALM_FLOORS:Readonly<Record<Exclude<FloorBiome,'midgard'>,RealmFloor>>={
  niflheim:{encounters:NIFLHEIM_ENCOUNTERS,bosses:NIFLHEIM_BOSSES,condition:selectNiflheimCondition,shrine:'divine',depthBonus:2},
  svartalfheim:{encounters:SVARTALFHEIM_ENCOUNTERS,bosses:SVARTALFHEIM_BOSSES,condition:selectForgeCondition,shrine:'divine',forge:true,depthBonus:2},
  alfheim:{encounters:ALFHEIM_ENCOUNTERS,bosses:ALFHEIM_BOSSES,condition:selectAlfheimCondition,shrine:'light',depthBonus:2},
  vanaheim:{encounters:VANAHEIM_ENCOUNTERS,bosses:VANAHEIM_BOSSES,condition:selectVanaheimCondition,shrine:'growth',depthBonus:2},
  muspelheim:{encounters:MUSPEL_CHAMBERS,bosses:['cinder-thegn','basalt-queen'],condition:()=>'furnace-heat',shrine:'divine',depthBonus:4,
    chamberPool:'muspel-chambers',hoardPool:'muspel-hoard',arena:'crown-of-scales',geometries:[...MUSPEL_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,5)],
    offerPools:{divine:'muspel-shrine'}},
  jotunheim:{encounters:JOTUN_CHAMBERS,bosses:['ridge-father','stone-matron'],condition:()=>'rockfall',
    shrine:'divine',depthBonus:4,arena:'giants-hall',geometries:[...JOTUN_GEOMETRY_IDS,...ROOM_GEOMETRY_IDS.slice(0,5)],
    chamberPool:'jotun-chambers',hoardPool:'jotun-hoard',offerPools:{divine:'jotun-shrine'}},
  helheim:{encounters:HEL_CHAMBERS,condition:()=>'gjoll-lights',depthBonus:6,hoardPool:'hel-hoard',chamberPool:'hel-chambers'},
  asgard:{...ASGARD_FLOOR,encounters:CAUSEWAY_CHAMBERS,chamberPool:'causeway-chambers',arena:'sky-stair-arena'},
  serpent:{...SERPENT_FLOOR,encounters:SERPENT_GULLET_CHAMBERS}
};
const MAX_SEED_LENGTH = 160;

type DoorLinks = Partial<Record<ExitDirection, string>>;
export type FloorRoom = Readonly<{
  id: string;
  x: number;
  y: number;
  kind: 'start' | 'combat' | 'treasure' | 'secret' | 'boss' | 'shop' | 'shrine' | 'forge' | 'miniboss' | 'gauntlet' | 'altar' | 'oath-arena' | 'artifact-archive' | 'rare' | 'cairn-gate' | 'surety-crypt' | 'celestial-sanctuary' | 'celestial-guardian' | 'reality-loom';
  depth: number;
  forward?: ExitDirection;
  doors: Readonly<DoorLinks>;
  encounter?: FirstRoom;
  geometry?: RoomGeometryId;
  configuration?:string;
  rank?:EnemyRank;
  boss?: BossId;
  relic?: RelicDefinition;
  relicSource?:RelicSource;
  offerPool?:RelicPool;
  patrons?:true;
  artifact?:ArtifactStep;
  rare?:RareRoomId;
  reverseRunes?:true;
  cairnLevers?:readonly JotunLever[];
  celestial?:CelestialOffering;
  deeperOath?:true;
  shopAdjustment?:number;
  hoardSilver?:number;
  hoardWave?:number;
  wyrdWell?:true;
}>;
export function isBattleRoom(room:FloorRoom):boolean {
  return !!room.boss||room.kind==='combat'||room.kind==='gauntlet';
}
export type FloorGraph = Readonly<{
  seed: string;
  number: number;
  condition:FloorConditionId;
  challenge?:ChallengeId;
  realm?:PlayableRealmId;
  chapter?:CampaignChapter;
  biome:FloorBiome;
  start: string;
  boss: string;
  rooms: Readonly<Record<string, FloorRoom>>;
}>;
type RoomLayout = {
  id: string;
  x: number;
  y: number;
  kind: FloorRoom['kind'];
  depth: number;
  rare?:RareRoomId;
  forward?: ExitDirection;
  doors: DoorLinks;
};

export function readFloorSeed(parameters: URLSearchParams, key='seed'): string | undefined {
  const seed = parameters.get(key)?.trim();
  return seed && seed.length <= MAX_SEED_LENGTH ? seed : undefined;
}

export function isCrackedChamber(room:FloorRoom|undefined):boolean {
  return room?.kind==='secret'||room?.kind==='surety-crypt'||Boolean(room?.rare&&RARE_ROOMS[room.rare].concealed);
}

export function requiresReveal(room:FloorRoom|undefined):boolean {
  return room?.kind==='oath-arena'||isCrackedChamber(room);
}

function shuffle<T>(values: readonly T[], rng: SeededRng): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function createFloorGraph(seed: string,number=1,scenario?:ChallengeId|PlayableRealmId,generation:FloorGeneration=FLOOR_GENERATION,branch?:CampaignBranch,difficulty?:CampaignDifficulty): FloorGraph {
  if (!seed.trim() || seed.length > MAX_SEED_LENGTH) throw new RangeError('Expected a seed of 1–160 characters');
  if(difficulty&&(scenario||difficulty!==FATEBOUND||generation<FATEBOUND_GENERATION))throw new RangeError('Invalid Fatebound floor');
  const chapter=scenario?undefined:campaignChapter(number,generation,branch);
  if(branch&&!chapter)throw new RangeError('Invalid campaign branch');
  if(isChallenge(scenario)){
    if(number!==1||seed!==challengeDefinition(scenario).seed)throw new RangeError('Invalid challenge floor');
    return createChallengeFloor(scenario,generation);
  }
  const realm=isPlayableRealm(scenario)?scenario:undefined;
  if(scenario&&(!realm||number!==1))throw new RangeError('Invalid realm floor');
  const biome=chapter?CAMPAIGN_CHAPTERS[chapter].biome:realm??'midgard';
  const floorSeed=realm?`${seed}::${realm}`:campaignFloorSeed(seed,number,generation,branch);
  const layout = rngStream(floorSeed, 'descent:layout');
  const chapterFloor=chapter?CHAPTER_FLOORS[chapter]:undefined;
  const realmFloor=chapterFloor??(biome==='midgard'?undefined:REALM_FLOORS[biome]);
  const expandedHel=generation>=HEL_EXPANSION_GENERATION&&(chapter==='halls-of-hel'||chapter==='nastrond-shore');
  const celestial=generation<CELESTIAL_GENERATION?undefined:chapter==='shattered-causeway'?'meridian-sanctuary':
    chapter==='valaskjalf'?'vault-sanctuary':undefined;
  const returning=isCrownChapter(chapter);
  const thread=branch==='first-thread';
  const rootvault=chapter==='rootvault';
  const entryRewards=rootvault||realm!==undefined;
  const encounters = [...(realmFloor?.encounters??(rootvault?FIRST_SOUL_ROOMS:
    generation===1?ASHEN_ENCOUNTERS.slice(0,10):ASHEN_ENCOUNTERS))];
  const encounterDepthBonus=realmFloor?.depthBonus??(chapter==='ashen-vault'?2:0);
  const encounterStream = rngStream(floorSeed, 'descent:encounters');
  const geometryStream = rngStream(floorSeed, 'descent:chambers');
  const geometries = [...(realmFloor?.geometries??ROOM_GEOMETRY_IDS)];
  if(generation>=CHECKPOINT_GENERATION){
    encounters.push(...checkpointChambers(biome,chapter));
    geometries.push(...checkpointGeometry(biome));
  }
  if(generation>=DEEP_REALM_GENERATION){
    encounters.push(...DEEP_REALM_CHAMBERS[biome]);
    geometries.push(...DEEP_REALM_GEOMETRY[biome]);
  }
  if(generation>=ELITE_GENERATION&&!returning&&!thread)encounters.push(...ELITE_CHAMBERS[biome]);
  if(generation>=UNWRITTEN_GENERATION&&!returning&&!thread)encounters.push(...UNWRITTEN_CHAMBERS[biome]);
  if(generation>=FINAL_ENEMY_GENERATION&&!returning&&!thread)encounters.push(...FINAL_CHAMBERS[biome]);
  if(generation>=ROOM_LIBRARY_GENERATION)geometries.push(...LIBRARY_BIOMES[biome]);
  if(expandedHel){encounters.push(...HEL_ECHO_CHAMBERS);geometries.push(...HEL_ECHO_GEOMETRY_IDS);}
  if(celestial){
    encounters.push(...(celestial==='meridian-sanctuary'?CELESTIAL_CAUSEWAY:CELESTIAL_THRONE));
    geometries.push(...CELESTIAL_GEOMETRY_IDS);
  }
  const rewards = rngStream(floorSeed, 'descent:rewards');
  const weight=(item:RelicDefinition)=>RARITY_WEIGHTS[item.rarity];
  const hoard = pickWeighted(RELIC_REGISTRY.forPool(realmFloor?.hoardPool??(entryRewards?'hoard':'deep-hoard')),weight,rngStream(floorSeed,'descent:hoard-reward'));
  const eligible = RELIC_REGISTRY.forPool(realmFloor?.chamberPool??(entryRewards?'rootvault':'deep-rootvault')).filter(item=>item.id!==hoard.id);
  const relics = entryRewards?shuffle(eligible,rewards):Array.from({length:COMBAT_ROOMS-1},()=>{
    const item=pickWeighted(eligible,weight,rewards);
    eligible.splice(eligible.indexOf(item),1);
    return item;
  });
  const coordinate = (x: number, y: number) => `${x},${y}`;
  const start: RoomLayout = { id: coordinate(0, 0), x: 0, y: 0, kind: 'start', depth: 0, doors: {} };
  const occupied = new Map([[start.id, start]]);
  const adjacent = (room: RoomLayout, direction: ExitDirection): readonly [number, number] => {
    const [dx, dy] = DOOR_OFFSET[direction];
    return [room.x + dx, room.y + dy];
  };
  const available = (room: RoomLayout, direction: ExitDirection) => !occupied.has(coordinate(...adjacent(room, direction)));
  function addRoom(from: RoomLayout, direction: ExitDirection, kind: FloorRoom['kind'], depth: number): RoomLayout {
    const [x, y] = adjacent(from, direction);
    const room: RoomLayout = { id: coordinate(x, y), x, y, kind, depth, doors: { [OPPOSITE_DOOR[direction]]: from.id } };
    from.doors[direction] = room.id;
    occupied.set(room.id, room);
    return room;
  }

  // The trunk can turn north or south. East is always free at the frontier,
  // so construction has a fixed bound and never depends on retrying a seed.
  const trunk: RoomLayout[] = [];
  let previous = start;
  for (let depth = 1; depth <= COMBAT_ROOMS + 1; depth++) {
    const forward=returning?'west':'east';
    const choices:readonly ExitDirection[] = depth === 1 ? [forward] : (['north', 'south', forward] as const).filter(d => available(previous, d));
    const next = choices[layout.int(choices.length)]!;
    previous.forward = next;
    previous = addRoom(previous, next, depth <= COMBAT_ROOMS ? 'combat' : 'boss', depth);
    if (previous.kind === 'combat') trunk.push(previous);
  }
  const boss = previous;
  if(generation>=ARTIFACT_GENERATION&&chapter==='halls-of-hel')addRoom(boss,'east','artifact-archive',boss.depth);
  const sideBosses=realmFloor?.bosses;
  const bossId=chapter?campaignGuardian(chapter,floorSeed,generation):
    realm&&sideBosses?drawGuardian(floorSeed,`${biome}:boss`,generation>=DEEP_REALM_GENERATION?
      [...sideBosses,DEEP_REALM_GUARDIANS[realm],...(generation>=FINAL_GUARDIAN_GENERATION?[FINAL_REALM_GUARDIANS[realm]]:[])]:sideBosses):undefined;
  if(!bossId)throw new RangeError('Floor has no guardian');

  // At least the topmost or bottommost combat room has a free outer edge.
  const branches = trunk.flatMap(room => EXIT_DIRECTIONS.filter(d => available(room, d)).map(direction => ({room, direction})));
  const hoardBranch = branches[layout.int(branches.length)]!;
  const treasure = addRoom(hoardBranch.room, hoardBranch.direction, 'treasure', hoardBranch.room.depth);
  const secretStream = rngStream(floorSeed,'descent:secret');
  const secretBranches = trunk.filter(room=>room.depth>=2&&room.depth<=7)
    .flatMap(room=>EXIT_DIRECTIONS.filter(direction=>available(room,direction)).map(direction=>({room,direction})));
  const conceal = secretBranches[secretStream.int(secretBranches.length)]!;
  addRoom(conceal.room,conceal.direction,'secret',conceal.room.depth);
  const sanctuaryStream=rngStream(floorSeed,'descent:sanctuaries');
  const serviceBranches=()=>trunk.filter(room=>room.depth>=2&&room.depth<=7).flatMap(room=>
    EXIT_DIRECTIONS.filter(direction=>available(room,direction)).map(direction=>({room,direction})));
  for(const kind of ['shop','shrine'] as const){
    const choices=serviceBranches();
    const next=choices[sanctuaryStream.int(choices.length)]!;
    addRoom(next.room,next.direction,kind,next.room.depth);
  }
  if(realmFloor?.forge){
    const open=serviceBranches();
    const late=open.filter(branch=>branch.room.depth>=4);
    const choices=late.length?late:open.length?open:
      EXIT_DIRECTIONS.filter(direction=>available(start,direction)).map(direction=>({room:start,direction}));
    const forge=choices[sanctuaryStream.int(choices.length)]!;
    addRoom(forge.room,forge.direction,'forge',forge.room.depth);
  }
  if(realm==='jotunheim'){
    const openings=serviceBranches();
    const choices=openings.length?openings:[{room:start,direction:'west' as const}];
    const landing=choices[rngStream(floorSeed,'jotun:gate-location').int(choices.length)]!;
    addRoom(landing.room,landing.direction,'cairn-gate',landing.room.depth);
  }
  if(expandedHel&&chapter==='halls-of-hel'){
    const open=serviceBranches();
    const choices=open.length?open:[{room:start,direction:'west' as const}];
    const place=choices[rngStream(floorSeed,'hel:surety-crypt').int(choices.length)]!;
    addRoom(place.room,place.direction,'surety-crypt',place.room.depth);
  }
  if(celestial){
    const hosts=[...serviceBranches(),...EXIT_DIRECTIONS.filter(direction=>available(start,direction))
      .map(direction=>({room:start,direction}))];
    const spaces=hosts.flatMap(host=>{
      const [x,y]=adjacent(host.room,host.direction);
      const choices=EXIT_DIRECTIONS.filter(direction=>{
        const [dx,dy]=DOOR_OFFSET[direction];
        return !occupied.has(coordinate(x+dx,y+dy));
      });
      return choices.length?[{...host,choices}]:[];
    });
    const stream=rngStream(floorSeed,'asgard:celestial-rooms');
    const selected=spaces[stream.int(spaces.length)]!;
    const sanctuary=addRoom(selected.room,selected.direction,'celestial-sanctuary',selected.room.depth);
    addRoom(sanctuary,selected.choices[stream.int(selected.choices.length)]!,'celestial-guardian',sanctuary.depth);
  }
  const specials=chapter&&generation>=4?drawSpecialChambers(floorSeed,chapter,generation):undefined;
  if(specials){
    const specialLayout=rngStream(floorSeed,'special-chamber-doors');
    for(const kind of ['miniboss','gauntlet'] as const){
      const open=trunk.flatMap(room=>EXIT_DIRECTIONS.filter(direction=>available(room,direction)).map(direction=>({room,direction})));
      const later=open.filter(option=>option.room.depth>=4);
      const candidates=later.length?later:open.length?open:EXIT_DIRECTIONS.filter(direction=>available(start,direction)).map(direction=>({room:start,direction}));
      const option=candidates[specialLayout.int(candidates.length)]!;
      addRoom(option.room,option.direction,kind,option.room.depth);
    }
  }
  if(generation>=9&&(chapter==='rootvault'||chapter==='ashen-vault')){
    const altarStream=rngStream(floorSeed,'sacrifice:layout');
    const hosts=(rooms:readonly RoomLayout[])=>rooms.flatMap(room=>EXIT_DIRECTIONS.flatMap(direction=>{
      const [x,y]=adjacent(room,direction);
      if(occupied.has(coordinate(x,y)))return [];
      const exits=EXIT_DIRECTIONS.filter(exit=>{
        const [dx,dy]=DOOR_OFFSET[exit];
        return !occupied.has(coordinate(x+dx,y+dy));
      });
      return exits.length?[{room,direction,exits}]:[];
    }));
    const combatHosts=hosts(trunk);
    const candidates=combatHosts.length?combatHosts:hosts([start]);
    if(!candidates.length)throw new Error('No space for the sacrifice altar');
    const host=candidates[altarStream.int(candidates.length)]!;
    const altar=addRoom(host.room,host.direction,'altar',host.room.depth);
    if(hasOathPortal(rngStream(floorSeed,'sacrifice:portal'))){
      addRoom(altar,host.exits[altarStream.int(host.exits.length)]!,'oath-arena',altar.depth);
    }
  }
  if(generation>=RARE_ROOM_GENERATION&&(chapter==='rootvault'||chapter==='ashen-vault'||chapter==='halls-of-hel')){
    const rare=drawRareRoom(floorSeed,generation);
    if(rare){
      const options=trunk.flatMap(room=>EXIT_DIRECTIONS.filter(direction=>available(room,direction)).map(direction=>({room,direction})));
      const discovered=options.filter(({room})=>room.depth>=2&&room.depth<=7);
      const candidates=discovered.length?discovered:options.length?options:[{room:start,direction:'west' as const}];
      const host=candidates[rngStream(floorSeed,'rare-room:layout').int(candidates.length)]!;
      addRoom(host.room,host.direction,'rare',host.room.depth).rare=rare;
    }
  }
  if(generation>=REALITY_GENERATION&&(chapter==='rootvault'||chapter==='halls-of-hel')){
    const choices=serviceBranches().filter(host=>host.room.depth<6);
    const fallback=EXIT_DIRECTIONS.filter(direction=>available(start,direction)).map(direction=>({room:start,direction}));
    const hosts=choices.length?choices:fallback;
    if(hosts.length){
      const host=hosts[rngStream(floorSeed,'reality:loom-location').int(hosts.length)]!;
      addRoom(host.room,host.direction,'reality-loom',host.room.depth);
    }
  }
  const roomWithoutRelic = rewards.int(COMBAT_ROOMS);
  const rooms: Record<string, FloorRoom> = {};
  const rankOrder:readonly EnemyRank[]=rngStream(floorSeed,'descent:enemy-ranks').int(2)===0?
    ['ironclad','quickened']:['quickened','ironclad'];
  const venue={treasure:'treasure',boss:'boss',secret:'secret',shop:'shop',
    shrine:realmFloor?.shrine??(entryRewards?'divine':'covenant'),forge:'forge',miniboss:'miniboss',gauntlet:'gauntlet',
    altar:undefined,'oath-arena':'miniboss','artifact-archive':undefined,rare:undefined,'cairn-gate':undefined,'surety-crypt':undefined,'celestial-sanctuary':undefined,'celestial-guardian':undefined,'reality-loom':undefined} as const;
  for (const room of occupied.values()) {
    const combatIndex = room.depth - 1;
    let encounter: FirstRoom | undefined;
    let geometry: RoomGeometryId | undefined;
    const rare=room.rare?RARE_ROOMS[room.rare]:undefined;
    if(rare)geometry=rare.geometry;
    if(room===boss)geometry=realmFloor?.arena;
    if(room.kind==='cairn-gate')geometry='cairn-gate';
    if(room.kind==='surety-crypt')geometry='surety-crypt';
    if(room.kind==='reality-loom')geometry='reality-loom';
    const celestialOffering=room.kind==='celestial-sanctuary'||room.kind==='celestial-guardian'?celestial:undefined;
    const celestialSource=celestialOffering?CELESTIAL_SOURCES[celestialOffering]:undefined;
    if(celestialSource)geometry=room.kind==='celestial-sanctuary'?celestialSource.sanctuary:celestialSource.arena;
    if(room.kind==='oath-arena')geometry='ring-of-witnesses';
    if(room.kind==='miniboss')geometry=specials!.guardian.geometry;
    if(generation>=ROOM_LIBRARY_GENERATION&&((room.kind==='boss'&&chapter!=='unwritten-loom')||room.kind==='miniboss')){
      const arena=rngStream(floorSeed,`library:arena:${room.id}`);
      if(arena.int(3)===0)geometry=LIBRARY_ARENAS[arena.int(LIBRARY_ARENAS.length)];
    }
    if(room.kind==='gauntlet'){
      geometry=specials!.gauntlet.geometry;
      encounter=specials!.gauntlet.encounter;
    }
    if (room.kind === 'combat') {
      encounter = selectEncounter(encounters, room.depth+encounterDepthBonus, encounterStream);
      const choices = room.depth <= 2 ? geometries.filter(id => !ROOM_VARIANTS[id].sockets.length) : geometries;
      geometry = pickWeighted(choices, id => ROOM_VARIANTS[id].weight, geometryStream);
      geometries.splice(geometries.indexOf(geometry), 1);
    }
    let relic: RelicDefinition | undefined;
    if(room.kind==='celestial-guardian'&&celestialSource)relic=RELIC_REGISTRY.require(celestialSource.prize);
    if(room.rare==='crawlspace')relic=RELIC_REGISTRY.require('burrow-iron');
    if(generation>=DEEPER_OATHS_GENERATION&&chapter==='valaskjalf'&&room.kind==='secret')relic=RELIC_REGISTRY.require(LAST_FEATHER);
    const threadObject=generation>=FIRST_THREAD_GENERATION&&room.kind==='secret'?threadObjectIn(chapter):undefined;
    if(threadObject)relic=RELIC_REGISTRY.require(threadObject);
    if(chapter==='unwritten-loom'&&room.kind==='secret')relic=RELIC_REGISTRY.require('loom-witness');
    if (room === treasure) relic = hoard;
    else if (room.kind === 'combat' && combatIndex !== roomWithoutRelic) {
      relic = relics[combatIndex - Number(combatIndex > roomWithoutRelic)];
    }
    const configuration=chapter==='ashen-vault'&&room.kind==='combat'&&encounter&&geometry?ASHEN_ROOMS.find(candidate=>candidate.encounter.id===encounter.id&&candidate.geometry===geometry):undefined;
    const canRank=(configuration?.encounter??encounter)?.waves.at(-1)?.some(isDepthEnemy);
    const rank=room.kind==='gauntlet'?'quickened':difficulty&&room.kind==='combat'&&room.depth>=3&&canRank?rankOrder[room.depth%2]:
      configuration&&room.depth===5?rankOrder[0]:configuration&&room.depth===8?rankOrder[1]:undefined;
    const relicSource=rare?.source??(room.kind==='start'||room.kind==='combat'?(rank&&room.depth===5?'specialty':undefined):venue[room.kind]);
    const offerPool=rare?.pool??(room.kind==='oath-arena'?'altar-oath-prize':relicSource?(realmFloor?.offerPools?.[relicSource]??relicSource):undefined);
    const patronShrine=generation>=8&&chapter&&room.kind==='shrine'&&offerPool===relicSource&&
      (relicSource==='divine'||relicSource==='covenant');
    const shopAdjustment=relicSource==='shop'?rngStream(floorSeed,`shop-quote:${room.id}`).int(5)-2:undefined;
    const artifact=generation<ARTIFACT_GENERATION?undefined:room.kind==='artifact-archive'?'woven-thread':
      room.kind!=='secret'?undefined:chapter==='rootvault'?'root-imprint':chapter==='ashen-vault'?'etched-spindle':undefined;
    rooms[room.id] = Object.freeze({...room, doors: Object.freeze(room.doors), encounter:configuration?.encounter??encounter,
      geometry, configuration:configuration?.id, relic, rank, relicSource, offerPool, shopAdjustment,
      ...(room.kind==='cairn-gate'?{cairnLevers:cairnOrder(seed)}:{}),
      ...(generation>=DEEPER_OATHS_GENERATION&&room.kind==='altar'?{deeperOath:true as const}:{}),
      ...(celestialOffering?{celestial:celestialOffering}:{}),
      ...(patronShrine?{patrons:true as const}:{}),...(artifact?{artifact}:{}),
      ...(room.rare==='reversal'&&reversedRunes(floorSeed)?{reverseRunes:true as const}:{}),boss:room===boss?(difficulty?fateboundGuardian(bossId):bossId):room.kind==='miniboss'?specials!.guardian.boss:
        room.kind==='oath-arena'?'stone-witness':room.kind==='celestial-guardian'?celestialSource?.boss:undefined});
  }
  const hollowChoir=expandedHel&&chapter==='halls-of-hel'&&rngStream(floorSeed,'hel:echo-curse').int(2)===0;
  const condition=hollowChoir?'hollow-choir':(realmFloor?.condition??selectFloorCondition)(floorSeed);
  return Object.freeze({seed,number,realm,chapter,biome,condition,start:start.id,boss:boss.id,rooms:Object.freeze(rooms)});
}
