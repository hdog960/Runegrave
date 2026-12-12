import { FINAL_ENEMIES } from '../content/finalEnemies.js';
const preference = 'runegrave-enemy-cues';
const tones = ['sine', 'triangle', 'square'];
const cues = new Map(Object.entries(FINAL_ENEMIES).map(([id, foe], index) => [
    id, { frequency: 160 + index * 13, shape: tones[index % tones.length], fall: foe.action === 'counter' ? .72 : foe.action === 'sweep' ? 1.29 : .87 }
]));
export function enemyCue(id) { return id ? cues.get(id) : undefined; }
export function installEnemyCues(toggle) {
    let audio, last = -1;
    const seen = new WeakMap();
    if (toggle) {
        try {
            toggle.checked = localStorage.getItem(preference) === 'on';
        }
        catch { /* Storage is optional. */ }
    }
    const unlock = () => {
        if (!toggle?.checked || typeof AudioContext === 'undefined')
            return;
        try {
            audio ??= new AudioContext();
            if (audio.state === 'suspended')
                void audio.resume().catch(() => { });
        }
        catch { /* The device can still use the onscreen warning. */ }
    };
    toggle?.addEventListener('change', () => {
        try {
            localStorage.setItem(preference, toggle.checked ? 'on' : 'off');
        }
        catch { /* Use the control for this session. */ }
        if (toggle.checked)
            unlock();
    });
    // A stored Sound setting can resume after the browser receives a new gesture.
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
    return (enemies) => {
        if (!toggle?.checked || audio?.state !== 'running')
            return;
        const now = audio.currentTime;
        for (const enemy of enemies) {
            const cue = enemyCue(enemy.variant);
            if (!cue)
                continue;
            if (!enemy.alive || enemy.state !== 'warning') {
                seen.delete(enemy);
                continue;
            }
            const beat = enemy.variantUses ?? 0;
            if (seen.get(enemy) === beat)
                continue;
            seen.set(enemy, beat);
            if (now - last < .08)
                continue;
            last = now;
            const sound = audio.createOscillator(), gain = audio.createGain();
            sound.type = cue.shape;
            sound.frequency.setValueAtTime(cue.frequency, now);
            sound.frequency.exponentialRampToValueAtTime(cue.frequency * cue.fall, now + .11);
            gain.gain.setValueAtTime(.001, now);
            gain.gain.exponentialRampToValueAtTime(.028, now + .018);
            gain.gain.exponentialRampToValueAtTime(.001, now + .12);
            sound.connect(gain);
            gain.connect(audio.destination);
            sound.start(now);
            sound.stop(now + .13);
            sound.onended = () => { sound.disconnect(); gain.disconnect(); };
        }
    };
}
