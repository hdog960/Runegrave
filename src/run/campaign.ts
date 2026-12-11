import type { BossId } from '../content/bossCatalog.js';
import type { RunSnapshot } from './runSnapshot.js';
import { campaignChapter, type CampaignChapter } from './routeGraph.js';

export const FLOOR_GENERATION=5;
export type FloorGeneration=1|2|3|4|typeof FLOOR_GENERATION;
export const CAMPAIGN_FLOORS=3;

type EndingDefinition=Readonly<{chapter:CampaignChapter;boss:BossId;minGeneration:FloorGeneration;
  name:string;reward:string;arrival:string;revelation:string;epilogue:string}>;
export const CAMPAIGN_ENDINGS={
  'hels-dominion':{
    chapter:'halls-of-hel',minGeneration:3,boss:'hel',
    name:'Hel’s Dominion',
    reward:'hel-thread',
    arrival:'Gjöll runs through the halls. Stay clear of the pale lights.',
    revelation:'Hel shows you the abandoned loom. The Norns tied the dead to Yggdrasil’s roots to mend them, and every lost soul pulled the knot tighter.',
    epilogue:'You cut your own thread and carry the loose end back to the living. The tree can begin to heal.'
  }
} as const satisfies Readonly<Record<string,EndingDefinition>>;
export const HELS_DOMINION=CAMPAIGN_ENDINGS['hels-dominion'];
export type CampaignEndingId=keyof typeof CAMPAIGN_ENDINGS;
export const CAMPAIGN_ENDING_IDS=Object.keys(CAMPAIGN_ENDINGS) as CampaignEndingId[];
export const isCampaignEnding=(id:unknown):id is CampaignEndingId=>typeof id==='string'&&Object.hasOwn(CAMPAIGN_ENDINGS,id);

export function campaignFloorCount(generation:FloorGeneration):number {
  return generation>=3?CAMPAIGN_FLOORS:2;
}

export function campaignEndingIn(chapter:CampaignChapter|undefined):CampaignEndingId|undefined {
  return CAMPAIGN_ENDING_IDS.find(id=>CAMPAIGN_ENDINGS[id].chapter===chapter);
}

export function campaignEndingFor(run:Pick<RunSnapshot,'outcome'|'floorNumber'|'generation'|'boss'|'branch'|'realm'|'challenge'>):CampaignEndingId|undefined {
  if(run.outcome!=='complete'||run.realm||run.challenge)return;
  const id=campaignEndingIn(campaignChapter(run.floorNumber??1,run.branch));
  if(!id)return;
  const ending=CAMPAIGN_ENDINGS[id];
  if(ending.boss===run.boss&&(run.generation??1)>=ending.minGeneration)return id;
}

/** Earlier releases retain their existing room and encounter seeds. */
export function campaignFloorSeed(seed:string,floor:number,generation:FloorGeneration=FLOOR_GENERATION):string {
  if(!Number.isSafeInteger(floor)||floor<1||floor>campaignFloorCount(generation))throw new RangeError('Invalid campaign floor');
  return floor===1?seed:`${seed}::campaign-floor:${floor}`;
}
