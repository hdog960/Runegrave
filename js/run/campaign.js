export const CAMPAIGN_FLOORS = 2;
export const FLOOR_TITLES = ['Rootvault', 'Ashen Vault'];
/** The original first-floor seeds and layout streams retain their identity. */
export function campaignFloorSeed(seed, floor) {
    if (!Number.isSafeInteger(floor) || floor < 1 || floor > CAMPAIGN_FLOORS)
        throw new RangeError('Invalid campaign floor');
    return floor === 1 ? seed : `${seed}::campaign-floor:${floor}`;
}
