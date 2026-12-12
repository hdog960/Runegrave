import type { BossId } from '../content/bossCatalog.js';
import type { CampaignEndingId } from './campaign.js';

export const FATEBOUND_GENERATION=36;
export const FATEBOUND='fatebound' as const;
export type CampaignDifficulty=typeof FATEBOUND;

const variants={
  'ash-vowguard':'ash-vowguard-awakened',
  hel:'hel-unveiled',
  'odins-echo':'storm-throne-echo',
  'odin-unbound':'odin-last-root'
} as const satisfies Partial<Record<BossId,BossId>>;

export function fateboundGuardian(id:BossId):BossId {
  return variants[id as keyof typeof variants]??id;
}
export function baseGuardian(id:string|undefined,difficulty?:CampaignDifficulty):string|undefined {
  if(!difficulty)return id;
  return Object.entries(variants).find(([,variant])=>variant===id)?.[0]??id;
}

export type FateboundRecord=Readonly<{attempt:string;seconds:number;wounds:number}>;
export type FateboundHeroRecords=Readonly<Partial<Record<CampaignEndingId,FateboundRecord>>>;
export function betterFateboundRecord(next:FateboundRecord,from?:FateboundRecord):boolean {
  return !from||typeof from.wounds!=='number'||typeof from.seconds!=='number'||next.wounds<from.wounds||
    next.wounds===from.wounds&&next.seconds<from.seconds;
}
