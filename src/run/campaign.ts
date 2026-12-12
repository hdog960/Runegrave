import { NIFLHEIM_BOSSES, ROOTVAULT_ALTERNATE_BOSSES, ROOTVAULT_BASE_BOSSES, type BossId } from '../content/bossCatalog.js';
import { UNWRITTEN_LOOM_GENERATION } from './firstThread.js';
import { baseGuardian } from './fatebound.js';
import { FORSAKEN_HOARD } from '../content/challenges.js';
import { rngStream } from '../core/rng.js';
import type { RunSnapshot } from './runSnapshot.js';
import { DEEP_REALM_GENERATION } from './deepRealmChambers.js';
import { CAMPAIGN_CHAPTERS, campaignChapter, campaignEdges, campaignPath, type CampaignBranch, type CampaignChapter } from './routeGraph.js';

// Append each new generation so existing checkpoints keep their original layouts.
const FLOOR_GENERATIONS=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46] as const;
export type FloorGeneration=typeof FLOOR_GENERATIONS[number];
export const FLOOR_GENERATION=FLOOR_GENERATIONS.at(-1)!;
export const isFloorGeneration=(value:unknown):value is FloorGeneration=>
  FLOOR_GENERATIONS.some(generation=>generation===value);

type EndingDefinition=Readonly<{boss:BossId;minGeneration:FloorGeneration;
  name:string;reward:string;arrival:string;revelation:string;epilogue:string}> &
  (Readonly<{chapter:CampaignChapter}>|Readonly<{challenge:typeof FORSAKEN_HOARD}>);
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
  },
  'crown-of-yggdrasil':{
    chapter:'yggdrasil-crown',minGeneration:34,boss:'odin-unbound',
    name:'Crown of Yggdrasil',reward:'rootkeepers-clasp',
    arrival:'Follow the root out of the old vault. The sky is closer than it appears.',
    revelation:'Odin has held the split beneath Yggdrasil since he left his throne. He asks you to take his place and keep the first root bound.',
    epilogue:'You draw him out and graft the living ends together. The root twists toward the places it has yet to grow.'
  },
  'dragons-reckoning':{
    challenge:FORSAKEN_HOARD,minGeneration:29,boss:'forsaken-fafnir',
    name:'Dragon’s Reckoning',reward:'dragons-heirloom',
    arrival:'You hear a bell beneath the gold. Fáfnir waits between you and the bell rope.',
    revelation:'Under Fáfnir’s hoard you find a bell cast from the silver once paid to free the dead. He had swallowed its clapper, and every oath made over the hoard tightened around his heart.',
    epilogue:'You ring the bell with its lost clapper. The last oath breaks, and the dead who paid into the hoard hear their names again.'
  },
  'first-thread-unbound':{
    chapter:'unwritten-loom',minGeneration:UNWRITTEN_LOOM_GENERATION,boss:'unbound-weaver',
    name:'The First Thread Unbound',reward:'thread-unbroken',
    arrival:'Threads from the living worlds gather here. Follow the one that slips through the frame.',
    revelation:'The Weaver was the first person the Norns ever saved. She kept weaving the moment of her rescue so it could never be taken from her.',
    epilogue:'You sit with the Weaver while she cuts her own strand loose. The loom falls quiet. Beyond it, you hear the living call to each other by names they chose.'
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
  'serpent-heart':()=>CAMPAIGN_ENDINGS['serpents-coil'].boss,
  'unwoven-halls':()=>'root-of-gjoll',
  'fading-vault':()=>'furnace-of-memory',
  'yggdrasil-crown':()=>CAMPAIGN_ENDINGS['crown-of-yggdrasil'].boss,
  'unspun-forge':()=>'keeper-of-the-first-anvil',
  'green-before-light':()=>'seed-without-shadow',
  'unwritten-loom':()=>CAMPAIGN_ENDINGS['first-thread-unbound'].boss
};

export function campaignGuardian(chapter:CampaignChapter,floorSeed:string,generation:FloorGeneration):BossId {
  return CHAPTER_GUARDIANS[chapter](floorSeed,generation);
}

export function campaignFloorCount(generation:FloorGeneration,branch?:CampaignBranch):number {
  return campaignPath(generation,branch).length;
}

export function campaignEndingIn(chapter:CampaignChapter|undefined,generation:FloorGeneration,branch?:CampaignBranch):CampaignEndingId|undefined {
  const ending=CAMPAIGN_ENDING_IDS.find(id=>{
    const definition=CAMPAIGN_ENDINGS[id];
    return 'chapter' in definition&&definition.chapter===chapter&&generation>=definition.minGeneration;
  });
  if(ending&&chapter&&campaignEdges(chapter,generation,branch).every(edge=>edge.branch))return ending;
}

export function campaignEndingFor(run:Pick<RunSnapshot,'outcome'|'floorNumber'|'generation'|'boss'|'branch'|'realm'|'challenge'|'difficulty'>):CampaignEndingId|undefined {
  if(run.outcome!=='complete'||run.realm)return;
  const generation=run.generation??1;
  if(run.challenge){
    const ending=CAMPAIGN_ENDINGS['dragons-reckoning'];
    if(run.challenge===ending.challenge&&generation>=ending.minGeneration&&run.boss===ending.boss)return 'dragons-reckoning';
    return;
  }
  const chapter=campaignChapter(run.floorNumber??1,generation,run.branch);
  const id=campaignEndingIn(chapter,generation,run.branch);
  if(id&&CAMPAIGN_ENDINGS[id].boss===baseGuardian(run.boss,run.difficulty))return id;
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
