import { EXIT_DIRECTIONS } from './wayfinding.js';
export const CAMPAIGN_CHAPTERS = {
    rootvault: { title: 'Rootvault', gate: 'ROOTVAULT' },
    'ashen-vault': { title: 'Ashen Vault', gate: 'ASHEN STAIR' },
    'frost-crossing': { title: 'Frost Crossing', gate: 'FROST PASS', biome: 'niflheim' },
    'halls-of-hel': { title: 'The Halls of Hel', gate: 'HEL DESCENT', biome: 'helheim' }
};
export const CAMPAIGN_EDGES = {
    rootvault: [{ to: 'ashen-vault' }, { to: 'frost-crossing', branch: 'frost-crossing', requires: 'niflheim', minGeneration: 5 }],
    'ashen-vault': [{ to: 'halls-of-hel', minGeneration: 3 }],
    'frost-crossing': [{ to: 'halls-of-hel', minGeneration: 5 }],
    'halls-of-hel': []
};
export const isCampaignBranch = (value) => value === 'frost-crossing';
export function campaignChapter(floor, branch) {
    if (floor === 1)
        return 'rootvault';
    if (floor === 2)
        return branch ?? 'ashen-vault';
    if (floor === 3)
        return 'halls-of-hel';
}
export function campaignExits(chapter, generation, unlocked) {
    return CAMPAIGN_EDGES[chapter].filter(edge => generation >= (edge.minGeneration ?? 1) && (!edge.requires || unlocked.includes(edge.requires)));
}
export function campaignExitDoors(links, edges) {
    // Keep the default stair or ending exit in its original position.
    const free = EXIT_DIRECTIONS.filter(direction => links[direction] === undefined);
    const primary = free.find(direction => direction === 'north') ?? free.find(direction => direction === 'south') ?? free[0];
    if (!primary || edges.length > free.length)
        throw new RangeError('Campaign exits exceed available doors');
    const available = [primary, ...free.filter(direction => direction !== primary)];
    return edges.length ? edges.map((edge, index) => ({ direction: available[index], edge })) : [{ direction: primary }];
}
