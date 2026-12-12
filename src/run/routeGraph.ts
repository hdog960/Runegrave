import type { FloorBiome, PlayableRealmId } from '../content/realmCatalog.js';
import type { FloorGeneration } from './campaign.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';

export const CAMPAIGN_CHAPTERS={
  rootvault:{title:'Rootvault',gate:'ROOTVAULT',biome:'midgard'},
  'ashen-vault':{title:'Ashen Vault',gate:'ASHEN STAIR',biome:'midgard'},
  'frost-crossing':{title:'Frost Crossing',gate:'FROST PASS',biome:'niflheim',seedSuffix:'campaign-frost-crossing'},
  'halls-of-hel':{title:'The Halls of Hel',gate:'HEL DESCENT',biome:'helheim'}
} as const satisfies Readonly<Record<string,{title:string;gate:string;biome:FloorBiome;seedSuffix?:string}>>;
export type CampaignChapter=keyof typeof CAMPAIGN_CHAPTERS;
export type CampaignBranch='frost-crossing';
type RouteEdge=Readonly<{to:CampaignChapter;branch?:CampaignBranch;requires?:PlayableRealmId;minGeneration?:FloorGeneration}>;
export type CampaignExitDoor=Readonly<{direction:ExitDirection;edge?:RouteEdge}>;
type CampaignStep=Readonly<{chapter:CampaignChapter;branch?:CampaignBranch}>;

export const CAMPAIGN_EDGES:Readonly<Record<CampaignChapter,readonly RouteEdge[]>>={
  rootvault:[{to:'ashen-vault'},{to:'frost-crossing',branch:'frost-crossing',requires:'niflheim',minGeneration:5}],
  'ashen-vault':[{to:'halls-of-hel',minGeneration:3}],
  'frost-crossing':[{to:'halls-of-hel',minGeneration:5}],
  'halls-of-hel':[]
};

export const isCampaignBranch=(value:unknown):value is CampaignBranch=>value==='frost-crossing';

export function campaignPath(generation:FloorGeneration,branch?:CampaignBranch):readonly CampaignStep[] {
  const path:CampaignStep[]=[];
  let chapter:CampaignChapter|undefined='rootvault';
  let enteredBranch:CampaignBranch|undefined;
  while(chapter){
    if(path.some(step=>step.chapter===chapter))throw new RangeError('Campaign path contains a cycle');
    path.push({chapter,branch:enteredBranch});
    const edges:readonly RouteEdge[]=CAMPAIGN_EDGES[chapter];
    const eligible=edges.filter(edge=>generation>=(edge.minGeneration??1));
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

export function campaignExits(chapter:CampaignChapter,generation:FloorGeneration,clearedRealms:readonly PlayableRealmId[]):readonly RouteEdge[] {
  return CAMPAIGN_EDGES[chapter].filter(edge=>generation>=(edge.minGeneration??1)&&(!edge.requires||clearedRealms.includes(edge.requires)));
}

export function campaignRealmGates(generation:FloorGeneration):readonly {from:CampaignChapter;to:CampaignChapter;realm:PlayableRealmId}[] {
  return (Object.keys(CAMPAIGN_EDGES) as CampaignChapter[]).flatMap(from=>
    CAMPAIGN_EDGES[from].flatMap(edge=>edge.branch&&edge.requires&&generation>=(edge.minGeneration??1)?
      [{from,to:edge.to,realm:edge.requires}]:[]));
}

export function campaignExitDoors(links:Readonly<Partial<Record<ExitDirection,string>>>,edges:readonly RouteEdge[]):CampaignExitDoor[] {
  // Keep the default stair or ending exit in its original position.
  const free=EXIT_DIRECTIONS.filter(direction=>links[direction]===undefined);
  const primary=free.find(direction=>direction==='north')??free.find(direction=>direction==='south')??free[0];
  if(!primary||edges.length>free.length)throw new RangeError('Campaign exits exceed available doors');
  const available=[primary,...free.filter(direction=>direction!==primary)];
  return edges.length?edges.map((edge,index)=>({direction:available[index]!,edge})):[{direction:primary}];
}
