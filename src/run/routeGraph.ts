import type { FloorGeneration } from './campaign.js';

export const CAMPAIGN_CHAPTERS={
  rootvault:{title:'Rootvault',gate:'ROOTVAULT'},
  'ashen-vault':{title:'Ashen Vault',gate:'ASHEN STAIR'},
  'frost-crossing':{title:'Frost Crossing',gate:'FROST PASS',biome:'niflheim'},
  'halls-of-hel':{title:'The Halls of Hel',gate:'HEL DESCENT',biome:'helheim'}
} as const;
export type CampaignChapter=keyof typeof CAMPAIGN_CHAPTERS;
export type CampaignBranch='frost-crossing';
export type RoutePrerequisite='niflheim';
type RouteEdge=Readonly<{to:CampaignChapter;requires?:RoutePrerequisite;minGeneration?:FloorGeneration}>;

export const CAMPAIGN_EDGES:Readonly<Record<CampaignChapter,readonly RouteEdge[]>>={
  rootvault:[{to:'ashen-vault'},{to:'frost-crossing',requires:'niflheim',minGeneration:5}],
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
