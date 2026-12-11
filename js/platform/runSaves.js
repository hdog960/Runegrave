export const RUN_SAVE_SCHEMA = 2;
const DATABASE = 'runegrave-progress';
const RUNS = 'runs';
const PROFILES = 'profiles';
const PROFILE_KEY = 'local';
export const EMPTY_PROGRESS = { victories: {} };
export class SaveConflictError extends Error {
    constructor() { super('Another tab updated this run'); this.name = 'SaveConflictError'; }
}
export function runSlot(seed, character = 'wayfarer', challenge, realm) {
    if (challenge)
        return `challenge:${challenge}:${character}`;
    const key = seed ? `seed:${seed}` : 'main';
    if (realm)
        return `realm:${realm}:${character}:${key}`;
    return character === 'wayfarer' ? key : `hero:${character}:${key}`;
}
export function openRunDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(RUNS))
                db.createObjectStore(RUNS);
            if (!db.objectStoreNames.contains(PROFILES))
                db.createObjectStore(PROFILES);
        };
        request.onerror = () => reject(request.error ?? new Error('Storage unavailable'));
        let blocked = false;
        request.onblocked = () => { blocked = true; reject(new Error('Another tab has the save database open')); };
        request.onsuccess = () => {
            const db = request.result;
            if (blocked) {
                db.close();
                return;
            }
            db.onversionchange = () => db.close();
            resolve(db);
        };
    });
}
export function readRun(db, slot) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction([RUNS, PROFILES]);
        const run = tx.objectStore(RUNS).get(slot);
        const profile = tx.objectStore(PROFILES).get(PROFILE_KEY);
        tx.oncomplete = () => resolve({ run: run.result, progress: profile.result ?? EMPTY_PROGRESS });
        tx.onabort = () => reject(tx.error ?? new Error('Save read was interrupted'));
        tx.onerror = () => reject(tx.error ?? new Error('Save read failed'));
    });
}
export function writeRun(db, slot, expectedRevision, snapshot, recovered = false) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction([RUNS, PROFILES], 'readwrite');
        const runs = tx.objectStore(RUNS);
        const profiles = tx.objectStore(PROFILES);
        const read = runs.get(slot);
        let saved;
        let conflict = false;
        tx.oncomplete = () => saved ? resolve(saved) : reject(new Error('The run write did not commit'));
        tx.onabort = () => reject(conflict ? new SaveConflictError() : tx.error ?? new Error('Save write was interrupted'));
        tx.onerror = () => reject(tx.error ?? new Error('Save write failed'));
        read.onsuccess = () => {
            const old = read.result;
            if ((old?.revision ?? 0) !== expectedRevision) {
                conflict = true;
                tx.abort();
                return;
            }
            saved = { schema: RUN_SAVE_SCHEMA, revision: expectedRevision + 1, savedAt: Date.now(), current: snapshot, previous: recovered ? old?.previous : old?.current };
            runs.put(saved, slot);
            if (snapshot.outcome === 'complete' && snapshot.boss) {
                const existing = profiles.get(PROFILE_KEY);
                existing.onsuccess = () => {
                    const profile = existing.result ?? EMPTY_PROGRESS;
                    const realm = snapshot.realm;
                    if (realm) {
                        if (!profile.realmVictories?.[realm])
                            profiles.put({ ...profile,
                                realmVictories: { ...profile.realmVictories, [realm]: snapshot.attempt } }, PROFILE_KEY);
                        return;
                    }
                    const challenge = snapshot.challenge;
                    if (challenge) {
                        if (!profile.challengeVictories?.[challenge])
                            profiles.put({ ...profile,
                                challengeVictories: { ...profile.challengeVictories, [challenge]: snapshot.attempt } }, PROFILE_KEY);
                        return;
                    }
                    const victories = profile.victories && typeof profile.victories === 'object' ? profile.victories : {};
                    if (!Object.hasOwn(victories, snapshot.attempt)) {
                        profiles.put({ ...profile, victories: { ...victories, [snapshot.attempt]: snapshot.boss },
                            victoryCharacters: { ...profile.victoryCharacters, [snapshot.attempt]: snapshot.character ?? 'wayfarer' } }, PROFILE_KEY);
                    }
                };
            }
        };
    });
}
