export const FLOOR_GENERATION = 5;
export const CAMPAIGN_FLOORS = 3;
export const FLOOR_TITLES = ['Rootvault', 'Ashen Vault', 'The Halls of Hel'];
export const HELS_DOMINION = {
    name: 'Hel’s Dominion',
    boss: 'hel',
    reward: 'hel-thread',
    arrival: 'Gjöll runs through the halls. Stay clear of the pale lights.',
    revelation: 'Hel shows you the abandoned loom. The Norns tied the dead to Yggdrasil’s roots to mend them, and every lost soul pulled the knot tighter.',
    epilogue: 'You cut your own thread and carry the loose end back to the living. The tree can begin to heal.'
};
export function campaignFloorCount(generation) {
    return generation >= 3 ? CAMPAIGN_FLOORS : 2;
}
export function reachesHel(floor, generation, boss) {
    return floor === CAMPAIGN_FLOORS && generation >= 3 && boss === HELS_DOMINION.boss;
}
/** Earlier releases retain their existing room and encounter seeds. */
export function campaignFloorSeed(seed, floor, generation = FLOOR_GENERATION) {
    if (!Number.isSafeInteger(floor) || floor < 1 || floor > campaignFloorCount(generation))
        throw new RangeError('Invalid campaign floor');
    return floor === 1 ? seed : `${seed}::campaign-floor:${floor}`;
}
