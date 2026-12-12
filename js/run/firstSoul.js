/** RUNEGRAVE v0.09: 25 authored, mechanically distinct first-soul encounter
 * configurations. This is a curated connected route, NOT a v0.10 floor-graph generator.
 */
import { rngStream } from '../core/rng.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { isSimpleRelic, applyRelicRewards, relicCombatProfile } from './relicEffects.js';
import { compileProjectileRules } from '../combat/projectileRules.js';
import { activeTransformations } from './transformations.js';
import { activeRelicSynergies } from './relicSynergies.js';
const FAMILIES = [
    { title: 'ASHEN THRESHOLD', family: 'ASH', rune: 'ᚨ', accent: '#c79068' },
    { title: 'COLD IRON VAULT', family: 'IRON', rune: 'ᛏ', accent: '#b6b1a0' },
    { title: 'WHISPERING ROOTS', family: 'ROOT', rune: 'ᛉ', accent: '#78b5a2' },
    { title: 'WRAITH LANTERN', family: 'SPIRIT', rune: 'ᚹ', accent: '#9fa6e9' },
    { title: 'FATE-KNOT HALL', family: 'FATE', rune: 'ᛟ', accent: '#d0ba7a' }
];
/** Every configuration has distinct enemy composition, wave count or strength. */
const PLANS = [
    [['draugr']], [['wisp']], [['archer']], [['draugr', 'wisp']], [['draugr', 'archer']],
    [['charger']], [['sentinel']], [['shade']], [['charger', 'draugr']], [['sentinel', 'archer']],
    [['wisp', 'shade']], [['draugr', 'sentinel']], [['archer', 'wisp']], [['charger', 'shade']], [['archer', 'shade']],
    [['draugr', 'wisp', 'archer']], [['charger', 'sentinel']], [['wisp', 'sentinel']], [['shade', 'sentinel']], [['charger', 'archer']],
    [['draugr', 'charger'], ['wisp']], [['archer', 'shade'], ['sentinel']], [['wisp', 'draugr'], ['charger']],
    [['sentinel', 'wisp'], ['archer']], [['shade', 'charger'], ['draugr', 'wisp']]
];
export const FIRST_SOUL_ROOMS = Object.freeze(PLANS.map((waves, index) => {
    const family = FAMILIES[Math.floor(index / 5)];
    return Object.freeze({ id: `fs-${String(index + 1).padStart(2, '0')}`, title: `${family.title} · ${index % 5 + 1}`, family: family.family, rune: family.rune, accent: family.accent, waves, strength: 1 + Math.floor(index / 10) });
}));
export const FIRST_SOUL_CHAMBERS = 8;
/** Deterministically choose eight different rooms from the 25 authored configurations.
 * The boss remains a ninth, fixed terminal encounter. Different run seeds expose
 * the remaining curated configurations without claiming v0.10 graph generation.
 */
export function createFirstSoulRoute(seed) {
    if (!seed || seed.length > 160)
        throw new Error('First-soul route requires a bounded seed');
    const rng = rngStream(seed, 'first-soul-chambers');
    const choices = [...FIRST_SOUL_ROOMS];
    for (let i = choices.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return Object.freeze(choices.slice(0, FIRST_SOUL_CHAMBERS));
}
export function encounterPlan(room, rank) {
    return { id: room.id, waves: room.waves, strength: room.strength, rank };
}
export const FIRST_SOUL_RELICS = RELIC_REGISTRY.forPool('first-soul');
export class FirstSoulInventory {
    registry;
    baseProfile;
    capacity;
    owned = new Set();
    silver = 0;
    reflection;
    healed = 0;
    generation = Infinity;
    constructor(registry = RELIC_REGISTRY, baseProfile, capacity = registry.items.length) {
        this.registry = registry;
        this.baseProfile = baseProfile;
        this.capacity = capacity;
        if (!Number.isSafeInteger(capacity) || capacity < 0 || capacity > registry.items.length)
            throw new RangeError('Invalid relic capacity');
    }
    setGeneration(generation) { this.generation = generation; }
    get state() { return { silver: this.silver, heartsRestored: this.healed, relics: [...this.owned], ...(this.reflection ? { reflection: this.reflection } : {}) }; }
    has(id) { return this.owned.has(id); }
    countsAgainstCapacity(id) {
        const pools = this.registry.require(id).pools;
        return !pools.includes('celestial-quest') && !pools.includes('artifact-archive') && !pools.includes('thread-artifact');
    }
    get hasRelicSpace() {
        return this.owned.size < this.capacity || [...this.owned].filter(id => this.countsAgainstCapacity(id)).length < this.capacity;
    }
    canAcquire(id) {
        return !this.owned.has(id) && (!this.countsAgainstCapacity(id) || this.hasRelicSpace);
    }
    get relics() {
        const items = [...this.owned].map(id => this.registry.require(id));
        if (this.reflection)
            items.push(this.registry.require(this.reflection));
        return items;
    }
    recast(from, to) {
        if (from === this.reflection || !this.has(from) || this.has(to) ||
            !isSimpleRelic(this.registry.require(from)) || !isSimpleRelic(this.registry.require(to)))
            return false;
        const items = [...this.owned].map(id => id === from ? to : id);
        this.owned.clear();
        for (const id of items)
            this.owned.add(id);
        return true;
    }
    fuse(components, result, health) {
        const [one, two] = components;
        const item = this.registry.require(result);
        if (one === two || this.has(result) || !item.pools.includes('fractured-craft') ||
            components.some(id => id === this.reflection || !this.has(id)))
            return false;
        this.owned.delete(one);
        this.owned.delete(two);
        return this.acquire(result, health);
    }
    reflect(id) {
        if (this.reflection || !this.has(id) || !isSimpleRelic(this.registry.require(id)))
            return false;
        this.reflection = id;
        return true;
    }
    acquire(id, health) {
        const item = this.registry.require(id);
        if (!this.canAcquire(id))
            return false;
        this.owned.add(id);
        const reward = applyRelicRewards(item.hooks.filter(hook => hook.event === 'acquire'), health);
        this.healed += reward.healed;
        this.silver += reward.silver;
        return true;
    }
    collectSilver(base) {
        if (!Number.isSafeInteger(base) || base < 1 || base > 100)
            throw new RangeError('Invalid silver pickup');
        const bonus = this.relics.flatMap(item => item.hooks).filter(hook => hook.event === 'collect-silver')
            .reduce((sum, hook) => sum + hook.amount, 0);
        const gained = base + bonus + (this.transformations().includes('ferryman') ? 1 : 0);
        this.silver += gained;
        return gained;
    }
    giveRelic(id, recipient) {
        if (recipient === this || this.reflection === id || !this.has(id) || !recipient.canAcquire(id))
            return false;
        this.owned.delete(id);
        recipient.owned.add(id);
        return true;
    }
    spendSilver(amount) {
        if (!Number.isSafeInteger(amount) || amount < 1)
            throw new RangeError('Invalid silver cost');
        if (this.silver < amount)
            return false;
        this.silver -= amount;
        return true;
    }
    awardSilver(amount) {
        if (!Number.isSafeInteger(amount) || amount < 1)
            throw new RangeError('Invalid silver payout');
        this.silver += amount;
    }
    synergyRewards(event) {
        return this.synergies().flatMap(pair => pair.hooks ?? []).filter(hook => hook.event === event);
    }
    rewardEvent(event, health) {
        const hooks = this.relics.flatMap(relic => relic.hooks).filter((hook) => hook.event === event);
        const forms = this.transformations();
        if (event === 'chest-open' && forms.includes('hoardwright'))
            hooks.push({ event, effect: 'golden', amount: 1 });
        if (event === 'prop-break' && forms.includes('furnaceheart'))
            hooks.push({ event, effect: 'spirit', amount: 1 });
        const reward = applyRelicRewards([...hooks, ...this.synergyRewards(event)], health);
        this.healed += reward.healed;
        this.silver += reward.silver;
    }
    roomCleared(health) {
        const hooks = this.relics.flatMap(item => item.hooks).filter(hook => hook.event === 'room-clear');
        const forms = this.transformations();
        if (forms.includes('rootkeeper'))
            hooks.push({ event: 'room-clear', effect: 'heal', amount: 1 });
        const reward = applyRelicRewards([...hooks, ...this.synergyRewards('room-clear')], health);
        this.healed += reward.healed;
        this.silver += reward.silver;
        if (forms.includes('runic'))
            health.grantProtection('bone', 1);
        if (forms.includes('gilded'))
            health.grantProtection('golden', 1);
        if (forms.includes('oathkeeper'))
            health.grantProtection('oath', 1);
        if (forms.includes('dawnward'))
            health.grantProtection('spirit', 1);
    }
    profile() {
        return relicCombatProfile(this.relics, this.baseProfile, this.synergies().flatMap(pair => pair.modifiers ?? []));
    }
    infusions() {
        const elements = [...this.relics.flatMap(relic => relic.infusions ?? []), ...this.synergies().flatMap(pair => pair.infusions ?? [])];
        const forms = this.transformations();
        if (forms.includes('frostblood'))
            elements.push({ element: 'ice', stacks: 1 });
        if (forms.includes('ferryman'))
            elements.push({ element: 'spectral', stacks: 1 });
        if (forms.includes('stormstride'))
            elements.push({ element: 'lightning', stacks: 1 });
        if (forms.includes('dawnward'))
            elements.push({ element: 'charm', stacks: 1 });
        if (forms.includes('furnaceheart'))
            elements.push({ element: 'fire', stacks: 1 });
        return elements;
    }
    projectileRules(extra = []) {
        const runes = [...extra, ...this.relics.flatMap(relic => relic.projectiles ?? []), ...this.synergies().flatMap(pair => pair.projectiles ?? [])];
        const forms = this.transformations();
        if (forms.includes('allseeing'))
            runes.push({ kind: 'homing', amount: 1 });
        if (forms.includes('ironchorus'))
            runes.push({ kind: 'pierce', amount: 1 }, { kind: 'bounce', amount: 1 });
        if (forms.includes('moonstep'))
            runes.push({ kind: 'orbit', amount: 1 }, { kind: 'homing', amount: 1 });
        if (forms.includes('furnaceheart'))
            runes.push({ kind: 'burst', amount: 1 });
        return compileProjectileRules(runes);
    }
    synergies() { return activeRelicSynergies(this.owned); }
    transformations() { return activeTransformations(this.relics, this.generation); }
    economy(effect) {
        const formDiscount = effect === 'discount' && this.transformations().includes('hoardwright') ? 2 : 0;
        return Math.min(8, this.relics.reduce((total, relic) => total + (relic.economy?.[effect] ?? 0), formDiscount));
    }
    familiars() { return this.relics.flatMap(relic => relic.familiar ? [relic.familiar] : []); }
    restore({ silver, heartsRestored, relics, reflection }) {
        if (!Number.isSafeInteger(silver) || silver < 0 || !Number.isSafeInteger(heartsRestored) || heartsRestored < 0 ||
            !Array.isArray(relics) || relics.length > this.registry.items.length || new Set(relics).size !== relics.length ||
            relics.some(id => !this.registry.get(id)) || relics.filter(id => this.countsAgainstCapacity(id)).length > this.capacity || reflection !== undefined && (!relics.includes(reflection) ||
            !isSimpleRelic(this.registry.require(reflection))))
            throw new RangeError('Invalid saved inventory');
        this.owned.clear();
        for (const id of relics)
            this.owned.add(id);
        this.silver = silver;
        this.healed = heartsRestored;
        this.reflection = reflection;
    }
    reset() { this.owned.clear(); this.silver = 0; this.healed = 0; this.reflection = undefined; }
}
