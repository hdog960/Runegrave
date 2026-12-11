export const FOCUS_SECONDS = .42;
export const GUARD_COOLDOWN = 2.6;
const fresh = () => ({ focus: 0, guardCooldown: 0, counter: false });
export class CharacterTactics {
    ability;
    state = fresh();
    constructor(ability) {
        this.ability = ability;
    }
    step(dt, moving) {
        if (this.ability === 'focus')
            this.state.focus = moving ? 0 : Math.min(FOCUS_SECONDS, this.state.focus + dt);
        if (this.ability === 'guard')
            this.state.guardCooldown = Math.max(0, this.state.guardCooldown - dt);
    }
    boost(moving) {
        if (this.ability === 'stride' && moving)
            return 1.15;
        if (this.ability === 'focus' && this.state.focus >= FOCUS_SECONDS)
            return 2;
        if (this.ability === 'guard' && this.state.counter)
            return 1.5;
        return 1;
    }
    fired() {
        if (this.ability === 'focus' && this.state.focus >= FOCUS_SECONDS)
            this.state.focus = 0;
        if (this.ability === 'guard')
            this.state.counter = false;
    }
    guard(actor, aim, source, firing) {
        if (this.ability !== 'guard' || firing || this.state.guardCooldown > 0)
            return false;
        const dx = source.x - actor.x, dy = source.y - actor.y;
        const length = Math.hypot(dx, dy) * Math.hypot(aim.x, aim.y);
        if (length < 1e-8 || (dx * aim.x + dy * aim.y) / length < Math.SQRT1_2)
            return false;
        this.state.guardCooldown = GUARD_COOLDOWN;
        this.state.counter = true;
        return true;
    }
    roomCleared(health) {
        if (this.ability === 'hearth')
            health.heal(1);
    }
    get readout() {
        if (this.ability === 'hearth')
            return 'HEARTH MENDING';
        if (this.ability === 'focus')
            return this.state.focus >= FOCUS_SECONDS ? 'SHOT FOCUSED' : 'STAND TO FOCUS';
        if (this.ability === 'guard')
            return this.state.counter ? 'COUNTER READY' : this.state.guardCooldown > 0 ? 'SHIELD RECOVERING' : 'SHIELD READY';
        if (this.ability === 'stride')
            return 'STRIDE POWER';
        return 'FATEBREAKER';
    }
    exportSave() { return { ...this.state }; }
    restore(state) { this.state = state ? { ...state } : fresh(); }
}
