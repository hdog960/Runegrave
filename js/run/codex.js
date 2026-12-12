import { BOSS_CATALOG } from '../content/bossCatalog.js';
import { DEPTH_ENEMIES } from '../content/deepEnemies.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { campaignEndingFor } from './campaign.js';
import { CONSUMABLES } from './consumables.js';
import { TALISMANS } from './loadout.js';
import { EINHERJAR_TICKS_PER_SECOND } from './einherjar.js';
export const ORIGINAL_FOES = {
    draugr: { name: 'Draugr', description: 'Closes the distance to strike with its claws.' },
    wisp: { name: 'Wisp', description: 'Circles the hero and fires pale spirit bolts.' },
    archer: { name: 'Archer', description: 'Lines up an aimed shot from a distance.' },
    charger: { name: 'Charger', description: 'Warns along the lane before rushing to the end of it.' },
    sentinel: { name: 'Root Sentinel', description: 'Casts a fan of runes from a fixed position.' },
    shade: { name: 'Shade', description: 'Vanishes and reappears with a visible outline.' }
};
const itemIds = new Set([...RELIC_REGISTRY.items.map(item => item.id), ...RELIC_REGISTRY.activeItems.map(item => item.id),
    ...Object.keys(CONSUMABLES), ...Object.keys(TALISMANS)]);
const foeIds = new Set([...Object.keys(ORIGINAL_FOES), ...Object.keys(DEPTH_ENEMIES), ...Object.keys(BOSS_CATALOG)]);
export const EMPTY_CODEX = { items: [], seen: [], defeated: [], marks: {}, history: [] };
export const CODEX_HISTORY_LIMIT = 40;
function readableEntries(value, isEntry) {
    if (!Array.isArray(value))
        return [];
    return value.every(isEntry) ? value : value.filter(isEntry);
}
function isStoredCodexRun(value) {
    if (!value || typeof value !== 'object')
        return false;
    const { attempt, date, character, outcome, floor, rooms, seconds, wounds } = value;
    return typeof attempt === 'string' && attempt.length > 0 && typeof character === 'string' && character.length > 0 &&
        (outcome === 'dead' || outcome === 'complete') && typeof date === 'number' && Number.isFinite(new Date(date).valueOf()) &&
        [floor, rooms, seconds, wounds].every(number => typeof number === 'number' && Number.isSafeInteger(number) && number >= 0);
}
export function readableCodex(value) {
    if (value === undefined)
        return;
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return EMPTY_CODEX;
    const isId = (entry) => typeof entry === 'string' && entry.length > 0;
    const isMark = (entry) => typeof entry === 'string' && /^[^:]+:[^:]+$/.test(entry);
    const items = readableEntries(value.items, isId);
    const seen = readableEntries(value.seen, isId);
    const defeated = readableEntries(value.defeated, isId);
    const history = readableEntries(value.history, isStoredCodexRun);
    const marks = value.marks && typeof value.marks === 'object' && !Array.isArray(value.marks) ? value.marks : EMPTY_CODEX.marks;
    const entries = Object.entries(marks);
    const lists = entries.map(([character, list]) => [character, readableEntries(list, isMark)]);
    const readableMarks = lists.every(([, list], index) => list === entries[index]?.[1]) ? marks : Object.fromEntries(lists);
    if (items === value.items && seen === value.seen && defeated === value.defeated && readableMarks === value.marks && history === value.history) {
        return value;
    }
    return { ...value, items, seen, defeated, marks: readableMarks, history };
}
export function parseDiscoveries(value) {
    if (!value || typeof value !== 'object')
        return;
    const { items, seen, defeated, rooms, seconds } = value;
    const list = (input, known) => Array.isArray(input) && input.length <= known.size &&
        new Set(input).size === input.length && input.every(id => known.has(id));
    if (!list(items, itemIds) || !list(seen, foeIds) || !list(defeated, foeIds) || defeated.some(id => !seen.includes(id)) ||
        typeof rooms !== 'number' || !Number.isSafeInteger(rooms) || rooms < 0 || rooms > 10_000 ||
        typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0 || seconds > 1_000_000)
        return;
    return { items, seen, defeated, rooms, seconds };
}
export class RunDiscoveries {
    items = new Set();
    seen = new Set();
    defeated = new Set();
    rooms = 0;
    seconds = 0;
    collect(id) { this.items.add(id); }
    observe(enemies) {
        for (const enemy of enemies) {
            const id = enemy.bossId ?? enemy.variant ?? enemy.kind;
            if (!foeIds.has(id))
                continue;
            this.seen.add(id);
            if (!enemy.alive)
                this.defeated.add(id);
        }
    }
    state() {
        return { items: [...this.items], seen: [...this.seen], defeated: [...this.defeated], rooms: this.rooms, seconds: this.seconds };
    }
    restore(value) {
        this.items.clear();
        this.seen.clear();
        this.defeated.clear();
        value?.items.forEach(id => this.items.add(id));
        value?.seen.forEach(id => this.seen.add(id));
        value?.defeated.forEach(id => this.defeated.add(id));
        this.rooms = value?.rooms ?? 0;
        this.seconds = value?.seconds ?? 0;
    }
}
function union(before, addition) {
    const combined = new Set(before);
    for (const item of addition)
        combined.add(item);
    return combined.size === before.length ? before : [...combined];
}
export function mergeCodex(previous, run, date) {
    const codex = previous ?? EMPTY_CODEX;
    const discoveries = run.discoveries;
    const items = union(codex.items, [...run.inventory.relics, ...(discoveries?.items ?? []),
        ...[run.loadout.active?.id, run.loadout.talisman?.id, run.loadout.consumable?.id].filter((id) => !!id)]);
    const seen = union(codex.seen, discoveries?.seen ?? []);
    const defeated = union(codex.defeated, discoveries?.defeated ?? []);
    const character = run.character ?? 'wayfarer';
    const complete = run.outcome === 'complete';
    const ending = campaignEndingFor(run);
    const newMarks = (discoveries?.defeated ?? [])
        .filter(id => Object.hasOwn(BOSS_CATALOG, id)).map(id => `guardian:${id}`);
    if (complete && run.boss)
        newMarks.push(`guardian:${run.boss}`);
    if (complete && run.challenge)
        newMarks.push(`challenge:${run.challenge}`);
    if (complete && run.realm)
        newMarks.push(`realm:${run.realm}`);
    if (complete && run.branch)
        newMarks.push(`route:${run.branch}`);
    if (ending) {
        newMarks.push(`ending:${ending}`);
        if (run.difficulty)
            newMarks.push(`fatebound:${ending}`);
    }
    const earlierMarks = codex.marks[character] ?? [];
    const earned = union(earlierMarks, newMarks);
    const marks = earned === earlierMarks ? codex.marks : { ...codex.marks, [character]: earned };
    let history = codex.history;
    if (run.outcome !== 'running' && !history.some(row => row.attempt === run.attempt)) {
        const seconds = run.einherjarTicks === undefined ? discoveries?.seconds ?? 0 : run.einherjarTicks / EINHERJAR_TICKS_PER_SECOND;
        const entry = { attempt: run.attempt, date, character, outcome: run.outcome, floor: run.floorNumber ?? 1,
            rooms: discoveries?.rooms ?? 0, seconds: Math.floor(seconds), wounds: run.health.mortal.hits,
            realm: run.realm, challenge: run.challenge, branch: run.branch, ending, difficulty: run.difficulty };
        history = [entry, ...history].slice(0, CODEX_HISTORY_LIMIT);
    }
    return items === codex.items && seen === codex.seen && defeated === codex.defeated && marks === codex.marks && history === codex.history ?
        codex : { items, seen, defeated, marks, history };
}
