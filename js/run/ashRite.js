export const ASH_RITE_COST = 2;
export const ASH_RITE_SECONDS = 3.25;
export const TWIN_LIGHT_SWITCH_SECONDS = .44;
export class AshRite {
    state;
    get ready() { return this.state === undefined; }
    get readout() { return this.state === 'bound' ? 'ASH RITE BOUND' : this.state === 'spent' ? 'ASH RITE SPENT' : 'ASH RITE READY'; }
    arm(health) {
        if (!this.ready || !health.offerMortalHearts(ASH_RITE_COST))
            return false;
        this.state = 'bound';
        return true;
    }
    revive(health) {
        if (this.state !== 'bound' || !health.revive(3))
            return false;
        this.state = 'spent';
        return true;
    }
    save() { return this.state; }
    restore(saved) { this.state = saved; }
}
