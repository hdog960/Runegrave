import { drawBeamTraces, drawSoulbolts } from '../combat/combatArt.js';
import { CHARACTER_CATALOG } from '../content/characters.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { drawEncounter } from '../enemies/enemyArt.js';
import { normalizeStick } from '../input/vector.js';
import { FixedStepClock } from '../physics/fixedStep.js';
import { COOP_HEROES, COOP_HEALING_PRICE, COOP_REVIVAL_PRICE, LocalCoop } from '../run/localCoop.js';
import { fitRoomFrame } from '../run/roomGeometry.js';
import { paintChamberScenery } from './chamberScenery.js';
import { paintBrynja } from './brynjaArt.js';
import { paintCharacter } from './characterArt.js';
import { paintDescentRoom } from './descentArt.js';
import { paintMidgard } from './midgardArt.js';
import { drawWayfarer } from './sanctuaryArt.js';
const COLORS = ['#f1cb82', '#b8dcd0', '#df9fa6', '#b3b7ed'];
const KEYBOARD_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyI', 'KeyJ', 'KeyK', 'KeyL', 'KeyE', 'KeyG', 'Escape']);
const ZERO = { x: 0, y: 0 };
const IDLE = { move: ZERO, aim: ZERO, firing: false, paused: false };
const buttonsFor = (pad) => [0, 3, 9].map(index => Boolean(pad.buttons[index]?.pressed));
function standardPads() {
    try {
        return Array.from(navigator.getGamepads?.() ?? []).filter((pad) => Boolean(pad?.connected && pad.mapping === 'standard' && pad.axes.length >= 4));
    }
    catch {
        return [];
    }
}
export function mountLocalCoop(root, returnHref) {
    const element = (selector) => root.querySelector(selector);
    const canvas = element('#coop-canvas'), g = canvas.getContext('2d');
    if (!g)
        throw new Error('Missing co-op canvas context');
    const lobby = element('.coop-lobby'), start = element('[data-coop-start]');
    const game = element('.coop-game'), status = element('[data-coop-status]');
    const join = element('[data-coop-join]');
    const pause = element('[data-coop-pause]'), again = element('[data-coop-again]');
    const silver = element('[data-coop-silver]'), stageLabel = element('[data-coop-chapter]');
    const size = element('[data-coop-size]');
    const keyboard = element('[data-coop-keyboard]');
    const fields = Array.from(lobby.querySelectorAll('[data-coop-hero]'));
    const sheets = Array.from(root.querySelectorAll('[data-coop-player]'));
    element('[data-coop-return]').href = returnHref;
    const banner = document.getElementById('pwa-update');
    if (banner)
        element('.coop-header').append(banner);
    element('[data-coop-help]').textContent =
        `Gather at the gate. Use to claim relics, heal for ${COOP_HEALING_PRICE}, or revive a nearby ally for ${COOP_REVIVAL_PRICE} silver. Gift gives a nearby ally your latest relic.`;
    const clock = new FixedStepClock(), keys = new Set();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let party, previous = 0, paused = false;
    let hasKeyboard = true, time = 0;
    let bindings = [];
    for (const select of fields) {
        for (const hero of COOP_HEROES)
            select.add(new Option(CHARACTER_CATALOG[hero].short, hero));
    }
    fields[1].value = 'eira';
    fields[2].value = 'skadi';
    fields[3].value = 'brynja';
    const padCount = () => Number(size.value) - Number(keyboard.checked);
    function updateLobby(pads) {
        const seats = Number(size.value);
        fields.forEach((field, index) => {
            const row = field.closest('label');
            row.hidden = index >= seats;
            text(row.querySelector('[data-coop-seat-name]'), `Player ${index + 1} · ${index === 0 && keyboard.checked ? 'Keyboard' : 'Gamepad'}`);
            text(row.querySelector('small'), index === 0 && keyboard.checked ?
                'WASD move · IJKL fire · E use · G gift' : 'Left stick move · Right stick fire · Bottom use · Top gift');
        });
        start.disabled = pads.length < padCount();
        text(join, start.disabled ? `Connect ${padCount()} standard gamepads and press a button on each.` : `${padCount()} gamepads ready.`);
    }
    function readKeyboard() {
        const axis = (positive, negative) => Number(keys.has(positive)) - Number(keys.has(negative));
        const move = normalizeStick(axis('KeyD', 'KeyA'), axis('KeyS', 'KeyW'), 1, 0);
        const aim = normalizeStick(axis('KeyL', 'KeyJ'), axis('KeyK', 'KeyI'), 1, 0);
        return { move, aim, firing: aim.x !== 0 || aim.y !== 0, paused: false };
    }
    function draw() {
        if (!party)
            return;
        const size = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
        if (!size.width || !size.height)
            return;
        const width = Math.round(size.width * dpr), height = Math.round(size.height * dpr);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        const world = party.world, fit = fitRoomFrame(width, height, world.width, world.height);
        g.resetTransform();
        g.fillStyle = '#070e10';
        g.fillRect(0, 0, width, height);
        g.save();
        g.setTransform(fit.scale, 0, 0, fit.scale, fit.x, fit.y);
        g.beginPath();
        g.rect(0, 0, world.width, world.height);
        g.clip();
        const site = party.room % 2 ? 'burial' : 'grove', identity = `co-op:${party.seed}:${party.room}`;
        if (!paintDescentRoom(g, world, 'midgard', site, identity))
            paintMidgard(g, world, site, identity);
        paintChamberScenery(g, world);
        const alive = party.players.find(player => !player.health.state.dead);
        drawEncounter(g, party.encounter, time, true, reduced.matches, alive?.point);
        if (party.prize) {
            const { x, y } = party.prizePoint;
            g.strokeStyle = '#f7d491';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(x, y - 12);
            g.lineTo(x + 9, y);
            g.lineTo(x, y + 12);
            g.lineTo(x - 9, y);
            g.closePath();
            g.stroke();
        }
        party.players.forEach((player, index) => {
            const { point, move, aim, firing, health } = player;
            g.save();
            if (health.state.dead)
                g.globalAlpha = .35;
            g.fillStyle = COLORS[index];
            g.beginPath();
            g.ellipse(point.x, point.y + 13, 15, 5, 0, 0, Math.PI * 2);
            g.fill();
            if (player.hero === 'wayfarer')
                drawWayfarer(g, point.x, point.y, time, move.x, move.y, aim.x, aim.y, firing, reduced.matches, health.state.grace);
            else if (player.hero === 'brynja')
                paintBrynja(g, point, time, move, aim, firing, reduced.matches, health.state.grace);
            else
                paintCharacter(g, player.hero, point, time, move, aim, firing, reduced.matches, health.state.grace);
            g.restore();
            drawSoulbolts(g, player.combat.bolts, time);
            drawBeamTraces(g, player.combat.beams);
        });
        g.restore();
    }
    function text(node, value) { if (node.textContent !== value)
        node.textContent = value; }
    function show(message) {
        if (!party)
            return;
        text(stageLabel, `Chamber ${party.room} / ${party.roomCount}`);
        text(silver, `Shared silver ${party.silver}`);
        const terminal = party.phase === 'victory' || party.phase === 'defeat';
        pause.hidden = terminal;
        again.hidden = !terminal;
        text(pause, paused ? 'Resume' : 'Pause');
        text(status, message ?? party.message);
        party.players.forEach((player, index) => {
            const sheet = sheets[index], hp = player.health.state;
            const short = player.definition.short;
            text(sheet.querySelector('strong'), short);
            text(sheet.querySelector('[data-coop-health]'), hp.dead ? 'Down' : `${hp.units / 2} / ${hp.maxUnits / 2} Hearts`);
            const items = player.inventory.state.relics.map(id => RELIC_REGISTRY.require(id).name);
            text(sheet.querySelector('[data-coop-inventory]'), items.join(', '));
            sheet.dataset.down = String(hp.dead);
            sheet.dataset.character = player.hero;
            sheet.dataset.x = player.point.x.toFixed(2);
            sheet.dataset.y = player.point.y.toFixed(2);
            sheet.dataset.shots = String(player.combat.state.shots);
        });
        canvas.dataset.room = String(party.room);
        canvas.dataset.phase = party.phase;
        canvas.dataset.paused = String(paused);
    }
    function setPaused(value, message) {
        paused = value;
        keys.clear();
        clock.reset();
        previous = 0;
        for (const binding of bindings)
            binding.neutral = false;
        show(message);
    }
    function begin(event) {
        event.preventDefault();
        const pads = standardPads(), needed = padCount(), seats = Number(size.value);
        if (pads.length < needed)
            return;
        hasKeyboard = keyboard.checked;
        bindings = pads.slice(0, needed).map((pad, index) => ({
            index: pad.index, seat: index + Number(hasKeyboard), buttons: buttonsFor(pad), neutral: false
        }));
        party = new LocalCoop(new URLSearchParams(location.search).get('seed')?.slice(0, 80) ||
            crypto.getRandomValues(new Uint32Array(2)).join('-'), fields.slice(0, seats).map(field => field.value));
        root.style.setProperty('--coop-size', String(seats));
        sheets.forEach((sheet, index) => sheet.hidden = index >= seats);
        lobby.hidden = true;
        game.hidden = false;
        setPaused(false);
        canvas.focus();
        draw();
    }
    function resolvePads(pads) {
        const claimed = new Set(bindings.map(binding => binding.index));
        return bindings.map(binding => {
            const current = pads.find(pad => pad.index === binding.index);
            if (current)
                return current;
            const spare = paused ? pads.find(pad => !claimed.has(pad.index)) : undefined;
            if (!spare)
                return;
            claimed.add(spare.index);
            binding.index = spare.index;
            binding.neutral = false;
            binding.buttons = buttonsFor(spare);
            return spare;
        });
    }
    function update(ms) {
        requestAnimationFrame(update);
        const gamepads = standardPads();
        if (!party) {
            updateLobby(gamepads);
            return;
        }
        const pads = resolvePads(gamepads);
        if (pads.some(pad => !pad)) {
            if (!paused)
                setPaused(true, 'Gamepad disconnected. Reconnect it to resume.');
            return;
        }
        const inputs = party.players.map(() => IDLE);
        if (hasKeyboard)
            inputs[0] = readKeyboard();
        const pressed = pads.map(pad => buttonsFor(pad));
        if (!document.hidden && pressed.some((buttons, index) => buttons[2] && !bindings[index].buttons[2]))
            setPaused(!paused);
        bindings.forEach((binding, index) => {
            const pad = pads[index], [use, gift, menu] = pressed[index];
            if (!paused) {
                if (use && !binding.buttons[0])
                    party.use(binding.seat);
                if (gift && !binding.buttons[1])
                    party.gift(binding.seat);
            }
            binding.buttons = [use ?? false, gift ?? false, menu ?? false];
            const move = normalizeStick(pad.axes[0] ?? 0, pad.axes[1] ?? 0, 1, .16);
            const aim = normalizeStick(pad.axes[2] ?? 0, pad.axes[3] ?? 0, 1, .16);
            if (move.x === 0 && move.y === 0 && aim.x === 0 && aim.y === 0)
                binding.neutral = true;
            if (binding.neutral)
                inputs[binding.seat] = { ...IDLE, move, aim, firing: aim.x !== 0 || aim.y !== 0 };
        });
        if (!paused && !document.hidden) {
            clock.advance(previous ? Math.max(0, (ms - previous) / 1000) : 0, dt => party.step(dt, inputs));
            if (!reduced.matches)
                time = ms / 1000;
        }
        previous = ms;
        if (!paused)
            show();
        draw();
    }
    lobby.addEventListener('submit', begin);
    pause.addEventListener('click', () => {
        if (paused && resolvePads(standardPads()).some(pad => !pad)) {
            show('Reconnect the gamepads to resume.');
            return;
        }
        setPaused(!paused);
        canvas.focus();
    });
    again.addEventListener('click', () => {
        party = undefined;
        lobby.hidden = false;
        game.hidden = true;
        setPaused(false);
        fields[0].focus();
    });
    window.addEventListener('keydown', event => {
        if (!party || !KEYBOARD_CODES.has(event.code) || event.altKey || event.metaKey || event.ctrlKey || event.target instanceof HTMLSelectElement)
            return;
        event.preventDefault();
        if (event.code === 'Escape' && !event.repeat) {
            pause.click();
            return;
        }
        if (paused || !hasKeyboard)
            return;
        if (event.code === 'KeyE' && !event.repeat)
            party.use(0);
        else if (event.code === 'KeyG' && !event.repeat)
            party.gift(0);
        else
            keys.add(event.code);
    });
    window.addEventListener('keyup', event => keys.delete(event.code));
    window.addEventListener('blur', () => { if (party)
        setPaused(true); });
    document.addEventListener('visibilitychange', () => { if (party && document.hidden)
        setPaused(true); });
    requestAnimationFrame(update);
}
