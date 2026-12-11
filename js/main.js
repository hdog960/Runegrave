import { APP_VERSION } from './core/version.js';
import { mountStage } from './scene/stage.js';
import { TwinStickControls } from './input/twinStick.js';
import { preparePwa } from './platform/pwa.js';
import { installFirstRunGuide } from './platform/firstRunGuide.js';
import { installRelicDiscovery } from './platform/relicDiscovery.js';
import { readFloorSeed } from './run/floorGraph.js';
import { PLANNED_REALMS } from './content/realmCatalog.js';
const parameters = new URLSearchParams(window.location.search);
const firstSoul = parameters.get('mode') === 'first-soul';
const explicitSeed = readFloorSeed(parameters);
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
    '#guide-intro': 'Survive the Rootvault, collect relics, and defeat the Rootbound Warden. The floor has an optional treasure chamber.',
    '#guide-advance': 'Clear enemies to open the doors. Follow DEEPER or BOSS to advance, HOARD for treasure, and BACK to revisit a room.',
    '#pause-route': 'Follow the marked doors through a seeded floor. Gold relics strengthen your run. A HOARD door leads to optional treasure, and BACK returns to earlier rooms.',
    '#clear-heading': 'ROOTVAULT FLOOR CLEARED',
    '#clear-summary': 'The Rootbound Warden has fallen and you reached the exit.',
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
stage = mountStage(canvas, () => controls.snapshot, () => controls.setDead(true), firstSoul ? undefined : { initial: newSeed(), next: newSeed });
installFirstRunGuide(controls);
installRelicDiscovery(controls);
document.querySelector('#trial-new-run-btn')?.addEventListener('click', () => { if (stage?.restart())
    controls.setDead(false); });
document.querySelector('#restart-btn')?.addEventListener('click', () => {
    if (stage?.restart())
        controls.setDead(false);
});
window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'r' && (stage?.getHealth().dead || stage?.isComplete()) && !event.target?.matches('button,input')) {
        event.preventDefault();
        if (stage.restart())
            controls.setDead(false);
    }
});
document.documentElement.dataset.version = APP_VERSION;
document.documentElement.dataset.plannedRealms = String(PLANNED_REALMS.length);
window.addEventListener('pageshow', () => { stage?.resize(); controls.refreshStatus(); });
void preparePwa();
