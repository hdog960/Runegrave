import { availableCharacters, isCharacter } from '../content/characters.js';
import { clearedAshenVault } from '../run/campaign.js';
import { isChallenge } from '../content/challenges.js';
import { parseRunSnapshot, record } from '../run/runSnapshot.js';
import { openRunDatabase, readRun, runSlot, RUN_SAVE_SCHEMA, EMPTY_PROGRESS, SaveConflictError, writeRun } from './runSaves.js';
const MAX_EXPORT_BYTES = 1_000_000;
const unlockedFrom = (progress) => availableCharacters(progress.victories ?? {}, progress.victoryCharacters, Object.keys(progress.ashenClears ?? {}).filter(isCharacter), {
    niflheim: !!progress.realmVictories?.niflheim, hel: !!progress.endingVictories?.['hels-dominion'],
    emberWatch: !!progress.challengeVictories?.['ember-watch']
});
const challengesFrom = (progress) => Object.keys(progress.challengeVictories ?? {}).filter(isChallenge);
const saveText = (text) => {
    const element = document.querySelector('[data-save-status]');
    if (element)
        element.textContent = text;
};
export function decodeRunBackup(value) {
    return record(value) && value.schema === RUN_SAVE_SCHEMA ? parseRunSnapshot(value.run) : undefined;
}
export async function startRunSaves(seed, requested = 'wayfarer', challenge, realm) {
    const panel = document.querySelector('#run-save-panel');
    if (panel)
        panel.hidden = false;
    let unlocked = availableCharacters({});
    let challenges = [];
    let character = unlocked.includes(requested) ? requested : 'wayfarer';
    let slot = runSlot(seed);
    let db;
    let revision = 0;
    let restore;
    let needsRecovery = false;
    let preserveRecord = false;
    let progressCount = 0;
    let lastProgress = EMPTY_PROGRESS;
    try {
        db = await openRunDatabase();
        const starting = await readRun(db, slot);
        unlocked = unlockedFrom(starting.progress);
        challenges = challengesFrom(starting.progress);
        character = unlocked.includes(requested) ? requested : 'wayfarer';
        slot = runSlot(seed, character, challenge, realm);
        const { run, progress } = character === 'wayfarer' && !challenge && !realm ? starting : await readRun(db, slot);
        lastProgress = progress;
        progressCount = Object.keys(progress.victories ?? {}).length;
        if (run) {
            revision = Number.isSafeInteger(run.revision) && run.revision >= 1 ? run.revision : 0;
            if (run.schema === RUN_SAVE_SCHEMA) {
                const matching = (value) => {
                    const snapshot = parseRunSnapshot(value);
                    return snapshot && (snapshot.character ?? 'wayfarer') === character && snapshot.challenge === challenge &&
                        snapshot.realm === realm ? snapshot : undefined;
                };
                restore = matching(run.current);
                if (!restore) {
                    restore = matching(run.previous);
                    needsRecovery = Boolean(restore);
                }
            }
            preserveRecord = !restore;
        }
        saveText(preserveRecord ? 'Saved run unavailable. Existing data is preserved.' : needsRecovery ? 'Recovered the previous save.' : restore ? 'Run restored.' : 'This run saves automatically.');
    }
    catch {
        db?.close();
        db = undefined;
        saveText('Storage unavailable. You can export this run from the pause menu.');
    }
    const wins = document.querySelector('[data-save-wins]');
    if (wins)
        wins.textContent = `${progressCount} CAMPAIGN CLEARS RECORDED`;
    let controls;
    let writeTail = Promise.resolve(true);
    const pendingVictories = new Map();
    let fingerprint = restore && !needsRecovery ? JSON.stringify(restore) : '';
    let exported = '';
    const progressUpdates = db && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('runegrave-progress') : undefined;
    async function refreshProgress() {
        if (!db)
            return;
        try {
            const { progress } = await readRun(db, slot);
            lastProgress = progress;
            if (wins)
                wins.textContent = `${Object.keys(progress.victories ?? {}).length} CAMPAIGN CLEARS RECORDED`;
            const nextUnlocked = unlockedFrom(progress), nextChallenges = challengesFrom(progress);
            if (nextUnlocked.join() !== unlocked.join()) {
                unlocked = nextUnlocked;
                window.dispatchEvent(new CustomEvent('runegrave:characters-unlocked', { detail: unlocked }));
            }
            if (nextChallenges.join() !== challenges.join()) {
                challenges = nextChallenges;
                window.dispatchEvent(new CustomEvent('runegrave:challenges-completed', { detail: challenges }));
            }
            window.dispatchEvent(new Event('runegrave:progress-refreshed'));
        }
        catch { /* Use the last readable record if storage shuts down. */ }
    }
    async function commit(snapshot, explicit, priorVictories) {
        if (!db || preserveRecord)
            return false;
        const signature = JSON.stringify(snapshot);
        if (!priorVictories.length && signature === fingerprint) {
            if (explicit)
                saveText('Run saved on this device.');
            return true;
        }
        try {
            const saved = await writeRun(db, slot, revision, snapshot, needsRecovery, priorVictories);
            revision = saved.revision;
            needsRecovery = false;
            preserveRecord = false;
            fingerprint = signature;
            saveText('Run saved on this device.');
            if (priorVictories.length || snapshot.outcome === 'complete' || clearedAshenVault(snapshot) && (!unlocked.includes('brynja') || character === 'wayfarer' && !unlocked.includes('skadi'))) {
                progressUpdates?.postMessage('refresh');
                void refreshProgress();
            }
            return true;
        }
        catch (error) {
            if (error instanceof SaveConflictError) {
                db.close();
                db = undefined;
                saveText('Another tab owns the newer save. Export this run to keep its progress.');
            }
            else
                saveText('Save unavailable. Export this run to keep its progress.');
            return false;
        }
    }
    function save(explicit = false) {
        const snapshot = controls?.snapshot();
        if (!snapshot || !db || preserveRecord)
            return Promise.resolve(false);
        writeTail = writeTail.then(async () => {
            // A restart can occur before the victory's first save succeeds.
            if (snapshot.outcome === 'complete')
                pendingVictories.set(snapshot.attempt, snapshot);
            const priorVictories = [...pendingVictories.values()].filter(victory => victory !== snapshot);
            if (!await commit(snapshot, explicit, priorVictories))
                return false;
            pendingVictories.clear();
            return true;
        });
        return writeTail;
    }
    function bind(stage) {
        controls = stage;
        document.querySelector('#save-run-btn')?.addEventListener('click', () => void save(true));
        document.querySelector('#export-run-btn')?.addEventListener('click', () => {
            const run = controls?.snapshot();
            if (!run)
                return;
            const link = document.createElement('a');
            const url = URL.createObjectURL(new Blob([JSON.stringify({ schema: RUN_SAVE_SCHEMA, run }, null, 2)], { type: 'application/json' }));
            link.href = url;
            link.download = 'runegrave-save.json';
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
            exported = JSON.stringify(run);
            saveText('Run exported.');
        });
        document.querySelector('#import-run-file')?.addEventListener('change', async (event) => {
            const picker = event.currentTarget;
            const file = picker.files?.[0];
            picker.value = '';
            if (!file)
                return;
            try {
                if (file.size > MAX_EXPORT_BYTES)
                    throw new Error('File is too large');
                const snapshot = decodeRunBackup(JSON.parse(await file.text()));
                if (!snapshot || seed && snapshot.seed !== seed || (snapshot.character ?? 'wayfarer') !== character ||
                    snapshot.challenge !== challenge || snapshot.realm !== realm)
                    throw new Error('Invalid run or a different replay seed');
                await save();
                if (!controls?.restore(snapshot))
                    throw new Error('The snapshot does not match play state');
                const result = await save(true);
                saveText(result ? 'Run imported. Your previous save is backed up.' : 'Run imported for this session. Export it to keep progress.');
            }
            catch {
                saveText('This file could not be imported. Current play was preserved.');
            }
        });
        window.setInterval(() => void save(), 1_100);
        progressUpdates?.addEventListener('message', () => void refreshProgress());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden)
                void save();
            else
                void refreshProgress();
        });
        window.addEventListener('pageshow', event => { if (event.persisted)
            void refreshProgress(); });
        window.addEventListener('pagehide', () => void save());
        window.addEventListener('runegrave:checkpoint', () => void save());
        void refreshProgress();
        void save();
    }
    async function codexProgress() {
        await save();
        await refreshProgress();
        return lastProgress;
    }
    return { restore, bind, character, unlocked, codexProgress, routeProgress: () => lastProgress, hasCampaignVictory: () => unlocked.includes('brynja'),
        hasEndingVictory: (id) => !!lastProgress.endingVictories?.[id], completedChallenges: () => challenges,
        saveBeforeSwitch: () => save(),
        restoreFailure: () => { preserveRecord = true; saveText('Saved run could not be restored. Existing data is preserved.'); },
        beforeUpdate: async () => {
            if (await save() || exported && JSON.stringify(controls?.snapshot()) === exported)
                return true;
            saveText('Export this run before applying the update.');
            return false;
        } };
}
