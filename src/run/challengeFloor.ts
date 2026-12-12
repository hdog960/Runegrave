import { challengeDefinition, type ChallengeId } from '../content/challenges.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { FIRST_SOUL_ROOMS, type FirstRoom } from './firstSoul.js';
import type { FloorGraph, FloorRoom } from './floorGraph.js';

export function createChallengeFloor(id:ChallengeId):FloorGraph {
  const challenge=challengeDefinition(id);
  const art=FIRST_SOUL_ROOMS.find(room=>room.id===challenge.art)!;
  const encounter:FirstRoom={...art,id:`arena-${id}`,title:challenge.name,artBaseId:art.id,waves:challenge.waves,strength:1};
  const rooms:Record<string,FloorRoom>={
    '0,0':{id:'0,0',x:0,y:0,kind:'start',depth:0,forward:'east',doors:{east:'1,0'}},
    '1,0':{id:'1,0',x:1,y:0,kind:'combat',depth:1,forward:'east',doors:{west:'0,0',east:'2,0'},encounter,
      rank:challenge.rank,geometry:challenge.geometry,relic:RELIC_REGISTRY.require(challenge.arenaRelic)},
    '2,0':{id:'2,0',x:2,y:0,kind:'boss',depth:2,doors:{west:'1,0'},boss:challenge.boss}
  };
  return {seed:challenge.seed,number:1,biome:challenge.theme??'midgard',condition:challenge.condition,start:'0,0',boss:'2,0',rooms,challenge:id};
}
