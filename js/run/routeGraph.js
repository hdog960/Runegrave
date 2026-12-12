import { EXIT_DIRECTIONS } from './wayfinding.js';
export const CAMPAIGN_CHAPTERS = {
    rootvault: { title: 'Rootvault', gate: 'ROOTVAULT', biome: 'midgard' },
    'ashen-vault': { title: 'Ashen Vault', gate: 'ASHEN STAIR', biome: 'midgard' },
    'frost-crossing': { title: 'Frost Crossing', gate: 'FROST PASS', biome: 'niflheim', seedSuffix: 'campaign-frost-crossing' },
    'halls-of-hel': { title: 'The Halls of Hel', gate: 'HEL DESCENT', biome: 'helheim' }
};
export const CAMPAIGN_BRANCHES = {
    'frost-crossing': { name: 'Frost Crossing' }
};
export const CAMPAIGN_EDGES = {
    rootvault: [{ to: 'ashen-vault' }, { to: 'frost-crossing', branch: 'frost-crossing', requires: [{ kind: 'realm', id: 'niflheim' }], minGeneration: 5 }],
    'ashen-vault': [{ to: 'halls-of-hel', minGeneration: 3 }],
    'frost-crossing': [{ to: 'halls-of-hel', minGeneration: 5 }],
    'halls-of-hel': []
};
export const isCampaignBranch = (value) => typeof value === 'string' && Object.hasOwn(CAMPAIGN_BRANCHES, value);
export function campaignEdges(chapter, generation) {
    return CAMPAIGN_EDGES[chapter].filter(edge => generation >= (edge.minGeneration ?? 1));
}
export function campaignPath(generation, branch) {
    const path = [];
    let chapter = 'rootvault';
    let enteredBranch;
    while (chapter) {
        if (path.some(step => step.chapter === chapter))
            throw new RangeError('Campaign path contains a cycle');
        path.push({ chapter, branch: enteredBranch });
        const eligible = campaignEdges(chapter, generation);
        // A saved branch records a past choice. Its original unlock is checked only at the gate.
        const next = (branch && !enteredBranch ? eligible.find(edge => edge.branch === branch) : undefined) ?? eligible.find(edge => !edge.branch);
        enteredBranch = next?.branch ?? enteredBranch;
        chapter = next?.to;
    }
    return path;
}
export function campaignChapter(floor, generation, branch) {
    const step = campaignPath(generation, branch)[floor - 1];
    if (step && step.branch === branch)
        return step.chapter;
}
export function missingRouteRequirements(requirements, progress) {
    return requirements.filter(requirement => {
        const { kind, id } = requirement;
        const attempt = kind === 'realm' ? progress.realmVictories?.[id] : kind === 'challenge' ? progress.challengeVictories?.[id] : progress.endingVictories?.[id];
        return typeof attempt !== 'string' || attempt.length === 0;
    });
}
export function campaignRouteGates(generation, progress) {
    return Object.keys(CAMPAIGN_EDGES).flatMap(from => campaignEdges(from, generation).flatMap(edge => edge.branch && edge.requires?.length ?
        [{ from, to: edge.to, missing: missingRouteRequirements(edge.requires, progress) }] : []));
}
export function campaignExitDoors(links, edges, progress) {
    // Keep the default stair or ending exit in its original position.
    const free = EXIT_DIRECTIONS.filter(direction => links[direction] === undefined);
    const primary = free.find(direction => direction === 'north') ?? free.find(direction => direction === 'south') ?? free[0];
    if (!primary || edges.length > free.length)
        throw new RangeError('Campaign exits exceed available doors');
    const available = [primary, ...free.filter(direction => direction !== primary)];
    if (!edges.length)
        return [{ direction: primary }];
    // A locked route keeps its compass direction when other routes open.
    return edges.flatMap((edge, index) => edge.requires && missingRouteRequirements(edge.requires, progress).length ?
        [] : [{ direction: available[index], edge }]);
}
