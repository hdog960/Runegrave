export const FOCUS_SECONDS = .42;
export const GUARD_COOLDOWN = 2.6;
export const FRENZY_SECONDS = 5.5;
export const FRENZY_CAP = 3;
export const BERSERK_CAP = 4;
export const SURGE_SECONDS = .57;
export const HUNT_SECONDS = 3.5;
export const STORM_SHOTS = 3;
export const SHIELD_REFLECT_SECONDS = .42;
const SHIELD_ARC_COS = Math.cos(44 * Math.PI / 180);
export const REVENANT_SECONDS = 6;
const fresh = () => ({ focus: 0, guardCooldown: 0, counter: false, rage: 0, rageTime: 0, mirrorShots: 0, woundedRoom: false, huntTime: 0,
    boneClears: 0, dusk: false, revivalUsed: false, stormShots: 0, shieldRaised: false, shieldRecovery: 0, surge: 0 });
export class CharacterTactics {
    ability;
    revivalUnits;
    state = fresh();
    constructor(ability, revivalUnits = ability === 'revenant' ? 2 : 0) {
        this.ability = ability;
        this.revivalUnits = revivalUnits;
    }
    step(dt, moving) {
        if (this.ability === 'focus')
            this.state.focus = moving ? 0 : Math.min(FOCUS_SECONDS, this.state.focus + dt);
        if (this.ability === 'guard')
            this.state.guardCooldown = Math.max(0, this.state.guardCooldown - dt);
        if (this.state.surge > 0) {
            this.state.surge = Math.max(0, this.state.surge - dt);
            if (this.state.surge === 0)
                this.state.rage = Math.min(2, this.state.rage);
        }
        if (this.state.shieldRecovery > 0)
            this.state.shieldRecovery = Math.max(0, this.state.shieldRecovery - dt);
        if (this.state.huntTime > 0)
            this.state.huntTime = Math.max(0, this.state.huntTime - dt);
        if (this.state.rageTime > 0) {
            this.state.rageTime = Math.max(0, this.state.rageTime - dt);
            if (this.state.rageTime === 0)
                this.state.rage = 0;
        }
    }
    boost(moving) {
        if (this.ability === 'mirror' && this.state.mirrorShots === 2)
            return 1.7;
        if (this.ability === 'hunt' && this.state.huntTime > 0)
            return 1.35;
        if (this.ability === 'stormcall' && this.state.stormShots > 0)
            return 1.55;
        if (this.ability === 'stride' && moving)
            return 1.15;
        if (this.ability === 'focus' && this.state.focus >= FOCUS_SECONDS)
            return 2;
        if (this.ability === 'guard' && this.state.counter)
            return 1.5;
        if (this.ability === 'frenzy')
            return 1 + this.state.rage * .22;
        if (this.ability === 'berserk')
            return 1 + this.state.rage * .32;
        return 1;
    }
    fired() {
        if (this.ability === 'mirror')
            this.state.mirrorShots = (this.state.mirrorShots + 1) % 3;
        if (this.state.stormShots > 0)
            this.state.stormShots--;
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
    get shieldRaised() { return this.state.shieldRaised; }
    switchShield() {
        if (this.ability === 'shieldhand')
            this.state.shieldRaised = !this.state.shieldRaised;
    }
    shieldContact(actor, aim, source, projectile) {
        if (!this.state.shieldRaised)
            return;
        const dx = source.x - actor.x, dy = source.y - actor.y;
        const length = Math.hypot(dx, dy) * Math.hypot(aim.x, aim.y);
        if (length < 1e-8 || (dx * aim.x + dy * aim.y) / length < SHIELD_ARC_COS)
            return;
        if (!projectile || this.state.shieldRecovery > 0)
            return 'block';
        this.state.shieldRecovery = SHIELD_REFLECT_SECONDS;
        return 'reflect';
    }
    wounded() {
        if (this.ability === 'forgefire')
            this.state.woundedRoom = true;
        if (this.ability !== 'frenzy' && this.ability !== 'berserk')
            return;
        const limit = this.ability === 'berserk' ? BERSERK_CAP : FRENZY_CAP;
        const before = this.state.rage;
        this.state.rage = Math.min(limit, before + 1);
        if (this.ability === 'berserk' && before < limit && this.state.rage === limit)
            this.state.surge = SURGE_SECONDS;
        this.state.rageTime = FRENZY_SECONDS;
    }
    roomStarted() { this.state.woundedRoom = false; }
    roomCleared(health) {
        if (this.ability === 'hearth')
            health.heal(1);
        if (this.ability === 'forgefire' && !this.state.woundedRoom)
            health.grantProtection('spirit', 1);
        if (this.ability === 'bulwark') {
            this.state.boneClears = (this.state.boneClears + 1) % 3;
            if (this.state.boneClears === 0)
                health.grantProtection('bone', 2);
        }
        if (this.ability === 'twilight')
            this.state.dusk = !this.state.dusk;
    }
    felledHostile() { if (this.ability === 'hunt')
        this.state.huntTime = HUNT_SECONDS; }
    get surging() { return this.state.surge > 0; }
    get movementFactor() { return this.surging ? 1.34 : this.state.huntTime > 0 ? 1.22 : 1; }
    get twilightElement() {
        if (this.ability === 'twilight')
            return this.state.dusk ? 'spectral' : 'fire';
    }
    awakenStorm() { if (this.ability === 'stormcall')
        this.state.stormShots = STORM_SHOTS; }
    revive(health) {
        if (!this.revivalUnits || this.state.revivalUsed || !health.revive(this.revivalUnits))
            return false;
        this.state.revivalUsed = true;
        return true;
    }
    get readout() {
        if (this.ability === 'hearth')
            return 'HEARTH MENDING';
        if (this.ability === 'fusion')
            return 'FIVE RELIC SLOTS';
        if (this.ability === 'hearthprice')
            return 'RITUAL MENDING ONLY';
        if (this.ability === 'berserk')
            return this.surging ? 'FRENZY SURGE' : `FRENZY ${this.state.rage}/${BERSERK_CAP}`;
        if (this.ability === 'shadowbody')
            return 'SHADOW BODY';
        if (this.ability === 'precision')
            return 'HOLD AIM TO CHARGE';
        if (this.ability === 'shieldhand')
            return this.state.shieldRaised ? 'SHIELD RAISED' : 'SHIELD LOWERED';
        if (this.ability === 'focus')
            return this.state.focus >= FOCUS_SECONDS ? 'SHOT FOCUSED' : 'STAND TO FOCUS';
        if (this.ability === 'guard')
            return this.state.counter ? 'COUNTER READY' : this.state.guardCooldown > 0 ? 'SHIELD RECOVERING' : 'SHIELD READY';
        if (this.ability === 'stride')
            return 'STRIDE POWER';
        if (this.ability === 'foresight')
            return 'FORESIGHT';
        if (this.ability === 'flight')
            return 'SPECTRAL FLIGHT';
        if (this.ability === 'frenzy')
            return this.state.rage ? `FRENZY ${this.state.rage}/${FRENZY_CAP}` : 'FRENZY READY';
        if (this.ability === 'shade')
            return 'SPECTRAL RETURN';
        if (this.ability === 'runeforge')
            return 'TEMPER AT A MERCHANT';
        if (this.ability === 'oracle')
            return 'ORACLE SEEKING';
        if (this.ability === 'mirror')
            return this.state.mirrorShots === 2 ? 'MIRROR SHOT READY' : `MIRROR SHOT ${this.state.mirrorShots + 1}/3`;
        if (this.ability === 'forgefire')
            return this.state.woundedRoom ? 'FORGE VOW BROKEN' : 'UNHARMED · SPIRIT ON CLEAR';
        if (this.ability === 'hunt')
            return this.state.huntTime > 0 ? 'HUNT ACTIVE' : 'HUNT READY';
        if (this.ability === 'bulwark')
            return `BONE HEART IN ${3 - this.state.boneClears} CLEAR${this.state.boneClears === 2 ? '' : 'S'}`;
        if (this.ability === 'twilight')
            return this.state.dusk ? 'DUSK · SPECTRAL' : 'DAGR · FIRE';
        if (this.ability === 'revenant')
            return this.state.revivalUsed ? 'REVIVAL SPENT' : 'REVIVAL READY';
        if (this.ability === 'stormcall')
            return this.state.stormShots ? `STORM SHOTS ${this.state.stormShots}` : 'STORM CALL';
        return 'FATEBREAKER';
    }
    exportSave() {
        const { focus, guardCooldown, counter, rage, rageTime, mirrorShots, woundedRoom, huntTime, boneClears, dusk, revivalUsed, stormShots, shieldRaised, shieldRecovery, surge } = this.state;
        return { focus, guardCooldown, counter, rage, rageTime, mirrorShots: mirrorShots || undefined, woundedRoom: woundedRoom || undefined,
            huntTime: huntTime || undefined, boneClears: boneClears || undefined, dusk: dusk || undefined, revivalUsed: revivalUsed || undefined,
            stormShots: stormShots || undefined, shieldRaised: shieldRaised || undefined, shieldRecovery: shieldRecovery || undefined, surge: surge || undefined };
    }
    restore(state) {
        if (!state) {
            this.state = fresh();
            return;
        }
        const { focus, guardCooldown, counter, rage = 0, rageTime = 0, mirrorShots = 0, woundedRoom = false, huntTime = 0, boneClears = 0, dusk = false, revivalUsed = false, stormShots = 0, shieldRaised = false, shieldRecovery = 0, surge = 0 } = state;
        this.state = { focus, guardCooldown, counter, rage, rageTime, mirrorShots, woundedRoom, huntTime, boneClears, dusk, revivalUsed, stormShots, shieldRaised, shieldRecovery, surge };
    }
}
