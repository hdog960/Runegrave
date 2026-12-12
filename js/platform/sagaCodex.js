import { CAMPAIGN_BRANCHES, isCampaignBranch } from '../run/routeGraph.js';
import { THREAD_OBJECT_IDS } from '../run/firstThread.js';
import { BOSS_CATALOG, BOSS_IDS } from '../content/bossCatalog.js';
import { CHARACTER_CATALOG } from '../content/characters.js';
import { CHALLENGES, CHALLENGE_IDS, FORSAKEN_HOARD, HOARD_TRIAL, isChallenge } from '../content/challenges.js';
import { DEPTH_ENEMIES } from '../content/deepEnemies.js';
import { isPlayableRealm, PLAYABLE_SIDE_REALMS } from '../content/realmCatalog.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { CAMPAIGN_ENDINGS, CAMPAIGN_ENDING_IDS, isCampaignEnding } from '../run/campaign.js';
import { EMPTY_CODEX, ORIGINAL_FOES } from '../run/codex.js';
import { CONSUMABLES } from '../run/consumables.js';
import { TALISMANS } from '../run/loadout.js';
import { EMPTY_PROGRESS } from './runSaves.js';
const time = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const dates = (row) => time.format(row.date);
const duration = (seconds) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
const names = (label) => label.toLowerCase().split(' ').map(capitalize).join(' ');
const knownCount = (visible, total) => `${visible} of ${total} discovered`;
const gearEntries = [
    ...RELIC_REGISTRY.items.map(item => ({ id: item.id, name: item.name, note: item.description, state: 'Relic' })),
    ...RELIC_REGISTRY.activeItems.map(item => ({ id: item.id, name: item.name, note: item.description, state: 'Active relic' })),
    ...Object.entries(TALISMANS).map(([id, item]) => ({ id, name: item.name, note: item.description, state: 'Talisman' })),
    ...Object.entries(CONSUMABLES).map(([id, item]) => ({ id, name: item.name, note: item.description, state: capitalize(item.category) }))
];
const foeActions = {
    counter: 'Warns and fires back when struck while ready.',
    sweep: 'Warns before three volleys that sweep across its aim.',
    volley: 'Fires a volley after a visible windup.',
    dash: 'Charges down a marked lane.',
    heal: 'Restores vitality to nearby enemies.',
    summon: 'Summons reinforcements when left alone.',
    blink: 'Vanishes before returning to strike.',
    drain: 'Steals vitality at close range.',
    split: 'Splits into smaller enemies when defeated.',
    predict: 'Leads its shots toward your movement.',
    contact: 'Closes in to deal damage on contact.',
    echo: 'Fires a second burst after its first volley.',
    ward: 'Wards off frontal attacks while winding up.'
};
const foes = [
    ...Object.entries(ORIGINAL_FOES).map(([id, entry]) => ({ id, name: entry.name, note: entry.description })),
    ...Object.entries(DEPTH_ENEMIES).map(([id, entry]) => ({ id, name: names(entry.label), note: foeActions[entry.action] }))
];
function markName(mark) {
    const [family, id] = mark.split(':');
    if (family === 'guardian')
        return BOSS_CATALOG[id]?.name;
    if (family === 'challenge' && isChallenge(id))
        return CHALLENGES[id].name;
    if (family === 'realm' && isPlayableRealm(id))
        return PLAYABLE_SIDE_REALMS[id].name;
    if (family === 'route' && isCampaignBranch(id))
        return CAMPAIGN_BRANCHES[id].name;
    if (family === 'ending' && isCampaignEnding(id))
        return CAMPAIGN_ENDINGS[id].name;
    if (family === 'fatebound' && isCampaignEnding(id))
        return `Fatebound ${CAMPAIGN_ENDINGS[id].name}`;
}
function characterMarks(progress, character) {
    const marks = new Set(progress.codex?.marks[character] ?? []);
    for (const [attempt, boss] of Object.entries(progress.victories ?? {})) {
        if ((progress.victoryCharacters?.[attempt] ?? 'wayfarer') === character)
            marks.add(`guardian:${boss}`);
    }
    if (progress.ashenClears?.[character])
        marks.add('guardian:ash-vowguard');
    return [...marks].map(markName).filter((name) => !!name);
}
function runName(run) {
    const branch = isCampaignBranch(run.branch) ? CAMPAIGN_BRANCHES[run.branch].name : undefined;
    if (isCampaignEnding(run.ending)) {
        const { name } = CAMPAIGN_ENDINGS[run.ending];
        return branch ? `${name} via ${branch}` : name;
    }
    if (run.challenge && isChallenge(run.challenge))
        return CHALLENGES[run.challenge].name;
    if (run.realm && isPlayableRealm(run.realm))
        return PLAYABLE_SIDE_REALMS[run.realm].name;
    return branch ?? 'Campaign';
}
export function codexSection(category, progress) {
    const codex = progress.codex ?? EMPTY_CODEX;
    switch (category) {
        case 'items': {
            const known = gearEntries.filter(item => codex.items.includes(item.id)).sort((a, b) => a.name.localeCompare(b.name));
            return { hint: knownCount(known.length, gearEntries.length), entries: known };
        }
        case 'foes': {
            const known = foes.filter(foe => codex.seen.includes(foe.id));
            return { hint: knownCount(known.length, foes.length), entries: known.map(foe => ({ ...foe, state: codex.defeated.includes(foe.id) ? 'Defeated' : 'Seen' })) };
        }
        case 'guardians': {
            const defeated = new Set([...Object.values(progress.victories ?? {}), ...codex.defeated]);
            const known = BOSS_IDS.filter(id => defeated.has(id) || codex.seen.includes(id));
            return { hint: knownCount(known.length, BOSS_IDS.length), entries: known.map(id => ({
                    name: BOSS_CATALOG[id].name, note: `${BOSS_CATALOG[id].phases.length} combat phases`, state: defeated.has(id) ? 'Defeated' : 'Seen'
                })) };
        }
        case 'challenges': {
            const clears = CHALLENGE_IDS.filter(id => progress.challengeVictories?.[id]);
            const modes = [HOARD_TRIAL, FORSAKEN_HOARD];
            const modeClears = modes.filter(id => progress.challengeVictories?.[id]);
            const entries = [...CHALLENGE_IDS, ...modes].map(id => ({ name: CHALLENGES[id].name, note: CHALLENGES[id].risk,
                state: progress.challengeVictories?.[id] ? 'Cleared' : id === FORSAKEN_HOARD && !progress.challengeVictories?.[HOARD_TRIAL] ? 'Locked' : 'Open' }));
            return { hint: `${clears.length} of ${CHALLENGE_IDS.length} challenges cleared · ${modeClears.length} of ${modes.length} Hoard modes cleared`, entries };
        }
        case 'endings': {
            const unlocked = CAMPAIGN_ENDING_IDS.filter(id => progress.endingVictories?.[id]);
            return { hint: knownCount(unlocked.length, CAMPAIGN_ENDING_IDS.length), entries: unlocked.map(id => ({
                    name: CAMPAIGN_ENDINGS[id].name, note: CAMPAIGN_ENDINGS[id].revelation, state: 'Completed'
                })) };
        }
        case 'achievements': {
            const endings = CAMPAIGN_ENDING_IDS.filter(id => progress.endingVictories?.[id]).length;
            const objects = THREAD_OBJECT_IDS.filter(id => progress.threadObjects?.[id]).length;
            const entries = [
                { name: 'All the Songs', note: `Story endings ${endings}/${CAMPAIGN_ENDING_IDS.length}`, state: endings === CAMPAIGN_ENDING_IDS.length ? 'Earned' : 'Open' },
                { name: 'Crack in the Loom', note: `First Thread objects ${objects}/${THREAD_OBJECT_IDS.length}`, state: progress.routeVictories?.['first-thread'] ? 'Earned' : 'Open' },
                { name: 'Double Hoard', note: 'Complete both Hoard modes.', state: progress.challengeVictories?.['hoard-trials'] && progress.challengeVictories?.['forsaken-hoard'] ? 'Earned' : 'Open' }
            ];
            for (const [hero, records] of Object.entries(progress.fateboundRecords ?? {})) {
                if (!Object.hasOwn(CHARACTER_CATALOG, hero) || !records)
                    continue;
                for (const [ending, record] of Object.entries(records)) {
                    if (!isCampaignEnding(ending) || !record || !Number.isFinite(record.seconds) || !Number.isFinite(record.wounds))
                        continue;
                    entries.push({ name: `Fatebound ${CAMPAIGN_ENDINGS[ending].name}`, note: `${CHARACTER_CATALOG[hero].short} · ${duration(record.seconds)} · ${record.wounds} wounds`, state: 'Record' });
                }
            }
            return { hint: 'Achievements and Fatebound records', entries };
        }
        case 'marks':
            return { hint: 'Completion marks by character', entries: Object.entries(CHARACTER_CATALOG)
                    .map(([id, item]) => { const marks = characterMarks(progress, id); return { name: item.name, note: marks.join(' · ') || 'No marks earned.', state: String(marks.length) }; }) };
        default:
            return { hint: `${codex.history.length} recent descents`, entries: codex.history.map(run => ({
                    name: `${Object.hasOwn(CHARACTER_CATALOG, run.character) ? CHARACTER_CATALOG[run.character].short : run.character} · ${run.difficulty ? 'Fatebound ' : ''}${runName(run)}`, state: run.outcome === 'dead' ? 'Fallen' : 'Cleared',
                    note: `${dates(run)} · Floor ${run.floor} · ${run.rooms} chambers · ${run.wounds} wounds · ${duration(run.seconds)}`
                })) };
    }
}
export function installSagaCodex(getProgress) {
    const panel = document.querySelector('#saga-codex-panel');
    const select = document.querySelector('#codex-category');
    const hint = document.querySelector('#codex-status');
    const list = document.querySelector('#codex-entries');
    if (!panel || !select || !hint || !list)
        return;
    panel.hidden = false;
    let progress = EMPTY_PROGRESS;
    const render = () => {
        const section = codexSection(select.value, progress);
        hint.textContent = section.hint;
        list.replaceChildren(...section.entries.map(entry => {
            const li = document.createElement('li'), name = document.createElement('strong'), note = document.createElement('p');
            name.textContent = entry.name;
            note.textContent = entry.note;
            li.append(name);
            if (entry.state) {
                const badge = document.createElement('small');
                badge.textContent = entry.state;
                li.append(badge);
            }
            li.append(note);
            return li;
        }));
        if (!section.entries.length) {
            const li = document.createElement('li');
            li.textContent = select.value === 'history' ? 'Complete a descent to begin your history.' : 'Discover entries by playing.';
            list.append(li);
        }
        list.scrollTop = 0;
    };
    select.addEventListener('change', render);
    panel.addEventListener('toggle', () => {
        if (!panel.open)
            return;
        hint.textContent = 'Reading this device’s Codex.';
        void getProgress().then(saved => { progress = saved; if (panel.open)
            render(); });
    });
}
