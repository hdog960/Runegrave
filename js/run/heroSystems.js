import { CharacterTactics, REVENANT_SECONDS } from '../combat/characterTactics.js';
import { CHARACTER_CATALOG, grantCharacterProtection } from '../content/characters.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { MortalHearts } from '../health/mortalHearts.js';
import { isPositionFree, moveCircle, HERO_RADIUS } from '../physics/world.js';
import { FirstSoulInventory } from './firstSoul.js';
import { FRACTURED_HEROES, isFracturedHero } from './fracturedHeroes.js';
import { airborneWorld } from './transformations.js';
const STANDARD_REVIVAL = { units: 2, seconds: REVENANT_SECONDS };
export function createHeroSystems(character, seeded, arenaHearts, overrides = {}) {
    const identity = seeded ? character : 'wayfarer';
    const definition = CHARACTER_CATALOG[identity];
    const rules = seeded ? { ...(isFracturedHero(identity) ? FRACTURED_HEROES[identity].rules : {}), ...overrides } : {};
    const revival = rules.revival ?? (identity === 'runa' ? STANDARD_REVIVAL : false);
    if (revival !== false && (!Number.isSafeInteger(revival.units) || revival.units < 1 || revival.units > 24 ||
        !Number.isFinite(revival.seconds) || revival.seconds <= 0 || revival.seconds > 30))
        throw new RangeError('Invalid hero revival');
    const health = new MortalHearts(arenaHearts ?? definition.hearts, rules.recovery);
    grantCharacterProtection(definition, health);
    const inventory = new FirstSoulInventory(RELIC_REGISTRY, definition.profile, rules.relicCapacity);
    const tactics = new CharacterTactics(seeded ? definition.ability : undefined, revival === false ? 0 : revival.units);
    const movement = new HeroMovement(rules.travel === 'airborne' || (rules.travel !== 'ground' && identity === 'sigrun'), rules.twinBodies);
    return {
        definition, health, inventory, tactics, movement,
        revivalSeconds: revival === false ? 0 : revival.seconds,
        configureCombat(combat) { if (rules.releaseWindow)
            combat.setReleaseWindow(rules.releaseWindow); },
        restore(saved) {
            health.restore(saved.health);
            inventory.restore(saved.inventory);
            tactics.restore(saved.tactics);
        }
    };
}
export class HeroMovement {
    airborne;
    twin;
    resting;
    active = 'body';
    delay = 0;
    constructor(airborne, twin) {
        this.airborne = airborne;
        this.twin = twin;
        if (twin && (!Number.isFinite(twin.switchSeconds) || twin.switchSeconds <= 0 || twin.switchSeconds > 10))
            throw new RangeError('Invalid body-switch cooldown');
    }
    step(world, point, velocity, dt, flying = false) {
        this.delay = Math.max(0, this.delay - dt);
        return moveCircle(this.airborne || flying ? airborneWorld(world) : world, point, velocity, dt, HERO_RADIUS);
    }
    switchBodies(world, current) {
        if (!this.twin || !this.resting || this.delay > 0 || !isPositionFree(world, this.resting, HERO_RADIUS))
            return;
        const next = this.resting;
        this.resting = { ...current };
        this.active = this.active === 'body' ? 'echo' : 'body';
        this.delay = this.twin.switchSeconds;
        return { ...next };
    }
    reset(resting) {
        this.resting = this.twin && resting ? { ...resting } : undefined;
        this.active = 'body';
        this.delay = 0;
    }
    save() {
        if (this.resting)
            return { resting: { ...this.resting }, active: this.active, delay: this.delay };
    }
    restore(world, state) {
        if (!state) {
            this.reset();
            return true;
        }
        if (!this.twin || !(state.active === 'body' || state.active === 'echo') || !Number.isFinite(state.delay) || state.delay < 0 ||
            state.delay > this.twin.switchSeconds || ![state.resting.x, state.resting.y].every(Number.isFinite) ||
            !isPositionFree(world, state.resting, HERO_RADIUS))
            return false;
        this.resting = { ...state.resting };
        this.active = state.active;
        this.delay = state.delay;
        return true;
    }
}
