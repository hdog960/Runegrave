import { SOULBOLT_STATS } from '../combat/soulbolts.js';
import { WALK_SPEED } from '../physics/world.js';
export const CHARACTER_CATALOG = {
    wayfarer: { name: 'Wayfarer', hearts: 3, bone: 0, speed: WALK_SPEED, profile: SOULBOLT_STATS,
        description: 'Balanced movement and rapid Soulbolts.' },
    brynja: { name: 'Brynja', hearts: 4, bone: 1, speed: 92,
        profile: { damage: 3, cooldown: .33, speed: 232, range: 250, knockback: 14 },
        description: 'A slower shield bearer with a Bone Heart and heavier, slower Soulbolts.' }
};
export const isCharacter = (value) => typeof value === 'string' && Object.hasOwn(CHARACTER_CATALOG, value);
export const brynjaUnlocked = (bosses) => bosses.includes('ash-vowguard');
