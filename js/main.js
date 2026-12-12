import { installSagaCodex } from './platform/sagaCodex.js';
import { APP_VERSION } from './core/version.js';
import { mountLocalCoop } from './scene/localCoopStage.js';
import { mountStage } from './scene/stage.js';
import { TwinStickControls } from './input/twinStick.js';
import { installStandardGamepad } from './input/standardGamepad.js';
import { preparePwa } from './platform/pwa.js';
import { startRunSaves } from './platform/saveController.js';
import { installFirstRunGuide } from './platform/firstRunGuide.js';
import { installRelicDiscovery } from './platform/relicDiscovery.js';
import { FLOOR_GENERATION, readFloorSeed } from './run/floorGraph.js';
import { CAMPAIGN_BRANCHES, CAMPAIGN_CHAPTERS, campaignPath, campaignRouteGates } from './run/routeGraph.js';
import { FATEBOUND } from './run/fatebound.js';
import { THREAD_OBJECTS } from './run/firstThread.js';
import { CAMPAIGN_ENDINGS } from './run/campaign.js';
import { CHARACTER_CATALOG, isCharacter } from './content/characters.js';
import { HOARD_TRIAL, FORSAKEN_HOARD, CHALLENGE_IDS, challengeDefinition, isChallenge } from './content/challenges.js';
import { EINHERJAR_CHALLENGE, EINHERJAR_PREREQUISITE, einherjarTime, validEinherjarTicks } from './run/einherjar.js';
import { isPlayableRealm, PLANNED_REALMS, PLAYABLE_SIDE_REALMS } from './content/realmCatalog.js';
const parameters = new URLSearchParams(window.location.search);
const firstSoul = parameters.get('mode') === 'first-soul';
const localCoop = parameters.get('mode') === 'local-coop';
const chosenChallenge = parameters.get('challenge');
const challengeId = !firstSoul && isChallenge(chosenChallenge) ? chosenChallenge : undefined;
const challenge = challengeId ? challengeDefinition(challengeId) : undefined;
const requestedUnlock = parameters.get('unlock');
const unlockHint = isChallenge(requestedUnlock) &&
    (challengeDefinition(requestedUnlock).requires === challengeId ||
        requestedUnlock === EINHERJAR_CHALLENGE && challengeId === EINHERJAR_PREREQUISITE)
    ? ` Clear it to open ${challengeDefinition(requestedUnlock).name}.` : '';
const chosenRealm = parameters.get('realm');
const realmId = !firstSoul && !challengeId && isPlayableRealm(chosenRealm) ? chosenRealm : undefined;
const realm = realmId ? PLAYABLE_SIDE_REALMS[realmId] : undefined;
const explicitSeed = challenge?.seed ?? readFloorSeed(parameters);
const sideRun = Boolean(challengeId || realmId);
const difficulty = !firstSoul && !sideRun && !localCoop && parameters.get('difficulty') === FATEBOUND ? FATEBOUND : undefined;
const returnDifficulty = (sideRun || firstSoul || localCoop) && parameters.get('return-difficulty') === FATEBOUND ? FATEBOUND : difficulty;
const returnSeed = firstSoul || sideRun || localCoop ? readFloorSeed(parameters, 'return-seed') : explicitSeed;
const originHero = parameters.get('return-character');
const selected = parameters.get('character');
const requested = challenge?.hero ?? (isCharacter(selected) ? selected : 'wayfarer');
const newSeed = () => explicitSeed ?? crypto.getRandomValues(new Uint32Array(2)).join('-');
function campaignHref(seed, character, mode) {
    const params = new URLSearchParams();
    if (seed)
        params.set('seed', seed);
    if (mode)
        params.set('difficulty', mode);
    if (character !== 'wayfarer')
        params.set('character', character);
    return params.size ? `?${params}` : './';
}
const version = document.querySelector('[data-release]');
if (version)
    version.textContent = `${APP_VERSION} · ${firstSoul ? 'FIRST SOUL' : challenge ? 'CHALLENGE' : realm ? realm.name.toUpperCase() : difficulty ? 'FATEBOUND' : 'SEEDED FLOOR'}`;
if (!firstSoul)
    document.documentElement.dataset.descent = 'seeded';
const modeLink = document.querySelector('#run-mode-link');
if (modeLink) {
    if (firstSoul)
        modeLink.href = campaignHref(returnSeed, isCharacter(originHero) ? originHero : 'wayfarer', returnDifficulty);
    else
        modeLink.href = sideRun ? './' : '?mode=first-soul';
    modeLink.textContent = firstSoul || sideRun ? 'PLAY MIDGARD' : 'PLAY FIRST SOUL';
}
const modeText = {
    '#guide-advance': 'Clear each fight, pick up rewards, then take DEEPER or BOSS. Side doors lead to treasure and other discoveries.',
    '#pause-route': 'Follow DEEPER or BOSS toward this floor’s guardian. Explore side doors for shops, treasure, and other discoveries.',
    '#keyboard-guide': 'WASD / ARROWS MOVE · IJKL AIM AND FIRE · B BOMB · E EQUIP/USE · Q RELIC · F ITEM · ESC PAUSE',
    '#gamepad-pause-guide': 'GAMEPAD · D-PAD UP/DOWN BROWSE · LEFT/RIGHT ADJUST · BOTTOM SELECT / USE · LEFT FACE BOMB · TOP RELIC · RIGHT FACE BACK / ITEM · MENU PAUSE / RESUME',
    '#clear-heading': 'ROOTVAULT DESCENT CLEARED',
    '#clear-summary': 'The guardian has fallen and you reached the exit.',
    '#run-mode-label': difficulty ? 'FATEBOUND' : 'SEEDED FLOOR'
};
if (!firstSoul)
    for (const [selector, content] of Object.entries(modeText)) {
        const element = document.querySelector(selector);
        if (element)
            element.textContent = challenge && selector === '#guide-intro' ? `${challenge.name} · ${challenge.risk}${unlockHint}` :
                challenge && selector === '#clear-heading' ? 'CHALLENGE CLEARED' :
                    challengeId === EINHERJAR_CHALLENGE && selector === '#run-mode-label' ? 'EINHERJAR' :
                        realm && selector === '#guide-intro' ? realm.description :
                            realm && selector === '#clear-heading' ? `${realm.name.toUpperCase()} CLEARED` : content;
    }
const canvas = document.querySelector('#gameplay-canvas');
if (!canvas)
    throw new Error('Missing center-only game canvas');
let stage;
const controls = new TwinStickControls(paused => stage?.setPaused(paused));
function routeRequirementText({ kind, id }) {
    if (kind === 'realm')
        return `clear ${PLAYABLE_SIDE_REALMS[id].name}`;
    if (kind === 'challenge')
        return `clear ${challengeDefinition(id).name}`;
    if (kind === 'route')
        return `complete ${CAMPAIGN_BRANCHES[id].name}`;
    if (kind === 'thread')
        return `find the ${THREAD_OBJECTS[id].name}`;
    return `reach ${CAMPAIGN_ENDINGS[id].name}`;
}
function begin(session) {
    if (difficulty && !session?.difficulty) {
        window.location.replace(campaignHref(explicitSeed, session?.character ?? 'wayfarer'));
        return;
    }
    if (!firstSoul && challengeId === FORSAKEN_HOARD && !session?.restore && session &&
        !session.hasHeroChallenge(session.character, HOARD_TRIAL)) {
        parameters.set('challenge', HOARD_TRIAL);
        window.location.replace(`?${parameters}`);
        return;
    }
    const required = challenge?.requires;
    if (challengeId && isChallenge(required) && !session?.restore && !session?.completedChallenges().includes(required)) {
        const entry = new URLSearchParams(parameters);
        entry.set('challenge', required);
        entry.set('unlock', challengeId);
        window.location.replace(`?${entry}`);
        return;
    }
    if (challenge?.hero && session?.character !== challenge.hero) {
        window.location.replace(campaignHref(returnSeed, isCharacter(originHero) ? originHero : 'wayfarer', returnDifficulty));
        return;
    }
    if (challengeId === EINHERJAR_CHALLENGE && !session?.restore && !session?.completedChallenges().includes(EINHERJAR_PREREQUISITE)) {
        const entry = new URLSearchParams(parameters);
        entry.set('challenge', EINHERJAR_PREREQUISITE);
        entry.set('unlock', EINHERJAR_CHALLENGE);
        window.location.replace(`?${entry}`);
        return;
    }
    stage = mountStage(canvas, () => controls.snapshot, () => controls.setDead(true), firstSoul ? undefined : {
        initial: session?.restore?.seed ?? newSeed(), next: newSeed, character: session?.character, saved: session?.restore, difficulty: session?.difficulty,
        onRestoreFailure: session?.restoreFailure, hasCampaignVictory: session?.hasCampaignVictory, challenge: challengeId, realm: realmId,
        completedChallenges: session?.completedChallenges, wyrdDonated: session?.wyrdDonated, hasEndingVictory: session?.hasEndingVictory, hasHeroEnding: session?.hasHeroEnding, routeProgress: session?.routeProgress
    }, () => controls.pauseForInterruption());
    if (!firstSoul) {
        const hero = CHARACTER_CATALOG[session?.character ?? requested];
        const mission = challenge ? `${challenge.name}. ${challenge.risk}${unlockHint}` : realm ? realm.description :
            `You’re ${hero.short}, beneath the World Tree. Defeat the Rootvault guardian to reach the Ashen Vault.`;
        const intro = document.querySelector('#guide-intro');
        if (intro)
            intro.textContent = mission;
    }
    const restored = session?.restore;
    installFirstRunGuide(controls, !restored || restored.room === '0,0' && restored.outcome === 'running');
    installRelicDiscovery(controls);
    const running = stage;
    installStandardGamepad(controls, action => {
        if (firstSoul)
            return;
        switch (action) {
            case 'use':
                running.useNearbySupply();
                break;
            case 'item':
                running.consumeHeld();
                break;
            case 'bomb':
                running.plantBomb();
                break;
            case 'relic':
                running.activateRelic();
                break;
        }
    });
    if (session) {
        installSagaCodex(session.codexProgress);
        const clearRoutes = document.querySelector('#clear-route-unlocks');
        if (clearRoutes) {
            const updateClearRoutes = () => {
                const attempt = running.isComplete() ? running.saveRun()?.attempt : undefined;
                const message = attempt ? campaignRouteGates(FLOOR_GENERATION, session.routeProgress(), attempt).map(({ from, to, parent }) => {
                    const destination = CAMPAIGN_CHAPTERS[to];
                    const route = parent ? ` on the ${CAMPAIGN_BRANCHES[parent].name} route` : '';
                    return `${destination.title} unlocked. Look for ${destination.gate} after the ${CAMPAIGN_CHAPTERS[from].title} guardian${route}.`;
                }).join(' ') : '';
                if (clearRoutes.textContent !== message)
                    clearRoutes.textContent = message;
                clearRoutes.hidden = !message;
            };
            updateClearRoutes();
            window.addEventListener('runegrave:progress-refreshed', updateClearRoutes);
            window.addEventListener('runegrave:checkpoint', updateClearRoutes);
        }
        const routeHint = document.querySelector('#campaign-route-hint');
        if (routeHint && !challengeId && !realmId) {
            const updateRouteHint = () => {
                const position = running.getCampaignPosition();
                if (!position)
                    return;
                const { generation, branch, number } = position;
                const progress = session.routeProgress();
                const upcoming = campaignPath(generation, branch).slice(number - 1);
                const gates = campaignRouteGates(generation, progress);
                const hints = gates.filter(({ from, parent }) => upcoming.some(step => step.chapter === from && step.branch === parent))
                    .map(({ from, to, parent, missing }) => {
                    const source = CAMPAIGN_CHAPTERS[from].title, destination = CAMPAIGN_CHAPTERS[to].title;
                    const route = parent ? ` on the ${CAMPAIGN_BRANCHES[parent].name} route` : '';
                    const actions = missing.map(routeRequirementText).join(' and ');
                    return actions ? `${actions.charAt(0).toUpperCase()}${actions.slice(1)} to open ${destination} after ${source}${route}.` :
                        `${destination} is open after the ${source} guardian${route}.`;
                });
                if (generation < FLOOR_GENERATION && campaignRouteGates(FLOOR_GENERATION, progress).length > gates.length) {
                    hints.push('Newer campaign routes require a new descent.');
                }
                const hint = hints.join(' ');
                if (routeHint.textContent !== hint)
                    routeHint.textContent = hint;
                const hidden = !hint;
                if (routeHint.hidden !== hidden)
                    routeHint.hidden = hidden;
            };
            updateRouteHint();
            window.addEventListener('runegrave:progress-refreshed', updateRouteHint);
            window.addEventListener('runegrave:checkpoint', updateRouteHint);
            window.addEventListener('runegrave:run-restored', updateRouteHint);
        }
        const chooser = document.querySelector('#character-choices');
        if (chooser)
            chooser.hidden = Boolean(challenge?.hero);
        const returnCharacter = sideRun && isCharacter(originHero) ? originHero : session.character;
        const retainCampaignOrigin = (params) => {
            if (returnSeed)
                params.set('return-seed', returnSeed);
            params.set('return-character', returnCharacter);
            if (returnDifficulty)
                params.set('return-difficulty', returnDifficulty);
        };
        const link = (id) => {
            const params = new URLSearchParams();
            if (challengeId)
                params.set('challenge', challengeId);
            else {
                if (realmId)
                    params.set('realm', realmId);
                if (explicitSeed)
                    params.set('seed', explicitSeed);
            }
            if (id !== 'wayfarer')
                params.set('character', id);
            if (difficulty)
                params.set('difficulty', difficulty);
            if (sideRun)
                retainCampaignOrigin(params);
            return params.size ? `?${params}` : './';
        };
        const updateCharacters = (available) => {
            document.querySelectorAll('[data-choose-character]').forEach(option => {
                const id = option.dataset.chooseCharacter;
                if (!isCharacter(id))
                    return;
                option.hidden = !available.includes(id);
                option.href = link(id);
                option.title = CHARACTER_CATALOG[id].description;
                option.setAttribute('aria-current', String(id === session.character));
            });
            document.querySelectorAll('[data-character-locked]').forEach(note => {
                const id = note.dataset.characterLocked;
                if (isCharacter(id))
                    note.hidden = available.includes(id);
            });
        };
        updateCharacters(session.unlocked);
        window.addEventListener('runegrave:characters-unlocked', event => updateCharacters(event.detail));
        const preserveRun = (option, requireCheckpoint = false) => {
            let switching = false;
            option.addEventListener('click', event => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                    return;
                event.preventDefault();
                if (switching)
                    return;
                switching = true;
                void session.beforeSwitch(requireCheckpoint).then(canSwitch => {
                    if (canSwitch)
                        window.location.assign(option.href);
                    else
                        switching = false;
                });
            });
        };
        document.querySelectorAll('[data-result-actions]').forEach(actions => {
            actions.hidden = false;
            actions.querySelector('button')?.addEventListener('click', session.exportBackup);
        });
        if (sideRun) {
            const href = campaignHref(returnSeed, returnCharacter, returnDifficulty);
            if (modeLink)
                modeLink.href = href;
            document.querySelectorAll('[data-campaign-defeat-text]').forEach(text => { text.hidden = true; });
            document.querySelectorAll('[data-campaign-return]').forEach(returnLink => {
                returnLink.href = href;
                returnLink.hidden = false;
                preserveRun(returnLink, true);
            });
        }
        if (modeLink) {
            if (!sideRun) {
                const params = new URLSearchParams({ mode: 'first-soul' });
                retainCampaignOrigin(params);
                modeLink.href = `?${params}`;
            }
            preserveRun(modeLink);
        }
        document.querySelectorAll('[data-choose-character]').forEach(option => preserveRun(option));
        const fateboundEntry = document.querySelector('[data-fatebound-entry]');
        if (fateboundEntry && !sideRun) {
            const refreshFatebound = () => {
                const unlocked = session.hasEndingVictory('crown-of-yggdrasil');
                fateboundEntry.hidden = !difficulty && !unlocked;
                fateboundEntry.href = campaignHref(explicitSeed, session.character, difficulty ? undefined : FATEBOUND);
                fateboundEntry.textContent = difficulty ? 'Return to the standard campaign' : 'Enter Fatebound';
            };
            refreshFatebound();
            window.addEventListener('runegrave:progress-refreshed', refreshFatebound);
            preserveRun(fateboundEntry, true);
        }
        const coopEntry = document.querySelector('[data-local-coop-entry]');
        if (coopEntry) {
            const params = new URLSearchParams({ mode: 'local-coop' });
            retainCampaignOrigin(params);
            coopEntry.href = `?${params}`;
            coopEntry.hidden = false;
            preserveRun(coopEntry, true);
        }
        const hoardEntry = document.querySelector('[data-hoard-trials]');
        if (hoardEntry && challengeId !== HOARD_TRIAL) {
            const params = new URLSearchParams({ challenge: HOARD_TRIAL });
            if (session.character !== 'wayfarer')
                params.set('character', session.character);
            retainCampaignOrigin(params);
            hoardEntry.href = `?${params}`;
            hoardEntry.hidden = false;
            preserveRun(hoardEntry);
        }
        const forsakenEntry = document.querySelector('[data-forsaken-hoard]');
        if (forsakenEntry && challengeId !== FORSAKEN_HOARD) {
            const params = new URLSearchParams({ challenge: FORSAKEN_HOARD });
            if (session.character !== 'wayfarer')
                params.set('character', session.character);
            retainCampaignOrigin(params);
            forsakenEntry.href = `?${params}`;
            const refreshForsaken = () => { forsakenEntry.hidden = !session.hasHeroChallenge(session.character, HOARD_TRIAL); };
            refreshForsaken();
            window.addEventListener('runegrave:progress-refreshed', refreshForsaken);
            preserveRun(forsakenEntry);
        }
        document.querySelectorAll('[data-realm-link]').forEach(realmLink => {
            const id = realmLink.dataset.realmLink;
            if (!isPlayableRealm(id) || id === realmId)
                return;
            const params = new URLSearchParams({ realm: id });
            if (session.character !== 'wayfarer')
                params.set('character', session.character);
            retainCampaignOrigin(params);
            realmLink.href = `?${params}`;
            realmLink.textContent = PLAYABLE_SIDE_REALMS[id].entry;
            realmLink.hidden = false;
            preserveRun(realmLink);
        });
        const challengePanel = document.querySelector('#challenge-panel');
        const challengeList = document.querySelector('#challenge-entries');
        if (challengePanel && challengeList) {
            challengePanel.hidden = false;
            let lastChallenges = '';
            let availableHeroes = session.unlocked;
            const renderChallenges = () => {
                const completed = new Set(session.completedChallenges());
                const best = session.einherjarBest();
                const summary = JSON.stringify([[...completed], best, availableHeroes]);
                if (summary === lastChallenges)
                    return;
                lastChallenges = summary;
                challengeList.replaceChildren(...CHALLENGE_IDS.map(id => {
                    const trial = challengeDefinition(id);
                    const hero = trial.hero;
                    const heroLocked = hero !== undefined && !availableHeroes.includes(hero);
                    const entry = document.createElement('li');
                    const required = trial.requires;
                    const trialLocked = isChallenge(required) && !completed.has(required);
                    const option = heroLocked || trialLocked ? document.createElement('span') : document.createElement('a');
                    const locked = heroLocked || trialLocked || id === EINHERJAR_CHALLENGE && !completed.has(EINHERJAR_PREREQUISITE);
                    if (option instanceof HTMLAnchorElement) {
                        const params = new URLSearchParams({ challenge: id });
                        const trialHero = hero ?? session.character;
                        if (trialHero !== 'wayfarer')
                            params.set('character', trialHero);
                        retainCampaignOrigin(params);
                        option.href = `?${params}`;
                        preserveRun(option);
                    }
                    option.className = 'character-link';
                    option.textContent = `${trial.name}${completed.has(id) ? ' · CLEARED' : locked ? ' · LOCKED' : ''}`;
                    if (id === challengeId)
                        option.setAttribute('aria-current', 'true');
                    const details = document.createElement('p');
                    details.textContent = `${heroLocked ? `Unlock ${CHARACTER_CATALOG[hero].short} to enter. ` : ''}${trialLocked ? `Clear ${challengeDefinition(required).name} to enter. ` : ''}${trial.risk} Clearing unlocks ${trial.reward}.${id === EINHERJAR_CHALLENGE && validEinherjarTicks(best) && best > 0 ? ` Best time with this hero ${einherjarTime(best)}.` : ''}`;
                    entry.append(option, details);
                    return entry;
                }));
            };
            renderChallenges();
            window.addEventListener('runegrave:progress-refreshed', renderChallenges);
            window.addEventListener('runegrave:characters-unlocked', event => {
                availableHeroes = event.detail;
                renderChallenges();
            });
        }
    }
    session?.bind({ snapshot: running.saveRun, restore: snapshot => {
            if (!running.restoreRun(snapshot))
                return false;
            const terminal = running.getHealth().dead || running.isComplete();
            controls.setDead(terminal);
            if (!terminal) {
                controls.setPaused(false);
                running.setPaused(false);
            }
            return true;
        } });
    void preparePwa(session?.beforeUpdate);
}
if (localCoop) {
    controls.destroy();
    document.documentElement.dataset.localCoop = 'true';
    const template = document.querySelector('#local-coop-template');
    const root = template.content.firstElementChild.cloneNode(true);
    document.body.append(root);
    mountLocalCoop(root, campaignHref(returnSeed, isCharacter(originHero) ? originHero : 'wayfarer', returnDifficulty));
    void preparePwa();
}
else if (firstSoul)
    begin();
else
    void startRunSaves(explicitSeed, requested, challengeId, realmId, difficulty).then(begin);
document.querySelector('#active-relic-btn')?.addEventListener('click', () => stage?.activateRelic());
document.querySelector('#consume-item-btn')?.addEventListener('click', () => stage?.consumeHeld());
document.querySelector('#rune-bomb-btn')?.addEventListener('click', () => stage?.plantBomb());
document.querySelector('#use-supply-btn')?.addEventListener('click', () => stage?.useNearbySupply());
document.querySelector('#trial-new-run-btn')?.addEventListener('click', () => { if (stage?.restart())
    controls.setDead(false); });
document.querySelector('#restart-btn')?.addEventListener('click', () => {
    if (stage?.restart())
        controls.setDead(false);
});
window.addEventListener('keydown', event => {
    if (document.documentElement.hasAttribute('data-camera-limited') || !canvas.getClientRects().length)
        return;
    const key = event.key.toLowerCase();
    if (!event.repeat && !event.target?.matches('input,select,textarea') && !firstSoul) {
        if (key === 'b')
            stage?.plantBomb();
        if (key === 'e')
            stage?.useNearbySupply();
        if (key === 'q')
            stage?.activateRelic();
        if (key === 'f')
            stage?.consumeHeld();
    }
    if (key === 'r' && (stage?.getHealth().dead || stage?.isComplete()) && !event.target?.matches('button,input')) {
        event.preventDefault();
        if (stage.restart())
            controls.setDead(false);
    }
});
document.documentElement.dataset.version = APP_VERSION;
document.documentElement.dataset.plannedRealms = String(PLANNED_REALMS.length);
window.addEventListener('pageshow', () => { stage?.resize(); controls.refreshStatus(); });
