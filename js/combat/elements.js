export const ELEMENTS = ['fire', 'poison', 'ice', 'bleed', 'lightning', 'charm', 'spectral'];
export const ELEMENT_RULES = {
    fire: { duration: 2.2, cap: 3, interval: .46, damage: .65, color: '#f0a15f', rune: 'ᚲ' },
    poison: { duration: 3.5, cap: 3, interval: .72, damage: .55, color: '#b7d38a', rune: 'ᚾ' },
    ice: { duration: 1.8, cap: 3, interval: 0, damage: 0, color: '#98d6f1', rune: 'ᛁ' },
    bleed: { duration: 2.7, cap: 3, interval: .58, damage: .72, color: '#e79a9e', rune: 'ᚦ' },
    lightning: { duration: .72, cap: 1, interval: 0, damage: 0, color: '#f5db96', rune: 'ᛊ' },
    charm: { duration: .65, cap: 1, interval: 0, damage: 0, color: '#e7b5e7', rune: 'ᚹ' },
    spectral: { duration: 2.6, cap: 2, interval: 0, damage: 0, color: '#b8b5f5', rune: 'ᛟ' }
};
const REACTION_COOLDOWN = 1.1;
const CHARM_RECOVERY = .85;
const RESISTANCE = {
    'ash-hound': { fire: .5, ice: 1.25 }, 'ember-spitter': { fire: .42 }, 'ash-siphon': { poison: .67 },
    'rime-moth': { ice: .5 }, 'rime-bell': { ice: .4, lightning: 1.25 }, 'shard-husk': { bleed: .55 },
    'husk-shard': { bleed: .55 }, 'bone-stalker': { bleed: .5, spectral: 1.25 }, 'ash-vowguard': { fire: .58 },
    'cinder-jarl': { fire: .45, ice: 1.2 }, 'barrow-bell': { bleed: .55, lightning: 1.2 }, wisp: { spectral: 1.25 },
    'frost-wolf': { ice: .45, fire: 1.25 }, 'icicle-sower': { ice: .38 }, 'mist-binder': { ice: .65, lightning: 1.25 },
    'rime-thegn': { ice: .36, fire: 1.2 }, 'mist-idol': { ice: .42, lightning: 1.25 },
    'tongs-construct': { bleed: .5, lightning: 1.25 }, 'slag-sprite': { fire: .42, ice: 1.2 }, 'anvil-hauler': { bleed: .5 }, 'iron-hound': { bleed: .5, lightning: 1.25 }
};
export const isElement = (value) => typeof value === 'string' && Object.hasOwn(ELEMENT_RULES, value);
export const createElementalState = () => ({ effects: {}, reactionCooldown: 0 });
const active = (effect) => (effect?.remaining ?? 0) > 0;
export const isCharmed = (state) => active(state?.effects.charm);
export const elementalSpeed = (state) => 1 - .16 * (state?.effects.ice?.stacks ?? 0);
const resistance = (identity, boss, element) => boss && element === 'charm' ? 0 : RESISTANCE[identity]?.[element] ?? (boss && element === 'ice' ? .65 : 1);
/** Effects proc in the same order for every relic acquisition order. */
export function applyInfusions(state, infusions, identity, boss = false) {
    let reactionDamage = 0, arc = false;
    for (const element of ELEMENTS) {
        const stacks = infusions.reduce((sum, infusion) => infusion.element === element ? sum + infusion.stacks : sum, 0);
        if (!stacks)
            continue;
        const rule = ELEMENT_RULES[element], duration = rule.duration * resistance(identity, boss, element);
        if (duration === 0)
            continue;
        const previous = state.effects[element];
        if (previous && (element === 'charm' || element === 'lightning'))
            continue;
        state.effects[element] = { stacks: Math.min(rule.cap, (previous?.stacks ?? 0) + stacks),
            remaining: Math.max(duration, previous?.remaining ?? 0), untilTick: previous?.untilTick ?? rule.interval };
        if (element === 'lightning') {
            arc = true;
            if (state.effects.ice && state.reactionCooldown === 0) {
                reactionDamage += state.effects.ice.stacks * 1.5;
                delete state.effects.ice;
                state.reactionCooldown = REACTION_COOLDOWN;
            }
        }
    }
    if (state.effects.fire && state.effects.poison && state.reactionCooldown === 0) {
        reactionDamage += 1 + state.effects.poison.stacks;
        delete state.effects.poison;
        state.reactionCooldown = REACTION_COOLDOWN;
    }
    return { reactionDamage, arc };
}
export function spendSpectralMark(state) {
    const mark = state?.effects.spectral;
    if (!mark || !state)
        return 0;
    delete state.effects.spectral;
    return mark.stacks * 1.2;
}
export function tickElements(state, dt, wasMoving) {
    let damage = 0;
    state.reactionCooldown = Math.max(0, state.reactionCooldown - dt);
    for (const element of ELEMENTS) {
        const effect = state.effects[element];
        if (!effect)
            continue;
        const rule = ELEMENT_RULES[element];
        if (rule.interval && effect.remaining > 0) {
            effect.untilTick -= Math.min(dt, effect.remaining);
            if (effect.untilTick <= 1e-9) {
                if (element !== 'bleed' || wasMoving)
                    damage += rule.damage * effect.stacks;
                effect.untilTick += rule.interval;
            }
        }
        effect.remaining -= dt;
        if (effect.remaining <= (element === 'charm' ? -CHARM_RECOVERY : 0))
            delete state.effects[element];
    }
    return damage;
}
export function validElementalState(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return false;
    const { effects, reactionCooldown } = value;
    if (!effects || typeof effects !== 'object' || Array.isArray(effects) || !Number.isFinite(reactionCooldown) ||
        reactionCooldown < 0 || reactionCooldown > REACTION_COOLDOWN)
        return false;
    return Object.entries(effects).every(([id, entry]) => {
        if (!isElement(id) || !entry || typeof entry !== 'object' || Array.isArray(entry))
            return false;
        const rule = ELEMENT_RULES[id];
        return Number.isSafeInteger(entry.stacks) && entry.stacks >= 1 && entry.stacks <= rule.cap &&
            Number.isFinite(entry.remaining) && entry.remaining >= (id === 'charm' ? -CHARM_RECOVERY : 0) && entry.remaining <= rule.duration * 1.3 &&
            Number.isFinite(entry.untilTick) && entry.untilTick >= 0 && entry.untilTick <= rule.interval + 1e-8;
    });
}
