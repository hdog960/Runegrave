import { CAMPAIGN_CHAPTERS, campaignChapter, type CampaignBranch, type CampaignChapter } from './routeGraph.js';
import { ALFHEIM_BOSSES, NIFLHEIM_BOSSES, ROOTVAULT_BOSSES, SVARTALFHEIM_BOSSES, VANAHEIM_BOSSES,
  type BossId } from '../content/bossCatalog.js';
import { rngStream, type SeededRng } from '../core/rng.js';
import { FIRST_SOUL_ROOMS, type FirstRoom } from './firstSoul.js';
import { RARITY_WEIGHTS, RELIC_REGISTRY, type RelicDefinition, type RelicPool, type RelicSource } from '../content/relicRegistry.js';
import { pickWeighted, selectEncounter } from './encounterSelection.js';
import { ROOM_GEOMETRY_IDS, ROOM_VARIANTS, type RoomGeometryId } from './roomGeometry.js';
import { drawSpecialChambers } from './specialChambers.js';
import { HEL_CHAMBERS } from './helChambers.js';
import { ASHEN_ENCOUNTERS, ASHEN_ROOMS } from './ashChambers.js';
import type { EnemyRank } from '../enemies/enemyRanks.js';
import { CAMPAIGN_ENDINGS, campaignEndingIn, campaignFloorSeed, FLOOR_GENERATION, type FloorGeneration } from './campaign.js';
import { selectAlfheimCondition, selectFloorCondition, selectForgeCondition, selectNiflheimCondition, selectVanaheimCondition,
  type FloorConditionId } from './floorConditions.js';
import { challengeDefinition, isChallenge, type ChallengeId } from '../content/challenges.js';
import { isPlayableRealm, type FloorBiome, type PlayableRealmId } from '../content/realmCatalog.js';
import { createChallengeFloor } from './challengeFloor.js';
import { NIFLHEIM_ENCOUNTERS } from './niflheimChambers.js';
import { SVARTALFHEIM_ENCOUNTERS } from './svartalfheimChambers.js';
import { ALFHEIM_ENCOUNTERS,VANAHEIM_ENCOUNTERS } from './forestChambers.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';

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
  shrine?:RelicSource;
  hoardPool?:RelicPool;
  chamberPool?:RelicPool;
  offerPools?:Readonly<Partial<Record<RelicSource,RelicPool>>>;
}>;
const REALM_FLOORS:Readonly<Record<Exclude<FloorBiome,'midgard'>,RealmFloor>>={
  niflheim:{encounters:NIFLHEIM_ENCOUNTERS,bosses:NIFLHEIM_BOSSES,condition:selectNiflheimCondition,shrine:'divine',depthBonus:2},
  svartalfheim:{encounters:SVARTALFHEIM_ENCOUNTERS,bosses:SVARTALFHEIM_BOSSES,condition:selectForgeCondition,shrine:'divine',depthBonus:2},
  alfheim:{encounters:ALFHEIM_ENCOUNTERS,bosses:ALFHEIM_BOSSES,condition:selectAlfheimCondition,shrine:'light',depthBonus:2},
  vanaheim:{encounters:VANAHEIM_ENCOUNTERS,bosses:VANAHEIM_BOSSES,condition:selectVanaheimCondition,shrine:'growth',depthBonus:2},
  helheim:{encounters:HEL_CHAMBERS,condition:()=>'gjoll-lights',depthBonus:6,hoardPool:'hel-hoard',chamberPool:'hel-chambers'}
};
const MAX_SEED_LENGTH = 160;

type DoorLinks = Partial<Record<ExitDirection, string>>;
export type FloorRoom = Readonly<{
  id: string;
  x: number;
  y: number;
  kind: 'start' | 'combat' | 'treasure' | 'secret' | 'boss' | 'shop' | 'shrine' | 'forge' | 'miniboss' | 'gauntlet';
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
  shopAdjustment?:number;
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
  forward?: ExitDirection;
  doors: DoorLinks;
};

export function readFloorSeed(parameters: URLSearchParams): string | undefined {
  const seed = parameters.get('seed')?.trim();
  return seed && seed.length <= MAX_SEED_LENGTH ? seed : undefined;
}

function shuffle<T>(values: readonly T[], rng: SeededRng): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function createFloorGraph(seed: string,number=1,scenario?:ChallengeId|PlayableRealmId,generation:FloorGeneration=FLOOR_GENERATION,branch?:CampaignBranch): FloorGraph {
  if (!seed.trim() || seed.length > MAX_SEED_LENGTH) throw new RangeError('Expected a seed of 1–160 characters');
  const chapter=scenario?undefined:campaignChapter(number,generation,branch);
  if(branch&&!chapter)throw new RangeError('Invalid campaign branch');
  if(isChallenge(scenario)){
    if(number!==1||seed!==challengeDefinition(scenario).seed)throw new RangeError('Invalid challenge floor');
    return createChallengeFloor(scenario);
  }
  const realm=isPlayableRealm(scenario)?scenario:undefined;
  if(scenario&&(!realm||number!==1))throw new RangeError('Invalid realm floor');
  const ending=campaignEndingIn(chapter);
  const biome=chapter?CAMPAIGN_CHAPTERS[chapter].biome:realm??'midgard';
  const floorSeed=realm?`${seed}::${realm}`:campaignFloorSeed(seed,number,generation,branch);
  const layout = rngStream(floorSeed, 'descent:layout');
  const realmFloor=biome==='midgard'?undefined:REALM_FLOORS[biome];
  const encounters = [...(realmFloor?.encounters??(number===1?FIRST_SOUL_ROOMS:
    generation===1?ASHEN_ENCOUNTERS.slice(0,10):ASHEN_ENCOUNTERS))];
  const encounterDepthBonus=realmFloor?.depthBonus??(number===2?2:0);
  const encounterStream = rngStream(floorSeed, 'descent:encounters');
  const geometryStream = rngStream(floorSeed, 'descent:chambers');
  const geometries = [...ROOM_GEOMETRY_IDS];
  const rewards = rngStream(floorSeed, 'descent:rewards');
  const weight=(item:RelicDefinition)=>RARITY_WEIGHTS[item.rarity];
  const hoard = pickWeighted(RELIC_REGISTRY.forPool(realmFloor?.hoardPool??(number===1?'hoard':'deep-hoard')),weight,rngStream(floorSeed,'descent:hoard-reward'));
  const eligible = RELIC_REGISTRY.forPool(realmFloor?.chamberPool??(number===1?'rootvault':'deep-rootvault')).filter(item=>item.id!==hoard.id);
  const relics = number===1?shuffle(eligible,rewards):Array.from({length:COMBAT_ROOMS-1},()=>{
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
    const choices = depth === 1 ? ['east'] as const : (['north', 'south', 'east'] as const).filter(d => available(previous, d));
    const next = choices[layout.int(choices.length)]!;
    previous.forward = next;
    previous = addRoom(previous, next, depth <= COMBAT_ROOMS ? 'combat' : 'boss', depth);
    if (previous.kind === 'combat') trunk.push(previous);
  }
  const boss = previous;
  const expansion=rngStream(floorSeed,'descent:boss-alt').int(12);
  const realmBosses=realmFloor?.bosses;
  const bossId=ending?CAMPAIGN_ENDINGS[ending].boss:
    realmBosses?realmBosses[rngStream(floorSeed,`${biome}:boss`).int(realmBosses.length)]!:
    number===1?(generation>=2&&expansion<4?ROOTVAULT_BOSSES[3+expansion]!:
    ROOTVAULT_BOSSES[rngStream(floorSeed,'descent:boss').int(3)]!):'ash-vowguard';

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
  if(realm==='svartalfheim'){
    const open=serviceBranches();
    const late=open.filter(branch=>branch.room.depth>=4);
    const choices=late.length?late:open.length?open:
      EXIT_DIRECTIONS.filter(direction=>available(start,direction)).map(direction=>({room:start,direction}));
    const forge=choices[sanctuaryStream.int(choices.length)]!;
    addRoom(forge.room,forge.direction,'forge',forge.room.depth);
  }
  const specials=!scenario&&generation>=4?drawSpecialChambers(floorSeed,number):undefined;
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
  const roomWithoutRelic = rewards.int(COMBAT_ROOMS);
  const rooms: Record<string, FloorRoom> = {};
  const rankOrder:readonly EnemyRank[]=rngStream(floorSeed,'descent:enemy-ranks').int(2)===0?
    ['ironclad','quickened']:['quickened','ironclad'];
  const venue={treasure:'treasure',boss:'boss',secret:'secret',shop:'shop',
    shrine:realmFloor?.shrine??(number===1?'divine':'covenant'),forge:'forge',miniboss:'miniboss',gauntlet:'gauntlet'} as const;
  for (const room of occupied.values()) {
    const combatIndex = room.depth - 1;
    let encounter: FirstRoom | undefined;
    let geometry: RoomGeometryId | undefined;
    if(room.kind==='miniboss')geometry=specials!.guardian.geometry;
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
    if (room === treasure) relic = hoard;
    else if (room.kind === 'combat' && combatIndex !== roomWithoutRelic) {
      relic = relics[combatIndex - Number(combatIndex > roomWithoutRelic)];
    }
    const configuration=chapter==='ashen-vault'&&room.kind==='combat'&&encounter&&geometry?ASHEN_ROOMS.find(candidate=>candidate.encounter.id===encounter.id&&candidate.geometry===geometry):undefined;
    const rank=room.kind==='gauntlet'?'quickened':configuration&&room.depth===5?rankOrder[0]:configuration&&room.depth===8?rankOrder[1]:undefined;
    const relicSource=room.kind==='start'||room.kind==='combat'?(rank&&room.depth===5?'specialty':undefined):venue[room.kind];
    const offerPool=relicSource?(realmFloor?.offerPools?.[relicSource]??relicSource):undefined;
    const shopAdjustment=room.kind==='shop'?rngStream(floorSeed,`shop-quote:${room.id}`).int(5)-2:undefined;
    rooms[room.id] = Object.freeze({...room, doors: Object.freeze(room.doors), encounter:configuration?.encounter??encounter,
      geometry, configuration:configuration?.id, relic, rank, relicSource, offerPool, shopAdjustment,boss:room===boss?bossId:room.kind==='miniboss'?specials!.guardian.boss:undefined});
  }
  const condition=(realmFloor?.condition??selectFloorCondition)(floorSeed);
  return Object.freeze({seed,number,realm,chapter,biome,condition,start:start.id,boss:boss.id,rooms:Object.freeze(rooms)});
}
