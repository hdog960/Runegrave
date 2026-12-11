import { campaignChapter } from './routeGraph.js';
export const FLOOR_GENERATION = 5;
export const CAMPAIGN_FLOORS = 3;
export const CAMPAIGN_ENDINGS = {
    'hels-dominion': {
        chapter: 'halls-of-hel', minGeneration: 3, boss: 'hel',
        name: 'Hel’s Dominion',
        reward: 'hel-thread',
        arrival: 'Gjöll runs through the halls. Stay clear of the pale lights.',
        revelation: 'Hel shows you the abandoned loom. The Norns tied the dead to Yggdrasil’s roots to mend them, and every lost soul pulled the knot tighter.',
        epilogue: 'You cut your own thread and carry the loose end back to the living. The tree can begin to heal.'
    }
};
export const HELS_DOMINION = CAMPAIGN_ENDINGS['hels-dominion'];
export const CAMPAIGN_ENDING_IDS = Object.keys(CAMPAIGN_ENDINGS);
export const isCampaignEnding = (id) => typeof id === 'string' && Object.hasOwn(CAMPAIGN_ENDINGS, id);
export function campaignFloorCount(generation) {
    return generation >= 3 ? CAMPAIGN_FLOORS : 2;
}
export function campaignEndingIn(chapter) {
    return CAMPAIGN_ENDING_IDS.find(id => CAMPAIGN_ENDINGS[id].chapter === chapter);
}
export function campaignEndingFor(run) {
    if (run.outcome !== 'complete' || run.realm || run.challenge)
        return;
    const id = campaignEndingIn(campaignChapter(run.floorNumber ?? 1, run.branch));
    if (!id)
        return;
    const ending = CAMPAIGN_ENDINGS[id];
    if (ending.boss === run.boss && (run.generation ?? 1) >= ending.minGeneration)
        return id;
}
/** Earlier releases retain their existing room and encounter seeds. */
export function campaignFloorSeed(seed, floor, generation = FLOOR_GENERATION) {
    if (!Number.isSafeInteger(floor) || floor < 1 || floor > campaignFloorCount(generation))
        throw new RangeError('Invalid campaign floor');
    return floor === 1 ? seed : `${seed}::campaign-floor:${floor}`;
}
