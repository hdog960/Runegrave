import type { FloorGeneration } from './campaign.js';
import { EXIT_DIRECTIONS, type ExitDirection } from './wayfinding.js';

export const CAMPAIGN_CHAPTERS={
  rootvault:{title:'Rootvault',gate:'ROOTVAULT'},
  'ashen-vault':{title:'Ashen Vault',gate:'ASHEN STAIR'},
  'frost-crossing':{title:'Frost Crossing',gate:'FROST PASS',biome:'niflheim'},
  'halls-of-hel':{title:'The Halls of Hel',gate:'HEL DESCENT',biome:'helheim'}
} as const;
export type CampaignChapter=keyof typeof CAMPAIGN_CHAPTERS;
export type CampaignBranch='frost-crossing';
export type RoutePrerequisite='niflheim';
type RouteEdge=Readonly<{to:CampaignChapter;branch?:CampaignBranch;requires?:RoutePrerequisite;minGeneration?:FloorGeneration}>;
export type CampaignExitDoor=Readonly<{direction:ExitDirection;edge?:RouteEdge}>;

export const CAMPAIGN_EDGES:Readonly<Record<CampaignChapter,readonly RouteEdge[]>>={
  rootvault:[{to:'ashen-vault'},{to:'frost-crossing',branch:'frost-crossing',requires:'niflheim',minGeneration:5}],
  'ashen-vault':[{to:'halls-of-hel',minGeneration:3}],
  'frost-crossing':[{to:'halls-of-hel',minGeneration:5}],
  'halls-of-hel':[]
};

export const isCampaignBranch=(value:unknown):value is CampaignBranch=>value==='frost-crossing';

export function campaignChapter(floor:number,branch?:CampaignBranch):CampaignChapter|undefined {
  if(floor===1)return 'rootvault';
  if(floor===2)return branch??'ashen-vault';
  if(floor===3)return 'halls-of-hel';
}

export function campaignExits(chapter:CampaignChapter,generation:FloorGeneration,unlocked:readonly RoutePrerequisite[]):readonly RouteEdge[] {
  return CAMPAIGN_EDGES[chapter].filter(edge=>generation>=(edge.minGeneration??1)&&(!edge.requires||unlocked.includes(edge.requires)));
}

export function campaignExitDoors(links:Readonly<Partial<Record<ExitDirection,string>>>,edges:readonly RouteEdge[]):CampaignExitDoor[] {
  // Keep the default stair or ending exit in its original position.
  const free=EXIT_DIRECTIONS.filter(direction=>links[direction]===undefined);
  const primary=free.find(direction=>direction==='north')??free.find(direction=>direction==='south')??free[0];
  if(!primary||edges.length>free.length)throw new RangeError('Campaign exits exceed available doors');
  const available=[primary,...free.filter(direction=>direction!==primary)];
  return edges.length?edges.map((edge,index)=>({direction:available[index]!,edge})):[{direction:primary}];
}
