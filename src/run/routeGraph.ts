import { FIRST_THREAD_GENERATION, THREAD_OBJECT_IDS, UNWRITTEN_LOOM_GENERATION, type ThreadObjectId } from './firstThread.js';
import type { FloorBiome, PlayableRealmId } from '../content/realmCatalog.js';
import type { ChallengeId } from '../content/challenges.js';
import type { CampaignEndingId, FloorGeneration } from './campaign.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';

export const CAMPAIGN_CHAPTERS={
  rootvault:{title:'Rootvault',gate:'ROOTVAULT',biome:'midgard',seedSuffix:''},
  'ashen-vault':{title:'Ashen Vault',gate:'ASHEN STAIR',biome:'midgard',seedSuffix:'campaign-floor:2'},
  'frost-crossing':{title:'Frost Crossing',gate:'FROST PASS',biome:'niflheim',seedSuffix:'campaign-frost-crossing'},
  'halls-of-hel':{title:'The Halls of Hel',gate:'HEL DESCENT',biome:'helheim',seedSuffix:'campaign-floor:3'},
  'shattered-causeway':{title:'The Shattered Causeway',gate:'SKY STAIR',biome:'asgard',seedSuffix:'asgard-causeway'},
  'valaskjalf':{title:'Valaskjálf',gate:'THRONE GATE',biome:'asgard',seedSuffix:'asgard-throne'},
  'serpent-gullet':{title:'The Serpent’s Gullet',gate:'WORLD SERPENT MAW',biome:'serpent',seedSuffix:'serpent-gullet'},
  'serpent-heart':{title:'The Heart Coil',gate:'HEART COIL',biome:'serpent',seedSuffix:'serpent-heart'},
  'unwoven-halls':{title:'The Unwoven Halls',gate:'ROOT STAIR',biome:'helheim',seedSuffix:'crown-unwoven-halls'},
  'fading-vault':{title:'The Fading Vault',gate:'ASHEN RETURN',biome:'midgard',seedSuffix:'crown-fading-vault'},
  'yggdrasil-crown':{title:'The Crown of Yggdrasil',gate:'CROWN GATE',biome:'midgard',seedSuffix:'crown-first-root'},
  'unspun-forge':{title:'The Unspun Forge',gate:'FIRST THREAD',biome:'svartalfheim',seedSuffix:'first-thread-forge'},
  'unwritten-loom':{title:'The Unwritten Loom',gate:'LOOM DOOR',biome:'asgard',seedSuffix:'first-thread-unwritten-loom'},
  'green-before-light':{title:'Green Before Light',gate:'UNLIT GATE',biome:'vanaheim',seedSuffix:'first-thread-green'},
  'nastrond-shore':{title:'The Shore of Náströnd',gate:'LOWER FERRY',biome:'helheim',seedSuffix:'nastrond-shore'}
} as const satisfies Readonly<Record<string,{title:string;gate:string;biome:FloorBiome;seedSuffix:string}>>;
export type CampaignChapter=keyof typeof CAMPAIGN_CHAPTERS;
const branches={
  'frost-crossing':{name:'Frost Crossing'},
  asgard:{name:'Asgard Ascent'},
  'gjoll-below':{name:'Beyond Gjöll'},
  'serpents-coil':{name:'The Serpent’s Coil'},
  crown:{name:'Crown of Yggdrasil',parent:'asgard'},
  'first-thread':{name:'First Thread',parent:'crown'}
} as const;
export type CampaignBranch=keyof typeof branches;
export const CAMPAIGN_BRANCHES:Readonly<Record<CampaignBranch,Readonly<{name:string;parent?:CampaignBranch}>>>=branches;
export type RouteProgress=Readonly<{
  realmVictories?:Readonly<Partial<Record<PlayableRealmId,string>>>;
  challengeVictories?:Readonly<Partial<Record<ChallengeId,string>>>;
  routeVictories?:Readonly<Partial<Record<CampaignBranch,string>>>;
  endingVictories?:Readonly<Partial<Record<CampaignEndingId,string>>>;
  threadObjects?:Readonly<Partial<Record<ThreadObjectId,string>>>;
}>;
export type RouteRequirement=
  | Readonly<{kind:'realm';id:PlayableRealmId}>
  | Readonly<{kind:'challenge';id:ChallengeId}>
  | Readonly<{kind:'route';id:CampaignBranch}>
  | Readonly<{kind:'ending';id:CampaignEndingId}>
  | Readonly<{kind:'thread';id:ThreadObjectId}>;
type RouteEdge=Readonly<{to:CampaignChapter;branch?:CampaignBranch;requires?:readonly RouteRequirement[];minGeneration?:FloorGeneration}>;
export type CampaignExitDoor=Readonly<{direction:ExitDirection;edge?:RouteEdge}>;
type CampaignStep=Readonly<{chapter:CampaignChapter;branch?:CampaignBranch}>;
type RouteGate=Readonly<{from:CampaignChapter;to:CampaignChapter;parent?:CampaignBranch;missing:readonly RouteRequirement[]}>;

export const CAMPAIGN_EDGES:Readonly<Record<CampaignChapter,readonly RouteEdge[]>>={
  rootvault:[{to:'ashen-vault'},{to:'frost-crossing',branch:'frost-crossing',requires:[{kind:'realm',id:'niflheim'}],minGeneration:5}],
  'ashen-vault':[{to:'halls-of-hel',minGeneration:3},
        {to:'shattered-causeway',branch:'asgard',requires:[{kind:'ending',id:'hels-dominion'}],minGeneration:6},
    {to:'serpent-gullet',branch:'serpents-coil',requires:[{kind:'ending',id:'hels-dominion'},{kind:'realm',id:'jotunheim'}],minGeneration:16}],
  'frost-crossing':[{to:'halls-of-hel',minGeneration:5}],
  'halls-of-hel':[{to:'nastrond-shore',branch:'gjoll-below',requires:[{kind:'ending',id:'hels-dominion'}],minGeneration:7}],
  'shattered-causeway':[{to:'valaskjalf',minGeneration:6}],
  valaskjalf:[{to:'unwoven-halls',branch:'crown',requires:[{kind:'ending',id:'throne-of-asgard'},{kind:'ending',id:'serpents-coil'}],minGeneration:34}],
  'unwoven-halls':[{to:'fading-vault',minGeneration:34}],
  'fading-vault':[{to:'yggdrasil-crown',minGeneration:34}],
  'yggdrasil-crown':[{to:'unspun-forge',branch:'first-thread',minGeneration:FIRST_THREAD_GENERATION,
    requires:[{kind:'ending',id:'crown-of-yggdrasil'},...THREAD_OBJECT_IDS.map(id=>({kind:'thread' as const,id}))]}],
  'unspun-forge':[{to:'green-before-light',minGeneration:FIRST_THREAD_GENERATION}],
  'green-before-light':[{to:'unwritten-loom',minGeneration:UNWRITTEN_LOOM_GENERATION}],
  'unwritten-loom':[],
  'serpent-gullet':[{to:'serpent-heart',minGeneration:16}],
  'serpent-heart':[],
  'nastrond-shore':[]
};

export const isCampaignBranch=(value:unknown):value is CampaignBranch=>
  typeof value==='string'&&Object.hasOwn(CAMPAIGN_BRANCHES,value);

function edgesInGeneration(chapter:CampaignChapter,generation:FloorGeneration):readonly RouteEdge[] {
  return CAMPAIGN_EDGES[chapter].filter(edge=>generation>=(edge.minGeneration??1));
}

export function campaignEdges(chapter:CampaignChapter,generation:FloorGeneration,branch?:CampaignBranch):readonly RouteEdge[] {
  return edgesInGeneration(chapter,generation).filter(edge=>!edge.branch||CAMPAIGN_BRANCHES[edge.branch].parent===branch);
}

export function campaignPath(generation:FloorGeneration,branch?:CampaignBranch):readonly CampaignStep[] {
  const remaining:CampaignBranch[]=[];
  // A saved route names the latest choice. Its parents identify the earlier forks.
  for(let current=branch;current;current=CAMPAIGN_BRANCHES[current]?.parent){
    if(remaining.includes(current))throw new RangeError('Campaign route parents contain a cycle');
    remaining.push(current);
  }
  const path:CampaignStep[]=[];
  let chapter:CampaignChapter|undefined='rootvault';
  let enteredBranch:CampaignBranch|undefined;
  while(chapter){
    if(path.some(step=>step.chapter===chapter))throw new RangeError('Campaign path contains a cycle');
    path.push({chapter,branch:enteredBranch});
    const eligible=campaignEdges(chapter,generation,enteredBranch);
    const wanted=remaining.at(-1);
    // Restore choices that have already been made, regardless of current unlocks.
    const next=(wanted?eligible.find(edge=>edge.branch===wanted):undefined)??eligible.find(edge=>!edge.branch);
    if(next?.branch)remaining.pop();
    enteredBranch=next?.branch??enteredBranch;
    chapter=next?.to;
  }
  return path;
}

export function campaignChapter(floor:number,generation:FloorGeneration,branch?:CampaignBranch):CampaignChapter|undefined {
  const step=campaignPath(generation,branch)[floor-1];
  if(step&&step.branch===branch)return step.chapter;
}

function requirementVictory({kind,id}:RouteRequirement,progress:RouteProgress):string|undefined {
  switch(kind){
    case 'realm': return progress.realmVictories?.[id];
    case 'challenge': return progress.challengeVictories?.[id];
    case 'route': return progress.routeVictories?.[id];
    case 'ending': return progress.endingVictories?.[id];
    case 'thread': return progress.threadObjects?.[id];
  }
}

export function missingRouteRequirements(requirements:readonly RouteRequirement[],progress:RouteProgress):RouteRequirement[] {
  return requirements.filter(requirement=>{
    const attempt=requirementVictory(requirement,progress);
    return typeof attempt!=='string'||attempt.length===0;
  });
}

export function campaignRouteGates(generation:FloorGeneration,progress:RouteProgress,earnedBy?:string):readonly RouteGate[] {
  return (Object.keys(CAMPAIGN_EDGES) as CampaignChapter[]).flatMap(from=>
    edgesInGeneration(from,generation).flatMap(edge=>{
      if(!edge.branch||!edge.requires?.length)return [];
      const missing=missingRouteRequirements(edge.requires,progress);
      if(earnedBy!==undefined&&(missing.length||!edge.requires.some(requirement=>requirementVictory(requirement,progress)===earnedBy)))return [];
      const {parent}=CAMPAIGN_BRANCHES[edge.branch];
      return [{from,to:edge.to,...(parent?{parent}:{}),missing}];
    }));
}

export function campaignExitDoors(links:Readonly<Partial<Record<ExitDirection,string>>>,edges:readonly RouteEdge[],canFinish=false):CampaignExitDoor[] {
  // Keep the default stair or ending exit in its original position.
  const free=EXIT_DIRECTIONS.filter(direction=>links[direction]===undefined);
  const primary=free.find(direction=>direction==='north')??free.find(direction=>direction==='south')??free[0];
  const choices=canFinish||!edges.length?[undefined,...edges]:edges;
  if(!primary||choices.length>free.length)throw new RangeError('Campaign exits exceed available doors');
  const available=[primary,...free.filter(direction=>direction!==primary)];
  return choices.map((edge,index)=>edge?{direction:available[index]!,edge}:{direction:available[index]!});
}

export function availableCampaignExitDoors(doors:readonly CampaignExitDoor[],progress:RouteProgress):CampaignExitDoor[] {
  return doors.filter(({edge})=>!edge?.requires||!missingRouteRequirements(edge.requires,progress).length);
}
