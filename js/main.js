import { APP_VERSION } from './core/version.js';
import { mountStage } from './scene/stage.js';
import { TwinStickControls } from './input/twinStick.js';
import { preparePwa } from './platform/pwa.js';
import { startRunSaves } from './platform/saveController.js';
import { installFirstRunGuide } from './platform/firstRunGuide.js';
import { installRelicDiscovery } from './platform/relicDiscovery.js';
import { readFloorSeed } from './run/floorGraph.js';
import { CHARACTER_CATALOG, isCharacter } from './content/characters.js';
import { PLANNED_REALMS } from './content/realmCatalog.js';
const parameters = new URLSearchParams(window.location.search);
const firstSoul = parameters.get('mode') === 'first-soul';
const explicitSeed = readFloorSeed(parameters);
const selected = parameters.get('character');
const requested = isCharacter(selected) ? selected : 'wayfarer';
const newSeed = () => explicitSeed ?? crypto.getRandomValues(new Uint32Array(2)).join('-');
const version = document.querySelector('[data-release]');
if (version)
    version.textContent = `${APP_VERSION} · ${firstSoul ? 'FIRST SOUL' : 'SEEDED FLOOR'}`;
if (!firstSoul)
    document.documentElement.dataset.descent = 'seeded';
const modeLink = document.querySelector('#run-mode-link');
if (modeLink) {
    modeLink.href = firstSoul ? './' : '?mode=first-soul';
    modeLink.textContent = firstSoul ? 'PLAY SEEDED FLOOR' : 'PLAY FIRST SOUL';
}
const modeText = {
    '#guide-intro': 'Descend through Rootvault and the Ashen Vault. Defeat each guardian to reach the stairs or complete the descent.',
    '#guide-advance': 'Clear enemies to open the doors. Choose DEEPER or BOSS to advance, or BACK to revisit a room. USE opens a nearby chest or hoard lock.',
    '#pause-route': 'USE equips gear and opens chests. Active relics recharge after combat. Soulbolts shatter crates. A bomb can break reinforced stones or reveal a passage behind cracked masonry.',
    '#keyboard-guide': 'WASD / ARROWS MOVE · IJKL AIM AND FIRE · B BOMB · E EQUIP/USE · Q RELIC · F RUNE · ESC PAUSE',
    '#clear-heading': 'ROOTVAULT DESCENT CLEARED',
    '#clear-summary': 'The guardian has fallen and you reached the exit.',
    '#run-mode-label': 'SEEDED FLOOR'
};
if (!firstSoul)
    for (const [selector, content] of Object.entries(modeText)) {
        const element = document.querySelector(selector);
        if (element)
            element.textContent = content;
    }
const canvas = document.querySelector('#gameplay-canvas');
if (!canvas)
    throw new Error('Missing center-only game canvas');
let stage;
const controls = new TwinStickControls(paused => stage?.setPaused(paused));
function begin(session) {
    stage = mountStage(canvas, () => controls.snapshot, () => controls.setDead(true), firstSoul ? undefined : {
        initial: session?.restore?.seed ?? newSeed(), next: newSeed, character: session?.character, saved: session?.restore,
        onRestoreFailure: session?.restoreFailure, hasCampaignVictory: session?.hasCampaignVictory
    });
    installFirstRunGuide(controls, !session?.restore);
    installRelicDiscovery(controls);
    const running = stage;
    if (session) {
        const chooser = document.querySelector('#character-choices');
        if (chooser)
            chooser.hidden = false;
        const link = (id) => {
            const params = new URLSearchParams();
            if (explicitSeed)
                params.set('seed', explicitSeed);
            if (id !== 'wayfarer')
                params.set('character', id);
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
        document.querySelectorAll('[data-choose-character]').forEach(option => {
            option.addEventListener('click', event => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                    return;
                event.preventDefault();
                void session.saveBeforeSwitch().then(() => window.location.assign(option.href));
            });
        });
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
if (firstSoul)
    begin();
else
    void startRunSaves(explicitSeed, requested).then(begin);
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
