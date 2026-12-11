import { SOULBOLT_STATS } from '../combat/soulbolts.js';
import { WALK_SPEED } from '../physics/world.js';
export const CHARACTER_CATALOG = {
    wayfarer: { name: 'Vargr, the Fallen', short: 'Vargr', hearts: 3, bone: 0, spirit: 0, speed: WALK_SPEED, profile: SOULBOLT_STATS, ability: 'stride',
        description: 'Balanced movement and rapid Soulbolts. Shots deal extra damage while moving.' },
    eira: { name: 'Eira, the Hearthkeeper', short: 'Eira', hearts: 5, bone: 0, spirit: 0, speed: 96, ability: 'hearth',
        profile: { damage: 2, cooldown: .31, speed: 239, range: 252, knockback: 12 },
        description: 'Five Mortal Hearts. Heal half a Heart on each combat clear. Slower Soulbolts.' },
    skadi: { name: 'Skadi’s Disciple', short: 'Skadi’s Disciple', hearts: 2, bone: 0, spirit: 3, speed: 120, ability: 'focus',
        profile: { damage: 1.7, cooldown: .245, speed: 323, range: 315, knockback: 7 },
        description: 'Fast movement and long Soulbolt reach. Stand still to focus your next shot for double damage.' },
    brynja: { name: 'Brynja, the Shieldmaiden', short: 'Brynja', hearts: 4, bone: 1, spirit: 0, speed: 92, ability: 'guard',
        profile: { damage: 3, cooldown: .33, speed: 232, range: 250, knockback: 14 },
        description: 'Face an attack and release fire to block it. Your next Soulbolt counters for extra damage.' }
};
export const isCharacter = (value) => typeof value === 'string' && Object.hasOwn(CHARACTER_CATALOG, value);
export const brynjaUnlocked = (bosses) => bosses.includes('ash-vowguard');
export function availableCharacters(victories, victor = {}) {
    const playable = ['wayfarer', 'eira'];
    const clears = Object.keys(victories).filter(attempt => victories[attempt] === 'ash-vowguard');
    // Older profiles recorded only the boss. Brynja was gated behind a Vargr clear.
    if (clears.some(attempt => (victor[attempt] ?? 'wayfarer') === 'wayfarer'))
        playable.push('skadi');
    if (brynjaUnlocked(Object.values(victories)))
        playable.push('brynja');
    return playable;
}
export function grantCharacterProtection(character, health) {
    if (character.bone)
        health.grantProtection('bone', character.bone);
    if (character.spirit)
        health.grantProtection('spirit', character.spirit);
}
