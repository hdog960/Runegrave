export const CAMPAIGN_FLOORS = 2;
export const FLOOR_TITLES = ['Rootvault','Ashen Vault'] as const;

/** The original first-floor seeds and layout streams retain their identity. */
export function campaignFloorSeed(seed:string,floor:number):string {
  if(!Number.isSafeInteger(floor)||floor<1||floor>CAMPAIGN_FLOORS)throw new RangeError('Invalid campaign floor');
  return floor===1?seed:`${seed}::campaign-floor:${floor}`;
}
