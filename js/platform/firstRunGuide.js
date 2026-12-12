import { EXIT_LABELS } from '../run/wayfinding.js';
export const GUIDE_SEEN_KEY = 'runegrave:guided-start:v1';
const DESCENT_GUIDE_SEEN_KEY = 'runegrave:descent-guide:v1';
export function objectiveText(s) {
    if (s.mode === 'complete')
        return 'TRIAL CLEARED · RESTART TO PLAY AGAIN';
    if (s.mode === 'practice')
        return 'ENTER THE GREEN EAST DOOR TO START';
    const door = EXIT_LABELS[s.exitDirection || 'east'];
    if (s.phase === 'gate') {
        if (s.missingRelic)
            return 'PICK UP THE GOLD RELIC TO OPEN THE EXIT';
        return s.mode === 'warden' ? `BOSS DEFEATED · ENTER ${door.label} EXIT` : `ENTER ${door.label} DOOR ${door.arrow} TO CONTINUE`;
    }
    if (s.mode === 'warden')
        return 'BOSS: DODGE WARNINGS · FIRE BACK';
    return `ROOM ${s.roomNumber}/${s.roomTotal} · DEFEAT ${s.alive} ENEM${s.alive === 1 ? 'Y' : 'IES'}`;
}
export function descentObjective({ mode, alive, phase, exitDirection }, doorLabel, hasReward, hasTarget) {
    const arrow = EXIT_LABELS[exitDirection ?? 'east'].arrow;
    const door = `${arrow} ${doorLabel}`;
    if (mode === 'complete')
        return 'Descent complete';
    if (mode === 'practice')
        return hasTarget ? `Shoot the practice targets or take ${door}.` : `Walk through ${door} to continue.`;
    if (phase !== 'gate') {
        if (mode === 'warden')
            return 'Defeat the guardian. Move out of marked attacks and fire back.';
        if (!alive)
            return 'Get ready for the next wave.';
        return `Defeat ${alive} ${alive === 1 ? 'enemy' : 'enemies'} to open the doors.`;
    }
    if (hasReward)
        return mode === 'warden' ? `Guardian defeated. Collect rewards or take ${door}.` : `Collect rewards or take ${door}.`;
    if (mode === 'warden')
        return `Guardian defeated. Walk through ${door}.`;
    return `Take ${door}${doorLabel === 'BACK' ? ' to return' : ' to continue'}.`;
}
export function installFirstRunGuide(controls, showInitial = true) {
    const guide = document.querySelector('#guide-overlay');
    const pause = document.querySelector('#pause-overlay');
    const start = document.querySelector('#guide-start-btn');
    const replay = document.querySelector('#guide-replay-btn');
    const pauseButton = document.querySelector('#pause-btn');
    const moveGrip = guide?.querySelector('[data-guide-move-grip]');
    const aimGrip = guide?.querySelector('[data-guide-aim-grip]');
    if (!guide || !pause || !start || !replay || !pauseButton || !moveGrip || !aimGrip)
        throw new Error('Missing Gate A guided-start UI');
    let open = false;
    const show = () => {
        const mirrored = document.documentElement.dataset.handed === 'left';
        moveGrip.textContent = mirrored ? 'RIGHT' : 'LEFT';
        aimGrip.textContent = mirrored ? 'LEFT' : 'RIGHT';
        controls.setPaused(true); // clear all pointer/keyboard state before changing panels
        pause.hidden = true;
        guide.hidden = false;
        open = true;
        pauseButton.disabled = true;
        pauseButton.textContent = 'ᛟ GUIDE';
        document.documentElement.dataset.guide = 'open';
        start.focus({ preventScroll: true });
    };
    const dismiss = () => {
        if (!open)
            return;
        open = false;
        guide.hidden = true;
        pauseButton.disabled = false;
        document.documentElement.dataset.guide = 'closed';
        try {
            localStorage.setItem(GUIDE_SEEN_KEY, 'seen');
            localStorage.setItem(DESCENT_GUIDE_SEEN_KEY, 'seen');
        }
        catch { /* private browsing fallback: show next visit */ }
        controls.setPaused(false);
    };
    replay.addEventListener('click', show);
    start.addEventListener('click', dismiss);
    // Escape/P cannot accidentally start live combat behind the tutorial.
    window.addEventListener('keydown', event => {
        if (open && (event.key === 'Escape' || event.key.toLowerCase() === 'p')) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);
    let hasSeen = false;
    try {
        hasSeen = localStorage.getItem(DESCENT_GUIDE_SEEN_KEY) === 'seen';
    }
    catch { /* show guidance */ }
    if (showInitial && !hasSeen)
        show();
}
