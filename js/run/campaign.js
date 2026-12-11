import { CAMPAIGN_CHAPTERS, campaignChapter, campaignPath } from './routeGraph.js';
export const FLOOR_GENERATION = 5;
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
export function campaignFloorCount(generation, branch) {
    return campaignPath(generation, branch).length;
}
export function campaignEndingIn(chapter) {
    return CAMPAIGN_ENDING_IDS.find(id => CAMPAIGN_ENDINGS[id].chapter === chapter);
}
export function campaignEndingFor(run) {
    if (run.outcome !== 'complete' || run.realm || run.challenge)
        return;
    const id = campaignEndingIn(campaignChapter(run.floorNumber ?? 1, run.generation ?? 1, run.branch));
    if (!id)
        return;
    const ending = CAMPAIGN_ENDINGS[id];
    if (ending.boss === run.boss && (run.generation ?? 1) >= ending.minGeneration)
        return id;
}
export function clearedAshenVault(run) {
    if (run.realm || run.challenge)
        return false;
    const floor = run.floorNumber ?? 1;
    const path = campaignPath(run.generation ?? 1, run.branch);
    const current = path[floor - 1];
    return !!current && current.branch === run.branch && path.slice(0, floor - 1).some(step => step.chapter === 'ashen-vault');
}
/** Earlier releases retain their existing room and encounter seeds. */
export function campaignFloorSeed(seed, floor, generation = FLOOR_GENERATION, branch) {
    const chapter = campaignChapter(floor, generation, branch);
    if (!chapter)
        throw new RangeError('Invalid campaign floor');
    if (floor === 1)
        return seed;
    const definition = CAMPAIGN_CHAPTERS[chapter];
    const suffix = 'seedSuffix' in definition ? definition.seedSuffix : `campaign-floor:${floor}`;
    return `${seed}::${suffix}`;
}
