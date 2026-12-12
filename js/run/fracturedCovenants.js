import { withinRuneBlast } from '../combat/runeBomb.js';
export const PACK_RECOVERY = .9;
const PACK_STRIKES = [.25, .55];
export const PACK_CHARGE_SECONDS = .7;
export const PACK_RANGE = 164;
export class WolfPack {
    target;
    elapsed = 0;
    recovery = 0;
    get attacking() { return this.target !== undefined; }
    get readout() { return this.target ? 'PACK HUNTING' : this.recovery > 0 ? 'PACK RETURNING' : 'PACK READY'; }
    get progress() { return this.elapsed / PACK_CHARGE_SECONDS; }
    command(actor, aim, world, encounter) {
        if (this.attacking) {
            this.returnToHero();
            return true;
        }
        if (this.recovery > 0)
            return false;
        let best = .68;
        for (const foe of encounter.enemies) {
            if (!foe.alive || foe.state === 'hidden' || !withinRuneBlast(world, actor, foe, PACK_RANGE))
                continue;
            const dx = foe.x - actor.x, dy = foe.y - actor.y;
            const distance = Math.hypot(dx, dy);
            const score = (dx * aim.x + dy * aim.y) / Math.max(1, distance) - distance / 1200;
            if (score > best) {
                best = score;
                this.target = foe.id;
            }
        }
        return this.attacking;
    }
    quarry(encounter) {
        return this.target === undefined ? undefined : encounter?.enemies.find(foe => foe.id === this.target && foe.alive && foe.state !== 'hidden');
    }
    step(dt, actor, world, encounter) {
        this.recovery = Math.max(0, this.recovery - dt);
        if (!this.attacking)
            return;
        const target = this.quarry(encounter);
        if (!target || encounter?.snapshot.phase !== 'locked') {
            this.returnToHero();
            return;
        }
        const before = this.elapsed;
        this.elapsed += dt;
        for (const strike of PACK_STRIKES) {
            if (before < strike && this.elapsed >= strike && withinRuneBlast(world, actor, target, PACK_RANGE)) {
                const ignored = new Set(encounter.enemies.filter(foe => foe !== target).map(foe => foe.id));
                encounter.hitAt(target, 0, 2.7, { x: Math.sign(target.x - actor.x), y: 0 }, [{ element: 'bleed', stacks: 1 }], ignored);
            }
        }
        if (!target.alive || this.elapsed >= PACK_CHARGE_SECONDS)
            this.returnToHero();
    }
    returnToHero() {
        if (this.attacking)
            this.recovery = PACK_RECOVERY;
        this.target = undefined;
        this.elapsed = 0;
    }
    save() { return { target: this.target, elapsed: this.elapsed, recovery: this.recovery }; }
    restore(saved) {
        this.target = saved?.target;
        this.elapsed = saved?.elapsed ?? 0;
        this.recovery = saved?.recovery ?? 0;
    }
}
export const IVAR_TERMS = [
    { cost: 1, seconds: 24, protection: 1 },
    { cost: 2, seconds: 19, protection: 2 },
    { cost: 3, seconds: 14, protection: 3 }
];
export class IronCovenant {
    pledges = 0;
    kept = 0;
    debt;
    get offer() { return this.debt ? undefined : IVAR_TERMS[this.pledges]; }
    get damage() { return this.kept * .35; }
    get readout() {
        if (this.debt) {
            if (this.debt.hits === undefined)
                return 'OATH AWAITS BATTLE';
            const { seconds } = IVAR_TERMS[this.pledges - 1];
            return `OATH · ${Math.max(0, Math.ceil(seconds - this.debt.seconds))}s`;
        }
        return this.offer ? `OATH ${this.pledges + 1} READY` : `${this.kept}/3 OATHS KEPT`;
    }
    pledge(health) {
        const offer = this.offer;
        if (!offer || !health.offerMortalHearts(offer.cost))
            return false;
        this.pledges++;
        this.debt = { seconds: 0 };
        return true;
    }
    startBattle(hits) {
        if (this.debt && this.debt.hits === undefined)
            this.debt.hits = hits;
    }
    step(dt) {
        if (this.debt?.hits !== undefined) {
            const { seconds } = IVAR_TERMS[this.pledges - 1];
            this.debt.seconds = Math.min(seconds + 1, this.debt.seconds + dt);
        }
    }
    settle(health) {
        if (this.debt?.hits === undefined)
            return;
        const terms = IVAR_TERMS[this.pledges - 1];
        const fulfilled = this.debt.hits === health.state.hits && this.debt.seconds <= terms.seconds;
        this.debt = undefined;
        if (!fulfilled)
            return 'broken';
        this.kept++;
        health.grantProtection('bone', terms.protection);
        return 'kept';
    }
    save() { return { pledges: this.pledges, kept: this.kept, debt: this.debt && { ...this.debt } }; }
    restore(saved) {
        this.pledges = saved?.pledges ?? 0;
        this.kept = saved?.kept ?? 0;
        this.debt = saved?.debt ? { ...saved.debt } : undefined;
    }
}
