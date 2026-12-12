import { ZERO, normalizeStick, combineDirections, clampVector, stickDirectionGlyph } from './vector.js';
export const SETTINGS_KEY = 'runegrave:input:v1';
const DEFAULTS = { leftHanded: false, padScale: 100, padOffset: 0, deadZone: 0.15, wideGamepad: false,
    largeMenuText: false, highContrastHud: false, hazardMarkers: false, fewerParticles: false };
export function sanitizeSettings(value) {
    if (typeof value !== 'object' || !value)
        return { ...DEFAULTS };
    const o = value;
    const clamp = (v, min, max, fallback) => typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
    return { leftHanded: o.leftHanded === true, padScale: clamp(o.padScale, 85, 110, 100), padOffset: clamp(o.padOffset, -9, 9, 0),
        deadZone: clamp(o.deadZone, .08, .30, .15), wideGamepad: o.wideGamepad === true, largeMenuText: o.largeMenuText === true,
        highContrastHud: o.highContrastHud === true, hazardMarkers: o.hazardMarkers === true, fewerParticles: o.fewerParticles === true };
}
function loadSettings() { try {
    return sanitizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null'));
}
catch {
    return { ...DEFAULTS };
} }
function saveSettings(p) { try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(p));
}
catch { /* browser storage may be disabled */ } }
export class TwinStickControls {
    onPauseChange;
    prefs = loadSettings();
    held = new Set();
    pointers = new Map();
    vectors = { move: ZERO, aim: ZERO };
    gamepad = { move: ZERO, aim: ZERO };
    gamepadConnected = false;
    gamepadSticksReady = false;
    menuTextToggles = document.querySelectorAll('[data-menu-text-toggle]');
    paused = false;
    dead = false;
    startAt = performance.now();
    controls;
    pads;
    playStatus;
    pauseButton;
    playfield;
    overlay;
    deadZone;
    destroyed = false;
    stopListeners = [];
    constructor(onPauseChange = () => { }) {
        this.onPauseChange = onPauseChange;
        const get = (selector) => {
            const el = document.querySelector(selector);
            if (!el)
                throw new Error(`Missing input control ${selector}`);
            return el;
        };
        this.controls = { left: get('.grip-left'), right: get('.grip-right') };
        this.pads = { left: get('#move-rune-disc'), right: get('#aim-rune-disc') };
        this.playStatus = get('[data-run-status]');
        this.pauseButton = get('#pause-btn');
        this.playfield = get('#gameplay-canvas');
        this.overlay = get('#pause-overlay');
        this.deadZone = this.prefs.deadZone;
        for (const side of ['left', 'right']) {
            const pad = this.pads[side];
            this.listen(pad, 'pointerdown', event => this.down(side, event));
            this.listen(pad, 'pointermove', event => this.move(side, event));
            this.listen(pad, 'pointerup', event => this.end(event));
            this.listen(pad, 'pointercancel', event => this.end(event));
            this.listen(pad, 'lostpointercapture', event => this.end(event));
            this.listen(pad, 'contextmenu', event => event.preventDefault());
        }
        this.listen(window, 'keydown', event => this.keydown(event));
        this.listen(window, 'keyup', event => this.keyup(event));
        // On iPhone, interruptions must not silently resume live combat. A deliberate
        // RESUME tap is required on return; saved input preferences remain unchanged.
        this.listen(window, 'blur', () => this.pauseForInterruption());
        this.listen(window, 'pagehide', () => this.pauseForInterruption());
        this.listen(document, 'visibilitychange', () => { if (document.hidden)
            this.pauseForInterruption(); });
        this.listen(this.pauseButton, 'click', () => this.setPaused(!this.paused));
        this.listen(get('#resume-btn'), 'click', () => this.setPaused(false));
        const mirror = get('#handed-toggle');
        const scale = get('#pad-scale');
        const offset = get('#pad-offset');
        const deadZone = get('#dead-zone');
        const wideGamepad = get('#gamepad-wide');
        const highContrast = get('#high-contrast-hud');
        const hazardMarkers = get('#hazard-markers');
        const fewerParticles = get('#fewer-particles');
        mirror.checked = this.prefs.leftHanded;
        scale.value = String(this.prefs.padScale);
        offset.value = String(this.prefs.padOffset);
        deadZone.value = String(Math.round(this.prefs.deadZone * 100));
        wideGamepad.checked = this.prefs.wideGamepad;
        highContrast.checked = this.prefs.highContrastHud;
        hazardMarkers.checked = this.prefs.hazardMarkers;
        fewerParticles.checked = this.prefs.fewerParticles;
        this.listen(mirror, 'change', () => this.setPreferences({ leftHanded: mirror.checked }));
        this.listen(scale, 'input', () => this.setPreferences({ padScale: Number(scale.value) }));
        this.listen(offset, 'input', () => this.setPreferences({ padOffset: Number(offset.value) }));
        this.listen(deadZone, 'input', () => this.setPreferences({ deadZone: Number(deadZone.value) / 100 }));
        this.listen(wideGamepad, 'change', () => this.setPreferences({ wideGamepad: wideGamepad.checked }));
        this.listen(highContrast, 'change', () => this.setPreferences({ highContrastHud: highContrast.checked }));
        this.listen(hazardMarkers, 'change', () => this.setPreferences({ hazardMarkers: hazardMarkers.checked }));
        this.listen(fewerParticles, 'change', () => this.setPreferences({ fewerParticles: fewerParticles.checked }));
        this.menuTextToggles.forEach(toggle => this.listen(toggle, 'change', () => this.setPreferences({ largeMenuText: toggle.checked })));
        this.applyPreferences();
        this.refreshStatus();
    }
    listen(el, name, handler) { el.addEventListener(name, handler); this.stopListeners.push(() => el.removeEventListener(name, handler)); }
    roleFor(side) {
        return (side === 'left') !== this.prefs.leftHanded ? 'move' : 'aim';
    }
    down(side, event) {
        if (this.destroyed || this.paused || this.dead || !event.isPrimary && event.pointerType === 'mouse')
            return;
        const role = this.roleFor(side);
        if ([...this.pointers.values()].some(p => p.role === role) || this.pointers.has(event.pointerId))
            return;
        event.preventDefault();
        const pad = this.pads[side];
        try {
            pad.setPointerCapture(event.pointerId);
        }
        catch { /* synthetic browser tests need not own real hardware capture */ }
        this.pointers.set(event.pointerId, { side, role });
        this.updateVector(side, role, event);
        pad.dataset.held = 'true';
        this.refreshStatus();
    }
    move(side, event) {
        const owner = this.pointers.get(event.pointerId);
        if (!owner || owner.side !== side)
            return;
        event.preventDefault();
        this.updateVector(side, owner.role, event);
        this.refreshStatus();
    }
    updateVector(side, role, event) {
        const b = this.pads[side].getBoundingClientRect();
        const radius = Math.min(b.width, b.height) * .42;
        const v = normalizeStick(event.clientX - b.left - b.width / 2, event.clientY - b.top - b.height / 2, radius, this.deadZone);
        this.vectors[role] = v;
        this.pads[side].style.setProperty('--stick-x', `${v.x * 22}%`);
        this.pads[side].style.setProperty('--stick-y', `${v.y * 22}%`);
        this.pads[side].dataset.directionGlyph = stickDirectionGlyph(v);
        this.pads[side].style.setProperty('--stick-strength', String(Math.round(Math.hypot(v.x, v.y) * 100)));
    }
    end(event) {
        const owner = this.pointers.get(event.pointerId);
        if (!owner)
            return;
        this.pointers.delete(event.pointerId);
        this.vectors[owner.role] = ZERO;
        const pad = this.pads[owner.side];
        pad.dataset.held = 'false';
        pad.style.setProperty('--stick-x', '0%');
        pad.style.setProperty('--stick-y', '0%');
        pad.dataset.directionGlyph = '·';
        pad.style.setProperty('--stick-strength', '0');
        this.refreshStatus();
    }
    pauseForInterruption() {
        if (this.destroyed || this.dead)
            return;
        if (this.paused) {
            this.clearTransient();
            return;
        }
        this.setPaused(true);
    }
    keydown(event) {
        const key = event.key.toLowerCase();
        if (document.documentElement.hasAttribute('data-camera-limited') || !this.pauseButton.getClientRects().length)
            return;
        if (key === 'tab' && (this.dead || this.paused)) {
            this.keepDialogFocus(event);
            return;
        }
        if (this.dead)
            return;
        if (key === 'escape' || key === 'p') {
            if (event.repeat)
                return;
            event.preventDefault();
            this.setPaused(!this.paused);
            return;
        }
        if (this.paused)
            return;
        const el = event.target;
        if (el?.matches('input,select,textarea,button'))
            return;
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd', 'i', 'j', 'k', 'l'].includes(key)) {
            event.preventDefault();
            this.held.add(key);
            this.refreshStatus();
        }
    }
    activeDialog() {
        return document.querySelector('.pause-overlay[role="dialog"]:not([hidden])');
    }
    dialogTargets(dialog) {
        return Array.from(dialog.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'))
            .filter(element => element.tabIndex >= 0 && !element.matches(':disabled, input[type="hidden"]') && element.getClientRects().length);
    }
    keepDialogFocus(event) {
        const dialog = this.activeDialog();
        if (!dialog)
            return;
        const controls = this.dialogTargets(dialog);
        const first = controls[0], last = controls.at(-1), focused = document.activeElement;
        if (!first || !last)
            return;
        const next = event.shiftKey ? last : first;
        if (!dialog.contains(focused) || focused === dialog || focused === (event.shiftKey ? first : last)) {
            event.preventDefault();
            next.focus({ preventScroll: false });
        }
    }
    keyup(event) { const key = event.key.toLowerCase(); if (this.held.delete(key))
        this.refreshStatus(); }
    clearTransient() {
        this.held.clear();
        this.pointers.clear();
        this.vectors = { move: ZERO, aim: ZERO };
        this.setGamepadAxes();
        for (const pad of Object.values(this.pads)) {
            pad.dataset.held = 'false';
            pad.style.setProperty('--stick-x', '0%');
            pad.style.setProperty('--stick-y', '0%');
            pad.dataset.directionGlyph = '·';
            pad.style.setProperty('--stick-strength', '0');
        }
        this.refreshStatus();
    }
    get gamepadAvailable() {
        return !this.destroyed && !document.hidden && document.hasFocus() &&
            !document.documentElement.hasAttribute('data-camera-limited') && !!this.pauseButton.getClientRects().length;
    }
    setGamepadConnected(connected) {
        this.gamepadConnected = connected;
        if (connected && this.prefs.wideGamepad)
            this.pauseForInterruption();
        this.applyGamepadLayout();
    }
    applyGamepadLayout() {
        document.documentElement.toggleAttribute('data-wide-gamepad', this.gamepadConnected && this.prefs.wideGamepad);
    }
    setGamepadAxes(axes) {
        if (!axes) {
            this.gamepad = { move: ZERO, aim: ZERO };
            this.gamepadSticksReady = false;
            return;
        }
        if (this.paused || this.dead)
            return;
        const move = normalizeStick(axes[0] ?? 0, axes[1] ?? 0, 1, this.deadZone);
        const aim = normalizeStick(axes[2] ?? 0, axes[3] ?? 0, 1, this.deadZone);
        // Release the sticks after pausing or connecting before accepting motion again.
        if (!this.gamepadSticksReady) {
            this.gamepadSticksReady = move === ZERO && aim === ZERO;
            return;
        }
        this.gamepad = { move, aim };
    }
    adjustGamepadValue(target, direction) {
        let changed;
        if (target instanceof HTMLInputElement && target.type === 'range') {
            const before = target.value;
            if (direction < 0)
                target.stepDown();
            else
                target.stepUp();
            changed = target.value !== before;
        }
        else if (target instanceof HTMLSelectElement && !target.multiple) {
            const before = target.selectedIndex;
            const options = Array.from(target.options);
            if (direction < 0)
                options.reverse();
            const next = options.find(option => direction * (option.index - before) > 0 && !option.matches(':disabled'));
            if (next)
                target.selectedIndex = next.index;
            changed = target.selectedIndex !== before;
        }
        else
            return false;
        if (changed) {
            target.dispatchEvent(new Event('input', { bubbles: true }));
            target.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return true;
    }
    gamepadMenu(action) {
        const dialog = this.activeDialog();
        if (action === 'pause') {
            if (!dialog || dialog === this.overlay)
                this.setPaused(!this.paused);
            return true;
        }
        if (!dialog)
            return false;
        if (action === 'back') {
            if (dialog === this.overlay)
                this.setPaused(false);
            return true;
        }
        const targets = this.dialogTargets(dialog);
        const active = document.activeElement;
        const current = targets.findIndex(target => target === active);
        const focused = targets[current];
        if (action === 'accept') {
            const target = focused ?? dialog.querySelector('button.resume-btn');
            target?.click();
            return true;
        }
        if ((action === 'left' || action === 'right') && this.adjustGamepadValue(focused, action === 'left' ? -1 : 1))
            return true;
        if ((action === 'up' || action === 'down') && focused?.hasAttribute('data-gamepad-scroll')) {
            const before = focused.scrollTop;
            const amount = Math.max(24, focused.clientHeight - 24);
            focused.scrollTop += action === 'up' ? -amount : amount;
            if (focused.scrollTop !== before)
                return true;
        }
        const backwards = action === 'up' || action === 'left';
        const next = current < 0 ? (backwards ? targets.at(-1) : targets[0]) :
            targets[(current + targets.length + (backwards ? -1 : 1)) % targets.length];
        next?.focus();
        return true;
    }
    get snapshot() {
        if (this.paused || this.dead)
            return { move: ZERO, aim: ZERO, firing: false, paused: true };
        const keyMove = combineDirections(this.held, ['w', 'arrowup'], ['s', 'arrowdown'], ['a', 'arrowleft'], ['d', 'arrowright']);
        const keyAim = combineDirections(this.held, ['i'], ['k'], ['j'], ['l']);
        const move = clampVector(this.vectors.move.x + keyMove.x + this.gamepad.move.x, this.vectors.move.y + keyMove.y + this.gamepad.move.y);
        const aim = clampVector(this.vectors.aim.x + keyAim.x + this.gamepad.aim.x, this.vectors.aim.y + keyAim.y + this.gamepad.aim.y);
        const firing = Math.hypot(aim.x, aim.y) > .04 || this.held.has(' ');
        return { move, aim, firing, paused: false };
    }
    setPaused(value) {
        if (this.destroyed || this.dead)
            return;
        const changed = this.paused !== value;
        this.paused = value;
        this.clearTransient();
        this.overlay.hidden = !value;
        this.pauseButton.setAttribute('aria-pressed', String(value));
        this.pauseButton.textContent = value ? 'ᛏ RESUME' : 'ᛏ PAUSE';
        document.documentElement.dataset.paused = String(value);
        if (changed) {
            this.onPauseChange(value);
            const target = value ? this.overlay : this.playfield;
            target.focus({ preventScroll: true });
        }
    }
    setDead(value) {
        if (this.destroyed)
            return;
        const changed = this.dead !== value;
        this.dead = value;
        this.paused = false;
        this.overlay.hidden = true;
        this.clearTransient();
        this.pauseButton.disabled = value;
        this.pauseButton.textContent = value ? (document.documentElement.dataset.roomName === 'COMPLETE' ? 'ᛉ CLEARED' : 'ᛉ FALLEN') : 'ᛏ PAUSE';
        this.pauseButton.setAttribute('aria-pressed', 'false');
        document.documentElement.dataset.dead = String(value);
        document.documentElement.dataset.paused = 'false';
        this.refreshStatus();
        if (changed) {
            const target = value ? this.activeDialog() : this.playfield;
            target?.focus({ preventScroll: true });
        }
    }
    setPreferences(input) {
        this.prefs = sanitizeSettings({ ...this.prefs, ...input });
        this.deadZone = this.prefs.deadZone;
        this.clearTransient();
        this.applyPreferences();
        saveSettings(this.prefs);
    }
    applyPreferences() {
        for (const side of ['left', 'right']) {
            const role = this.roleFor(side), pad = this.pads[side];
            const label = pad.querySelector('.disc-label');
            if (label)
                label.textContent = role === 'move' ? 'MOVE' : 'AIM / FIRE';
            pad.setAttribute('aria-label', role === 'move' ? 'Movement rune thumb disc' : 'Aim and continuous-fire rune thumb disc');
            pad.dataset.role = role;
            pad.dataset.directionGlyph = '·';
            pad.style.setProperty('--stick-strength', '0');
            pad.style.setProperty('--pad-scale', String(this.prefs.padScale / 100));
            pad.style.setProperty('--pad-offset', `${this.prefs.padOffset}px`);
        }
        document.documentElement.dataset.handed = this.prefs.leftHanded ? 'left' : 'standard';
        this.applyGamepadLayout();
        document.documentElement.toggleAttribute('data-large-menu-text', this.prefs.largeMenuText);
        document.documentElement.toggleAttribute('data-high-contrast-hud', this.prefs.highContrastHud);
        document.documentElement.toggleAttribute('data-hazard-markers', this.prefs.hazardMarkers);
        document.documentElement.toggleAttribute('data-fewer-particles', this.prefs.fewerParticles);
        this.menuTextToggles.forEach(toggle => { toggle.checked = this.prefs.largeMenuText; });
    }
    refreshStatus() {
        const s = this.snapshot;
        const room = document.documentElement.dataset.roomName || 'PRACTICE';
        const label = this.dead ? (room === 'COMPLETE' ? 'TRIAL COMPLETE' : 'THREAD SEVERED · RESTART') : s.paused ? 'PAUSED · INPUT RELEASED' : document.documentElement.dataset.roomPhase || 'ANTEROOM · EAST GATE OPEN';
        if (this.playStatus.textContent !== label)
            this.playStatus.textContent = label;
    }
    destroy() { this.destroyed = true; this.clearTransient(); for (const stop of this.stopListeners)
        stop(); this.stopListeners = []; }
}
