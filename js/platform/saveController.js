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
    document.querySelectorAll('[data-save-status]').forEach(element => { element.textContent = text; });
};
export function decodeRunBackup(value) {
    if (!record(value) || value.schema !== RUN_SAVE_SCHEMA ||
        value.victories !== undefined && !Array.isArray(value.victories))
        return;
    const run = parseRunSnapshot(value.run);
    if (!run)
        return;
    const victories = [];
    const attempts = new Set(run.outcome === 'complete' ? [run.attempt] : []);
    for (const stored of value.victories ?? []) {
        const victory = parseRunSnapshot(stored);
        if (!victory || victory.outcome !== 'complete' || attempts.has(victory.attempt) ||
            (victory.character ?? 'wayfarer') !== (run.character ?? 'wayfarer') ||
            victory.challenge !== run.challenge || victory.realm !== run.realm)
            return;
        attempts.add(victory.attempt);
        victories.push(victory);
    }
    return { run, victories };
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
    let canRepairRecord = false;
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
                canRepairRecord = revision > 0 && revision < Number.MAX_SAFE_INTEGER;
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
        const unavailable = canRepairRecord ? 'Saved run unavailable. Import a matching backup to repair it.' :
            'Saved run unavailable. Existing data is preserved.';
        saveText(preserveRecord ? unavailable : needsRecovery ? 'Recovered the previous save.' : restore ? 'Run restored.' : 'This run saves automatically.');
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
    let exported;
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
        if (!snapshot)
            return Promise.resolve(false);
        // Capture the victory synchronously so an export can include it during a failed write.
        if (snapshot.outcome === 'complete' && !pendingVictories.has(snapshot.attempt) && JSON.stringify(snapshot) !== fingerprint) {
            pendingVictories.set(snapshot.attempt, snapshot);
        }
        if (!db || preserveRecord)
            return Promise.resolve(false);
        const queued = [...pendingVictories.values()];
        writeTail = writeTail.then(async () => {
            // Earlier writes can already have saved some of the victories captured with this checkpoint.
            const unsaved = queued.filter(victory => pendingVictories.get(victory.attempt) === victory);
            const priorVictories = unsaved.filter(victory => snapshot.outcome !== 'complete' || victory.attempt !== snapshot.attempt);
            if (!await commit(snapshot, explicit, priorVictories))
                return false;
            for (const victory of unsaved)
                pendingVictories.delete(victory.attempt);
            return true;
        });
        return writeTail;
    }
    function backupContents() {
        const run = controls?.snapshot();
        if (!run)
            return;
        const victories = [...pendingVictories.values()].filter(victory => run.outcome !== 'complete' || victory.attempt !== run.attempt);
        return { run, victories };
    }
    function exportBackup() {
        const backup = backupContents();
        if (!backup)
            return;
        const { run, victories } = backup;
        const data = { schema: RUN_SAVE_SCHEMA, run, ...(victories.length ? { victories } : {}) };
        const file = new Blob([JSON.stringify(data)], { type: 'application/json' });
        if (file.size > MAX_EXPORT_BYTES) {
            saveText('The run backup is too large to import.');
            return;
        }
        const link = document.createElement('a');
        const url = URL.createObjectURL(file);
        link.href = url;
        link.download = 'runegrave-save.json';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
        exported = backup;
        saveText(victories.length ? 'Run and queued victories exported.' : 'Run exported.');
    }
    function bind(stage) {
        controls = stage;
        document.querySelector('#save-run-btn')?.addEventListener('click', () => void save(true));
        document.querySelector('#export-run-btn')?.addEventListener('click', exportBackup);
        document.querySelector('#import-run-file')?.addEventListener('change', async (event) => {
            const picker = event.currentTarget;
            const file = picker.files?.[0];
            picker.value = '';
            if (!file)
                return;
            try {
                if (file.size > MAX_EXPORT_BYTES)
                    throw new Error('File is too large');
                const backup = decodeRunBackup(JSON.parse(await file.text()));
                if (!backup)
                    throw new Error('Invalid run backup');
                const { run, victories } = backup;
                if (seed && (run.seed !== seed || victories.some(victory => victory.seed !== seed)) ||
                    (run.character ?? 'wayfarer') !== character || run.challenge !== challenge || run.realm !== realm) {
                    throw new Error('Backup does not match this run slot');
                }
                await save();
                if (!controls?.restore(run))
                    throw new Error('The snapshot does not match play state');
                for (const victory of victories) {
                    if (!pendingVictories.has(victory.attempt))
                        pendingVictories.set(victory.attempt, victory);
                }
                // A validated import can replace a damaged checkpoint in the current format.
                // Let normal saves retry if the first repair write is interrupted.
                const repairing = preserveRecord && canRepairRecord;
                if (repairing)
                    preserveRecord = false;
                const result = await save(true);
                const imported = repairing ? 'Run imported. The saved checkpoint was repaired.' : 'Run imported. Your previous save is backed up.';
                saveText(result ? imported : 'Run imported for this session. Export it to keep progress.');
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
    return { restore, bind, exportBackup, character, unlocked, codexProgress, routeProgress: () => lastProgress, hasCampaignVictory: () => unlocked.includes('brynja'),
        hasEndingVictory: (id) => !!lastProgress.endingVictories?.[id], completedChallenges: () => challenges,
        saveBeforeSwitch: () => save(),
        restoreFailure: () => { preserveRecord = true; saveText('Saved run could not be restored. Existing data is preserved.'); },
        beforeUpdate: async () => {
            if (await save())
                return true;
            const current = backupContents();
            if (exported && current && JSON.stringify(current.run) === JSON.stringify(exported.run)) {
                const backedUpVictories = new Set(exported.victories.map(victory => JSON.stringify(victory)));
                if (current.victories.every(victory => backedUpVictories.has(JSON.stringify(victory))))
                    return true;
            }
            saveText('Export this run before applying the update.');
            return false;
        } };
}
