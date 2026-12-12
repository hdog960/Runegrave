import { RELIC_REGISTRY, type RelicId, type RelicPool } from '../content/relicRegistry.js';
import { rngStream } from '../core/rng.js';
import { type FloorGraph, type FloorRoom } from './floorGraph.js';
import { pickWeighted } from './encounterSelection.js';
import { eligibleRelics, relicPoolWeight, type RelicEligibility } from './relicPools.js';

export type Foretelling=Readonly<{room:string;reward:RelicId}>;

function rewardSource(room:FloorRoom):RelicPool|undefined {
  return room.relic?.pools.find(pool=>pool==='rootvault'||pool==='deep-rootvault'||pool.endsWith('-chambers'));
}

export function nextForetellingRoom(floor:FloorGraph,visited:ReadonlySet<string>,rewritten?:string):FloorRoom|undefined {
  return Object.values(floor.rooms).find(room=>room.kind==='combat'&&room.id!==rewritten&&!visited.has(room.id)&&rewardSource(room));
}

export function drawForetelling(floor:FloorGraph,room:FloorRoom,eligibility:RelicEligibility):Foretelling|undefined {
  const source=rewardSource(room);
  if(!source)return;
  const candidates=eligibleRelics(source,eligibility).filter(relic=>relic.id!==room.relic?.id);
  if(!candidates.length)return;
  const roll=rngStream(floor.seed,`foretelling:${floor.number}:${room.id}`);
  const reward=pickWeighted(candidates,relicPoolWeight,roll);
  return {room:room.id,reward:reward.id};
}

export function applyForetelling(floor:FloorGraph,choice:Foretelling):FloorGraph|undefined {
  const room=floor.rooms[choice.room];
  const source=room&&rewardSource(room);
  const reward=RELIC_REGISTRY.get(choice.reward);
  if(!room||room.kind!=='combat'||!source||!reward?.pools.includes(source)||reward.id===room.relic?.id)return;
  return {...floor,rooms:{...floor.rooms,[room.id]:{...room,relic:reward}}};
}
