import type { FloorBiome, PlayableRealmId } from '../content/realmCatalog.js';
import type { ChallengeId } from '../content/challenges.js';
import type { CampaignEndingId, FloorGeneration } from './campaign.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';

export const CAMPAIGN_CHAPTERS={
  rootvault:{title:'Rootvault',gate:'ROOTVAULT',biome:'midgard'},
  'ashen-vault':{title:'Ashen Vault',gate:'ASHEN STAIR',biome:'midgard'},
  'frost-crossing':{title:'Frost Crossing',gate:'FROST PASS',biome:'niflheim',seedSuffix:'campaign-frost-crossing'},
  'halls-of-hel':{title:'The Halls of Hel',gate:'HEL DESCENT',biome:'helheim'}
} as const satisfies Readonly<Record<string,{title:string;gate:string;biome:FloorBiome;seedSuffix?:string}>>;
export type CampaignChapter=keyof typeof CAMPAIGN_CHAPTERS;
export const CAMPAIGN_BRANCHES={
  'frost-crossing':{name:'Frost Crossing'}
} as const;
export type CampaignBranch=keyof typeof CAMPAIGN_BRANCHES;
export type RouteProgress=Readonly<{
  realmVictories?:Readonly<Partial<Record<PlayableRealmId,string>>>;
  challengeVictories?:Readonly<Partial<Record<ChallengeId,string>>>;
  endingVictories?:Readonly<Partial<Record<CampaignEndingId,string>>>;
}>;
export type RouteRequirement=
  | Readonly<{kind:'realm';id:PlayableRealmId}>
  | Readonly<{kind:'challenge';id:ChallengeId}>
  | Readonly<{kind:'ending';id:CampaignEndingId}>;
type RouteEdge=Readonly<{to:CampaignChapter;branch?:CampaignBranch;requires?:readonly RouteRequirement[];minGeneration?:FloorGeneration}>;
export type CampaignExitDoor=Readonly<{direction:ExitDirection;edge?:RouteEdge}>;
type CampaignStep=Readonly<{chapter:CampaignChapter;branch?:CampaignBranch}>;
type RouteGate=Readonly<{from:CampaignChapter;to:CampaignChapter;missing:readonly RouteRequirement[]}>;

export const CAMPAIGN_EDGES:Readonly<Record<CampaignChapter,readonly RouteEdge[]>>={
  rootvault:[{to:'ashen-vault'},{to:'frost-crossing',branch:'frost-crossing',requires:[{kind:'realm',id:'niflheim'}],minGeneration:5}],
  'ashen-vault':[{to:'halls-of-hel',minGeneration:3}],
  'frost-crossing':[{to:'halls-of-hel',minGeneration:5}],
  'halls-of-hel':[]
};

export const isCampaignBranch=(value:unknown):value is CampaignBranch=>
  typeof value==='string'&&Object.hasOwn(CAMPAIGN_BRANCHES,value);

function edgesInGeneration(chapter:CampaignChapter,generation:FloorGeneration):readonly RouteEdge[] {
  return CAMPAIGN_EDGES[chapter].filter(edge=>generation>=(edge.minGeneration??1));
}

export function campaignPath(generation:FloorGeneration,branch?:CampaignBranch):readonly CampaignStep[] {
  const path:CampaignStep[]=[];
  let chapter:CampaignChapter|undefined='rootvault';
  let enteredBranch:CampaignBranch|undefined;
  while(chapter){
    if(path.some(step=>step.chapter===chapter))throw new RangeError('Campaign path contains a cycle');
    path.push({chapter,branch:enteredBranch});
    const eligible=edgesInGeneration(chapter,generation);
    // A saved branch records a past choice. Its original unlock is checked only at the gate.
    const next=(branch&&!enteredBranch?eligible.find(edge=>edge.branch===branch):undefined)??eligible.find(edge=>!edge.branch);
    enteredBranch=next?.branch??enteredBranch;
    chapter=next?.to;
  }
  return path;
}

export function campaignChapter(floor:number,generation:FloorGeneration,branch?:CampaignBranch):CampaignChapter|undefined {
  const step=campaignPath(generation,branch)[floor-1];
  if(step&&step.branch===branch)return step.chapter;
}

export function missingRouteRequirements(requirements:readonly RouteRequirement[],progress:RouteProgress):RouteRequirement[] {
  return requirements.filter(requirement=>{
    const {kind,id}=requirement;
    const attempt=kind==='realm'?progress.realmVictories?.[id]:kind==='challenge'?progress.challengeVictories?.[id]:progress.endingVictories?.[id];
    return typeof attempt!=='string'||attempt.length===0;
  });
}

export function campaignExits(chapter:CampaignChapter,generation:FloorGeneration,progress:RouteProgress):readonly RouteEdge[] {
  return edgesInGeneration(chapter,generation).filter(edge=>!edge.requires||!missingRouteRequirements(edge.requires,progress).length);
}

export function campaignRouteGates(generation:FloorGeneration,progress:RouteProgress):readonly RouteGate[] {
  return (Object.keys(CAMPAIGN_EDGES) as CampaignChapter[]).flatMap(from=>
    edgesInGeneration(from,generation).flatMap(edge=>edge.branch&&edge.requires?.length?
      [{from,to:edge.to,missing:missingRouteRequirements(edge.requires,progress)}]:[]));
}

export function campaignExitDoors(links:Readonly<Partial<Record<ExitDirection,string>>>,edges:readonly RouteEdge[]):CampaignExitDoor[] {
  // Keep the default stair or ending exit in its original position.
  const free=EXIT_DIRECTIONS.filter(direction=>links[direction]===undefined);
  const primary=free.find(direction=>direction==='north')??free.find(direction=>direction==='south')??free[0];
  if(!primary||edges.length>free.length)throw new RangeError('Campaign exits exceed available doors');
  const available=[primary,...free.filter(direction=>direction!==primary)];
  return edges.length?edges.map((edge,index)=>({direction:available[index]!,edge})):[{direction:primary}];
}
