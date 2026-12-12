const dpad = ['up', 'down', 'left', 'right'];
export function installStandardGamepad(controls, onAction) {
    if (!navigator.getGamepads)
        return;
    const hints = document.querySelectorAll('[data-gamepad-guide]');
    const supported = (pad) => !!pad?.connected && pad.mapping === 'standard' && pad.axes.length >= 4;
    let index;
    let previous;
    let frame = 0;
    function poll() {
        frame = 0;
        if (document.hidden)
            return;
        let pads = [];
        try {
            pads = navigator.getGamepads();
        }
        catch { /* The Gamepad API may be disabled in embedded pages. */ }
        const current = index === undefined ? undefined : pads[index];
        const pad = supported(current) ? current : pads.find(supported);
        if (index !== pad?.index) {
            if (index !== undefined)
                controls.pauseForInterruption();
            index = pad?.index;
            previous = undefined;
            controls.setGamepadAxes();
            controls.setGamepadConnected(Boolean(pad));
            hints.forEach(hint => { hint.hidden = !pad; });
        }
        if (!pad)
            return;
        schedule();
        if (!controls.gamepadAvailable) {
            previous = undefined;
            controls.setGamepadAxes();
            return;
        }
        controls.setGamepadAxes(pad.axes);
        const before = previous;
        previous = pad.buttons.map(button => button.pressed);
        if (!before)
            return;
        const pressed = (button) => previous?.[button] && !before[button];
        const direction = dpad.find((_, offset) => pressed(12 + offset));
        if (pressed(9))
            controls.gamepadMenu('pause');
        else if (direction)
            controls.gamepadMenu(direction);
        else if (pressed(0)) {
            if (!controls.gamepadMenu('accept'))
                onAction('use');
        }
        else if (pressed(1)) {
            if (!controls.gamepadMenu('back'))
                onAction('item');
        }
        else if ((pressed(2) || pressed(3)) && !controls.snapshot.paused)
            onAction(pressed(2) ? 'bomb' : 'relic');
    }
    function schedule() { if (!frame && !document.hidden)
        frame = requestAnimationFrame(poll); }
    function suspend() {
        if (frame)
            cancelAnimationFrame(frame);
        frame = 0;
        previous = undefined;
    }
    window.addEventListener('gamepadconnected', schedule);
    window.addEventListener('gamepaddisconnected', schedule);
    window.addEventListener('focus', schedule);
    window.addEventListener('pageshow', schedule);
    window.addEventListener('blur', suspend);
    window.addEventListener('pagehide', suspend);
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        suspend();
    else
        schedule(); });
    schedule();
}
