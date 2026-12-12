import { NIFLHEIM_BOSSES, ROOTVAULT_ALTERNATE_BOSSES, ROOTVAULT_BASE_BOSSES, type BossId } from '../content/bossCatalog.js';
import { rngStream } from '../core/rng.js';
import type { RunSnapshot } from './runSnapshot.js';
import { DEEP_REALM_GENERATION } from './deepRealmChambers.js';
import { CAMPAIGN_CHAPTERS, campaignChapter, campaignEdges, campaignPath, type CampaignBranch, type CampaignChapter } from './routeGraph.js';

// Append each new generation so existing checkpoints keep their original layouts.
const FLOOR_GENERATIONS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28] as const;
export type FloorGeneration=typeof FLOOR_GENERATIONS[number];
export const FLOOR_GENERATION=FLOOR_GENERATIONS.at(-1)!;
export const isFloorGeneration=(value:unknown):value is FloorGeneration=>
  FLOOR_GENERATIONS.some(generation=>generation===value);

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
  },
  'throne-of-asgard':{
    chapter:'valaskjalf',minGeneration:6,boss:'odins-echo',
    name:'The Throne of Asgard',
    reward:'empty-throne-seal',
    arrival:'Odin’s seat is empty. Something still watches the worlds through it.',
    revelation:'The Echo remembers Odin pulling the first root loose to find the fate of the gods. He went below to follow it and left a voice on his throne to answer in his place.',
    epilogue:'You break the seal that binds the voice to the seat. For the first time since Odin left, Asgard can hear what is happening below.'
  },
  'serpents-coil':{
    chapter:'serpent-heart',minGeneration:16,boss:'jormungandr',
    name:'The Serpent’s Coil',reward:'broken-coil',
    arrival:'The sea is behind the ribs. Find a foothold before the current turns.',
    revelation:'Jörmungandr shows you roots dragged into the sea by a knot in the thread of fate. The serpent bit down to hold them while they healed.',
    epilogue:'You sever the knot. As the roots rise, the sea withdraws from the mouth of the great coil.'
  },
  'debt-of-gjoll':{
    chapter:'nastrond-shore',minGeneration:7,boss:'oath-eater',
    name:'The Debt of Gjöll',
    reward:'ferrymans-debt',
    arrival:'A second landing waits below Gjöll. The dead brought here have paid the fare many times over.',
    revelation:'The Oath-Eater bound the unpaid fares to the dead themselves. Each crossing drew their souls back to the shore.',
    epilogue:'You break the tally stone. The ferryman carries his last passengers across without asking what they owe.'
  }
} as const satisfies Readonly<Record<string,EndingDefinition>>;
export const HELS_DOMINION=CAMPAIGN_ENDINGS['hels-dominion'];
export type CampaignEndingId=keyof typeof CAMPAIGN_ENDINGS;
export const CAMPAIGN_ENDING_IDS=Object.keys(CAMPAIGN_ENDINGS) as CampaignEndingId[];
export const isCampaignEnding=(id:unknown):id is CampaignEndingId=>typeof id==='string'&&Object.hasOwn(CAMPAIGN_ENDINGS,id);

export function drawGuardian(floorSeed:string,stream:string,bosses:readonly BossId[]):BossId {
  return bosses[rngStream(floorSeed,stream).int(bosses.length)]!;
}

function rootvaultGuardian(floorSeed:string,generation:FloorGeneration):BossId {
  if(generation>=2){
    const roll=rngStream(floorSeed,'descent:boss-alt').int(12);
    const alternate=roll===ROOTVAULT_ALTERNATE_BOSSES.length&&generation>=DEEP_REALM_GENERATION?
      'lintel-wight':ROOTVAULT_ALTERNATE_BOSSES[roll];
    if(alternate)return alternate;
  }
  return drawGuardian(floorSeed,'descent:boss',ROOTVAULT_BASE_BOSSES);
}

const CHAPTER_GUARDIANS:Readonly<Record<CampaignChapter,(floorSeed:string,generation:FloorGeneration)=>BossId>>={
  rootvault:rootvaultGuardian,
  'ashen-vault':()=>'ash-vowguard',
  'frost-crossing':floorSeed=>drawGuardian(floorSeed,'niflheim:boss',NIFLHEIM_BOSSES),
  'halls-of-hel':()=>HELS_DOMINION.boss,
  'shattered-causeway':()=>'sky-stair-keeper',
  valaskjalf:()=>CAMPAIGN_ENDINGS['throne-of-asgard'].boss,
  'nastrond-shore':()=>CAMPAIGN_ENDINGS['debt-of-gjoll'].boss,
  'serpent-gullet':()=>'jaws-warden',
  'serpent-heart':()=>CAMPAIGN_ENDINGS['serpents-coil'].boss
};

export function campaignGuardian(chapter:CampaignChapter,floorSeed:string,generation:FloorGeneration):BossId {
  return CHAPTER_GUARDIANS[chapter](floorSeed,generation);
}

export function campaignFloorCount(generation:FloorGeneration,branch?:CampaignBranch):number {
  return campaignPath(generation,branch).length;
}

export function campaignEndingIn(chapter:CampaignChapter|undefined,generation:FloorGeneration,branch?:CampaignBranch):CampaignEndingId|undefined {
  const ending=CAMPAIGN_ENDING_IDS.find(id=>CAMPAIGN_ENDINGS[id].chapter===chapter&&generation>=CAMPAIGN_ENDINGS[id].minGeneration);
  if(ending&&chapter&&campaignEdges(chapter,generation,branch).every(edge=>edge.branch))return ending;
}

export function campaignEndingFor(run:Pick<RunSnapshot,'outcome'|'floorNumber'|'generation'|'boss'|'branch'|'realm'|'challenge'>):CampaignEndingId|undefined {
  if(run.outcome!=='complete'||run.realm||run.challenge)return;
  const generation=run.generation??1;
  const chapter=campaignChapter(run.floorNumber??1,generation,run.branch);
  const id=campaignEndingIn(chapter,generation,run.branch);
  if(id&&CAMPAIGN_ENDINGS[id].boss===run.boss)return id;
}

export function clearedAshenVault(run:Pick<RunSnapshot,'floorNumber'|'generation'|'branch'|'realm'|'challenge'>):boolean {
  if(run.realm||run.challenge)return false;
  const floor=run.floorNumber??1;
  const path=campaignPath(run.generation??1,run.branch);
  const current=path[floor-1];
  return !!current&&current.branch===run.branch&&path.slice(0,floor-1).some(step=>step.chapter==='ashen-vault');
}

/** A chapter keeps its shipped seed when a route changes its position. */
export function campaignFloorSeed(seed:string,floor:number,generation:FloorGeneration=FLOOR_GENERATION,branch?:CampaignBranch):string {
  const chapter=campaignChapter(floor,generation,branch);
  if(!chapter)throw new RangeError('Invalid campaign floor');
  const {seedSuffix}=CAMPAIGN_CHAPTERS[chapter];
  return seedSuffix?`${seed}::${seedSuffix}`:seed;
}
