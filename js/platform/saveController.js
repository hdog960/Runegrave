import { availableCharacters, CHARACTER_CATALOG, isCharacter } from '../content/characters.js';
import { clearedAshenVault } from '../run/campaign.js';
import { challengeDefinition, isChallenge } from '../content/challenges.js';
import { PLAYABLE_SIDE_REALMS } from '../content/realmCatalog.js';
import { parseRunSnapshot, record } from '../run/runSnapshot.js';
import { openRunDatabase, readRun, runSlot, RUN_SAVE_SCHEMA, EMPTY_PROGRESS, SaveConflictError, writeRun } from './runSaves.js';
import { WYRD_LIMIT } from '../run/wyrdWell.js';
const RESULTS_BACKUP_SCHEMA = 3;
const MAX_EXPORT_BYTES = 1_000_000;
const unlockedFrom = (progress) => availableCharacters(progress.victories ?? {}, progress.victoryCharacters, Object.keys(progress.ashenClears ?? {}).filter(isCharacter), {
    niflheim: !!progress.realmVictories?.niflheim, hel: !!progress.endingVictories?.['hels-dominion'],
    emberWatch: !!progress.challengeVictories?.['ember-watch'], gjoll: !!progress.endingVictories?.['debt-of-gjoll'],
    forge: !!progress.realmVictories?.svartalfheim, einherjar: !!progress.challengeVictories?.['einherjar-gauntlet'],
    twilight: !!progress.realmVictories?.alfheim, fire: !!progress.realmVictories?.muspelheim, growth: !!progress.realmVictories?.vanaheim,
    mountain: !!progress.realmVictories?.jotunheim, throne: !!progress.endingVictories?.['throne-of-asgard'],
    coil: !!progress.endingVictories?.['serpents-coil'], peal: !!progress.challengeVictories?.['iron-draft'],
    fracturedVargr: progress.codex?.marks?.wayfarer?.includes('ending:hels-dominion'),
    fracturedEira: progress.codex?.marks?.eira?.includes('ending:hels-dominion'),
    fracturedSkadi: progress.codex?.marks?.skadi?.includes('ending:hels-dominion'),
    fracturedBrynja: progress.codex?.marks?.brynja?.includes('ending:hels-dominion'),
    fracturedHrafn: progress.codex?.marks?.hrafn?.includes('ending:hels-dominion'),
    fracturedSigrun: progress.codex?.marks?.sigrun?.includes('ending:hels-dominion'),
    fracturedUlf: progress.codex?.marks?.ulf?.includes('ending:hels-dominion'),
    fracturedNott: progress.codex?.marks?.nott?.includes('ending:hels-dominion'),
    fracturedBrokkr: progress.codex?.marks?.brokkr?.includes('ending:hels-dominion'),
    fracturedMimir: progress.codex?.marks?.mimir?.includes('ending:hels-dominion'),
    fracturedLokk: progress.codex?.marks?.lokk?.includes('ending:hels-dominion'),
    fracturedAsta: progress.codex?.marks?.asta?.includes('ending:hels-dominion'),
    fracturedFen: progress.codex?.marks?.fen?.includes('ending:hels-dominion'),
    fracturedIvar: progress.codex?.marks?.ivar?.includes('ending:hels-dominion'),
    fracturedDagr: progress.codex?.marks?.dagr?.includes('ending:hels-dominion'),
    fracturedRuna: progress.codex?.marks?.runa?.includes('ending:hels-dominion'),
    fracturedHroth: progress.codex?.marks?.hroth?.includes('ending:hels-dominion')
});
const challengesFrom = (progress) => Object.keys(progress.challengeVictories ?? {}).filter(isChallenge);
const saveText = (text) => {
    document.querySelectorAll('[data-save-status]').forEach(element => { element.textContent = text; });
};
const sameDescent = (first, second) => (first.character ?? 'wayfarer') === (second.character ?? 'wayfarer') &&
    first.challenge === second.challenge && first.realm === second.realm && first.difficulty === second.difficulty;
export function decodeRunBackup(value) {
    if (!record(value) || value.schema !== RUN_SAVE_SCHEMA && value.schema !== RESULTS_BACKUP_SCHEMA)
        return;
    const legacy = value.schema === RUN_SAVE_SCHEMA;
    const storedResults = legacy ? (value.victories === undefined ? [] : value.victories) : value.results;
    if (!Array.isArray(storedResults))
        return;
    const run = parseRunSnapshot(value.run);
    if (!run)
        return;
    const recovery = value.recovery === undefined ? undefined : parseRunSnapshot(value.recovery);
    if (value.recovery !== undefined && (!recovery || !sameDescent(run, recovery)))
        return;
    const results = [];
    const attempts = new Set(run.outcome === 'running' ? [] : [run.attempt]);
    for (const stored of storedResults) {
        const result = parseRunSnapshot(stored);
        if (!result || result.outcome === 'running' || legacy && result.outcome !== 'complete' || attempts.has(result.attempt) ||
            !sameDescent(run, result))
            return;
        attempts.add(result.attempt);
        results.push(result);
    }
    return recovery ? { run, results, recovery } : { run, results };
}
export async function startRunSaves(seed, requested = 'wayfarer', challenge, realm, requestedDifficulty) {
    const panel = document.querySelector('#run-save-panel');
    if (panel)
        panel.hidden = false;
    let unlocked = availableCharacters({});
    let challenges = [];
    let character = unlocked.includes(requested) ? requested : 'wayfarer';
    let difficulty;
    const matchesDescent = (snapshot) => (snapshot.character ?? 'wayfarer') === character &&
        snapshot.challenge === challenge && snapshot.realm === realm && snapshot.difficulty === difficulty;
    const matchesSlot = (snapshot) => matchesDescent(snapshot) && (!seed || snapshot.seed === seed);
    const profileSlot = runSlot(seed);
    let slot = runSlot(seed, character, challenge, realm);
    let db;
    let storageRetry;
    let revision = 0;
    let restore;
    let needsRecovery = false;
    let preserveRecord = false;
    let canRepairRecord = false;
    let progressCount = 0;
    let lastProgress = EMPTY_PROGRESS;
    try {
        db = await openRunDatabase();
        const starting = await readRun(db, profileSlot);
        unlocked = unlockedFrom(starting.progress);
        challenges = challengesFrom(starting.progress);
        character = unlocked.includes(requested) ? requested : 'wayfarer';
        difficulty = !challenge && !realm && starting.progress.endingVictories?.['crown-of-yggdrasil'] ? requestedDifficulty : undefined;
        slot = runSlot(seed, character, challenge, realm, difficulty);
        const { run, progress } = character === 'wayfarer' && !challenge && !realm && !difficulty ? starting : await readRun(db, slot);
        lastProgress = progress;
        progressCount = Object.keys(progress.victories ?? {}).length;
        if (run) {
            revision = Number.isSafeInteger(run.revision) && run.revision >= 1 ? run.revision : 0;
            if (run.schema === RUN_SAVE_SCHEMA) {
                canRepairRecord = revision > 0 && revision < Number.MAX_SAFE_INTEGER;
                const matching = (value) => {
                    const snapshot = parseRunSnapshot(value);
                    return snapshot && matchesSlot(snapshot) ? snapshot : undefined;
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
        storageRetry = 'launch';
        saveText('Storage unavailable. Try Save Now or export a backup.');
    }
    const wins = document.querySelector('[data-save-wins]');
    if (wins)
        wins.textContent = `${progressCount} CAMPAIGN CLEARS RECORDED`;
    let controls;
    let writeTail = Promise.resolve(true);
    const pendingResults = new Map();
    let preImportCheckpoint;
    let fingerprint = restore && !needsRecovery ? JSON.stringify(restore) : '';
    let portableBackup;
    let progressUpdates;
    let reconnecting;
    function watchProgress() {
        if (!db || progressUpdates || typeof BroadcastChannel === 'undefined')
            return;
        progressUpdates = new BroadcastChannel('runegrave-progress');
        progressUpdates.addEventListener('message', () => void refreshProgress());
    }
    async function retryStorage(reason) {
        let connection;
        try {
            connection = await openRunDatabase();
            const { run } = await readRun(connection, slot);
            storageRetry = undefined;
            if (reason === 'launch' && run) {
                connection.close();
                requestBackup('A saved run is available on this device. Export this session before reloading to open that save.');
                return false;
            }
            if (reason === 'connection' && ((run?.revision ?? 0) !== revision || run && run.schema !== RUN_SAVE_SCHEMA)) {
                connection.close();
                requestBackup('The saved checkpoint changed while storage was unavailable. Export this run before reloading.');
                return false;
            }
            db = connection;
        }
        catch {
            connection?.close();
            saveText('Storage is still unavailable. Try Save Now again or export a backup.');
            return false;
        }
        watchProgress();
        await refreshProgress();
        return true;
    }
    function connectForSave(reason) {
        reconnecting ??= retryStorage(reason).finally(() => { reconnecting = undefined; });
        return reconnecting;
    }
    function storageDisconnected(error, connection) {
        if (!(error instanceof DOMException) || error.name !== 'InvalidStateError')
            return false;
        if (db === connection) {
            connection.close();
            db = undefined;
            storageRetry = 'connection';
            saveText('Storage disconnected. Try Save Now or export a backup.');
        }
        return true;
    }
    async function refreshProgress(checkRevision = false) {
        const connection = db;
        if (!connection)
            return;
        try {
            const { run, progress } = await readRun(connection, slot);
            if (checkRevision && db === connection && run && run.revision > revision)
                protectNewerSave();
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
        catch (error) {
            storageDisconnected(error, connection);
        }
    }
    function refreshOnReturn() {
        // Check behind pending writes so this tab never mistakes its own save for another tab's.
        writeTail = writeTail.then(async (saved) => {
            await refreshProgress(true);
            return saved;
        });
    }
    function protectNewerSave() {
        db?.close();
        db = undefined;
        storageRetry = undefined;
        requestBackup('Another tab has a newer save. Export this run to keep its progress, or reload to open the newer save.');
    }
    async function commit(snapshot, explicit, priorResults, previousCheckpoint) {
        const connection = db;
        if (!connection || preserveRecord)
            return false;
        const signature = JSON.stringify(snapshot);
        if (!previousCheckpoint && !priorResults.length && signature === fingerprint) {
            if (explicit)
                saveText('Run saved on this device.');
            return true;
        }
        try {
            const saved = await writeRun(connection, slot, revision, snapshot, needsRecovery, priorResults, previousCheckpoint);
            revision = saved.revision;
            needsRecovery = false;
            preserveRecord = false;
            fingerprint = signature;
            saveText('Run saved on this device.');
            if (priorResults.length || snapshot.outcome !== 'running' || snapshot.wyrdWellPaid &&
                (lastProgress.wyrdWell?.total ?? 0) < WYRD_LIMIT && !lastProgress.wyrdWell?.attempts.includes(snapshot.attempt) || clearedAshenVault(snapshot) && (!unlocked.includes('brynja') || character === 'wayfarer' && !unlocked.includes('skadi'))) {
                progressUpdates?.postMessage('refresh');
                void refreshProgress();
            }
            return true;
        }
        catch (error) {
            if (error instanceof SaveConflictError)
                protectNewerSave();
            else if (!storageDisconnected(error, connection))
                saveText('Save unavailable. Export this run to keep its progress.');
            return false;
        }
    }
    function save(explicit = false) {
        const snapshot = controls?.snapshot();
        if (!snapshot)
            return Promise.resolve(false);
        // A new descent can start before a result commits. Keep the result for retry and export.
        if (snapshot.outcome !== 'running' && !pendingResults.has(snapshot.attempt) && JSON.stringify(snapshot) !== fingerprint) {
            pendingResults.set(snapshot.attempt, snapshot);
        }
        if (!db || preserveRecord)
            return Promise.resolve(false);
        const queued = [...pendingResults.values()];
        const importCheckpoint = preImportCheckpoint;
        writeTail = writeTail.then(async () => {
            // Earlier writes can already have saved some results captured with this checkpoint.
            const unsaved = queued.filter(result => pendingResults.get(result.attempt) === result);
            const priorResults = unsaved.filter(result => snapshot.outcome === 'running' || result.attempt !== snapshot.attempt);
            // Earlier writes must not consume the import's recovery checkpoint.
            const previousCheckpoint = importCheckpoint === preImportCheckpoint ? importCheckpoint : undefined;
            if (!await commit(snapshot, explicit, priorResults, previousCheckpoint))
                return false;
            if (previousCheckpoint && preImportCheckpoint === previousCheckpoint)
                preImportCheckpoint = undefined;
            for (const result of unsaved)
                pendingResults.delete(result.attempt);
            return true;
        });
        return writeTail;
    }
    async function saveWithRetry(explicit = false) {
        const retry = storageRetry;
        if (retry && !await connectForSave(retry))
            return false;
        const saved = await save(explicit);
        if (!saved && !retry && storageRetry === 'connection' && await connectForSave('connection'))
            return save(explicit);
        return saved;
    }
    function backupContents() {
        const run = controls?.snapshot();
        if (!run)
            return;
        const results = [...pendingResults.values()].filter(result => run.outcome === 'running' || result.attempt !== run.attempt);
        return { run, results, recovery: preImportCheckpoint };
    }
    function backupCoversResults(results) {
        if (!portableBackup)
            return false;
        const backedUp = new Set([portableBackup.run, ...portableBackup.results].map(result => JSON.stringify(result)));
        return results.every(result => backedUp.has(JSON.stringify(result)));
    }
    function backupCoversCurrent() {
        const current = backupContents();
        return !!(portableBackup && current && JSON.stringify(current.run) === JSON.stringify(portableBackup.run)
            && backupCoversResults(current.results) && backupCoversRecovery());
    }
    function backupCoversRecovery() {
        if (!preImportCheckpoint)
            return true;
        const recovery = JSON.stringify(preImportCheckpoint);
        return recovery === fingerprint || JSON.stringify(portableBackup?.recovery) === recovery;
    }
    function exportBackup() {
        const backup = backupContents();
        if (!backup)
            return;
        const { run, results, recovery } = backup;
        // Older builds can still import checkpoints and victory-only backups in their original format.
        const data = results.some(result => result.outcome === 'dead') ? { schema: RESULTS_BACKUP_SCHEMA, run, results, recovery } :
            { schema: RUN_SAVE_SCHEMA, run, recovery, ...(results.length ? { victories: results } : {}) };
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
        portableBackup = backup;
        if ((realm || challenge) && run.outcome !== 'running' && pendingResults.has(run.attempt)) {
            saveText('Result exported. Import this backup in this side descent to record it.');
            return;
        }
        if (recovery)
            saveText('Run and pre-import checkpoint exported.');
        else
            saveText(results.length ? 'Run and queued results exported.' : 'Run exported.');
    }
    function bind(stage) {
        controls = stage;
        const saveButton = document.querySelector('#save-run-btn');
        saveButton?.addEventListener('click', async () => {
            saveButton.disabled = true;
            try {
                await saveWithRetry(true);
            }
            finally {
                saveButton.disabled = false;
            }
        });
        document.querySelector('#export-run-btn')?.addEventListener('click', exportBackup);
        const recoveryPicker = document.querySelector('#import-recovery');
        document.querySelector('#import-run-file')?.addEventListener('change', async (event) => {
            const picker = event.currentTarget;
            const file = picker.files?.[0];
            picker.value = '';
            if (!file)
                return;
            const restoreRecovery = recoveryPicker?.checked === true;
            if (recoveryPicker)
                recoveryPicker.checked = false;
            try {
                if (file.size > MAX_EXPORT_BYTES)
                    throw new Error('File is too large');
                const backup = decodeRunBackup(JSON.parse(await file.text()));
                if (!backup)
                    throw new Error('Invalid run backup');
                const run = restoreRecovery ? backup.recovery : backup.run;
                if (!run) {
                    saveText('This backup has no recovery checkpoint.');
                    return;
                }
                const results = restoreRecovery ? [] : backup.results;
                if (!matchesDescent(run)) {
                    const hero = CHARACTER_CATALOG[run.character ?? 'wayfarer'].short;
                    const realmName = run.realm ? PLAYABLE_SIDE_REALMS[run.realm].name : 'Midgard';
                    const descent = run.challenge ? challengeDefinition(run.challenge).name : realmName;
                    saveText(`Open ${descent} with ${hero} to import this backup.`);
                    return;
                }
                if (seed && results.some(result => result.seed !== run.seed)) {
                    saveText('Open the regular descent to import this backup. It contains runs from more than one seed.');
                    return;
                }
                if (!matchesSlot(run)) {
                    saveText(`Open the replay with seed “${run.seed}” to import this backup.`);
                    return;
                }
                await saveWithRetry();
                const previous = preserveRecord ? undefined : preImportCheckpoint ?? controls?.snapshot();
                if (!controls?.restore(run))
                    throw new Error('The snapshot does not match play state');
                preImportCheckpoint = previous;
                portableBackup = restoreRecovery ? { run, results } : backup;
                for (const result of results) {
                    if (!pendingResults.has(result.attempt))
                        pendingResults.set(result.attempt, result);
                }
                // A validated import can replace a damaged checkpoint in the current format.
                // Let normal saves retry if the first repair write is interrupted.
                const repairing = preserveRecord && canRepairRecord;
                if (repairing)
                    preserveRecord = false;
                const result = await saveWithRetry(true);
                const imported = repairing ? 'Run imported. The saved checkpoint was repaired.' : 'Run imported. Your previous save is backed up.';
                saveText(result ? imported : 'Run imported for this session. Export it to keep progress.');
            }
            catch {
                saveText('This file could not be imported. Current play was preserved.');
            }
        });
        window.setInterval(() => void save(), 1_100);
        watchProgress();
        document.addEventListener('visibilitychange', () => {
            if (document.hidden)
                void save();
            else
                refreshOnReturn();
        });
        window.addEventListener('pageshow', event => { if (event.persisted)
            refreshOnReturn(); });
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
    function requestBackup(message) {
        saveText(message);
        if (panel?.getClientRects().length) {
            panel.open = true;
            panel.scrollIntoView({ block: 'nearest' });
            panel.querySelector('#export-run-btn')?.focus();
        }
    }
    async function beforeSwitch(requireCheckpoint = false) {
        if (await save())
            return true;
        if (requireCheckpoint) {
            if (backupCoversCurrent())
                return true;
            saveText('Export a backup before returning to the campaign.');
            return false;
        }
        if (backupCoversRecovery() && (!pendingResults.size || backupCoversResults([...pendingResults.values()])))
            return true;
        requestBackup('Export a backup before leaving this descent.');
        return false;
    }
    return { restore, bind, exportBackup, character, difficulty, unlocked, codexProgress, routeProgress: () => lastProgress, hasCampaignVictory: () => unlocked.includes('brynja'),
        einherjarBest: () => lastProgress.einherjarBest?.[character],
        wyrdDonated: () => lastProgress.wyrdWell?.total ?? 0,
        hasHeroChallenge: (hero, id) => lastProgress.codex?.marks?.[hero]?.includes(`challenge:${id}`) ?? false,
        hasHeroEnding: (hero, id) => lastProgress.codex?.marks?.[hero]?.includes(`ending:${id}`) ?? false,
        hasEndingVictory: (id) => !!lastProgress.endingVictories?.[id], completedChallenges: () => challenges,
        beforeSwitch,
        restoreFailure: () => { preserveRecord = true; saveText('Saved run could not be restored. Existing data is preserved.'); },
        beforeUpdate: async () => {
            if (await saveWithRetry())
                return true;
            if (backupCoversCurrent())
                return true;
            requestBackup('Export this run before applying the update.');
            return false;
        } };
}
