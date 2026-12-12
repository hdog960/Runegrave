import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';
const crafted = (character, ...spec) => ({ ...relic(...spec), pools: ['fractured-craft'], eligibility: { character, minGeneration: 21 } });
export const FRACTURED_RELICS = [
    crafted('fractured-vargr', 'wyrd-skein', 'Wyrd Skein', 'forge', 'Soulbolts reach farther and seek enemies. Recover half a Heart after a fight.', { modifiers: [scale('range', 1.34)], projectiles: [rune('homing')], hooks: [clear('heal', 1)] }, 4),
    crafted('fractured-vargr', 'iron-braid', 'Iron Braid', 'forge', 'Gain a Bone Heart. Silver piles yield two more silver.', { hooks: [gain('bone', 2), silver(2)], modifiers: [scale('knockback', 1.14)] }, 4),
    crafted('fractured-vargr', 'thunder-braid', 'Thunder Braid', 'forge', 'Fast, heavier Soulbolts apply Lightning.', { modifiers: [scale('speed', 1.25), add('damage', 1.2)], infusions: [imbue('lightning')] }, 4),
    crafted('fractured-eira', 'banked-hearth', 'Banked Hearth', 'divine', 'The offered Mortal Heart fuels stronger Fire Soulbolts.', { modifiers: [add('damage', .85)], infusions: [imbue('fire')] }, 4),
    crafted('fractured-eira', 'hearth-debt', 'Hearth Debt', 'divine', 'Your second offering adds reach and a piercing shot.', { modifiers: [scale('range', 1.22)], projectiles: [rune('pierce')] }, 4),
    crafted('fractured-vargr', 'vargrs-knot', 'Vargr’s Knot', 'forge', 'Your Fractured victory grants two silver on a combat clear.', { hooks: [clear('bonus-silver', 2)] }, 4),
    crafted('fractured-eira', 'eiras-ember', 'Eira’s Ember', 'divine', 'Your Fractured victory grants one Spirit Heart at the start of a descent.', { hooks: [gain('spirit', 2)] }, 4),
    crafted('fractured-skadi', 'skadis-needle', 'Skadi’s Needle', 'divine', 'Your Fractured victory grants Ice Soulbolts with increased reach.', { infusions: [imbue('ice')], modifiers: [scale('range', 1.14)] }, 4),
    crafted('fractured-brynja', 'brynjas-rim', 'Brynja’s Rim', 'forge', 'Your Fractured victory grants a filled Bone Heart and stronger knockback.', { hooks: [gain('bone', 2)], modifiers: [scale('knockback', 1.21)] }, 4),
    crafted('fractured-hrafn', 'hrafns-omen', 'Hrafn’s Omen', 'divine', 'Your Fractured victory grants one silver and half a Spirit Heart after combat.', { hooks: [clear('bonus-silver', 1), clear('spirit', 1)] }, 4),
    crafted('fractured-sigrun', 'sigruns-spur', 'Sigrun’s Spur', 'divine', 'Your Fractured victory grants faster Spectral Soulbolts that seek enemies.', { projectiles: [rune('homing')], infusions: [imbue('spectral')], modifiers: [scale('speed', 1.14)] }, 4),
    crafted('fractured-ulf', 'ulfs-clasp', 'Ulf’s Clasp', 'forge', 'Your Fractured victory grants a Cursed Heart and stronger Soulbolts.', { hooks: [gain('cursed', 2)], modifiers: [add('damage', .42)] }, 4),
    crafted('fractured-nott', 'notts-lantern', 'Nótt’s Lantern', 'divine', 'Your Fractured victory grants a Knot Raven companion.', { familiar: 'raven' }, 4),
    crafted('fractured-brokkr', 'rune-rivet', 'Rune Rivet', 'forge', 'Forge a heavier Soulbolt with stronger knockback.', { modifiers: [add('damage', .55), scale('knockback', 1.16)] }, 4),
    crafted('fractured-brokkr', 'runic-ferrule', 'Runic Ferrule', 'forge', 'Forge a longer, piercing Soulbolt.', { modifiers: [scale('range', 1.23)], projectiles: [rune('pierce')] }, 4),
    crafted('fractured-brokkr', 'bellows-core', 'Bellows Core', 'forge', 'Forge faster Soulbolts that apply Fire.', { modifiers: [scale('cooldown', .86)], infusions: [imbue('fire')] }, 4),
    crafted('fractured-brokkr', 'brokkrs-brand', 'Brokkr’s Brand', 'forge', 'Your Fractured victory grants half a Bone Heart and faster Soulbolts.', { hooks: [gain('bone', 1)], modifiers: [scale('speed', 1.12)] }, 4),
    crafted('fractured-mimir', 'mimirs-echo-stone', 'Mimir’s Echo Stone', 'divine', 'Your Fractured victory grants seeking Soulbolts with increased reach.', { projectiles: [rune('homing')], modifiers: [scale('range', 1.18)] }, 4),
    crafted('fractured-lokk', 'lokks-mask-pin', 'Lokk’s Mask Pin', 'specialty', 'Your Fractured victory gives Soulbolts a ricochet and increases knockback.', { projectiles: [rune('bounce')], modifiers: [scale('knockback', 1.15)] }, 4),
    crafted('fractured-asta', 'astas-rune-casket', 'Asta’s Rune Casket', 'forge', 'Your Fractured victory grants stronger Fire Soulbolts that travel farther.', { infusions: [imbue('fire')], modifiers: [scale('range', 1.17)] }, 4),
    crafted('fractured-fen', 'fens-pack-knot', 'Fen’s Pack Knot', 'specialty', 'Your Fractured victory gives Soulbolts Bleed and stronger knockback.', { infusions: [imbue('bleed')], modifiers: [scale('knockback', 1.13)] }, 4),
    crafted('fractured-ivar', 'ivars-oath-ring', 'Ivar’s Oath Ring', 'forge', 'Your Fractured victory grants a Bone Heart and heavier Soulbolts.', { hooks: [gain('bone', 2)], modifiers: [add('damage', .3)] }, 4),
    crafted('fractured-dagr', 'twilight-fibula', 'Twilight Fibula', 'divine', 'Your Fractured victory grants Soulbolts that apply both Fire and Spectral.', { infusions: [imbue('fire'), imbue('spectral')] }, 4),
    crafted('fractured-runa', 'runas-ash-vial', 'Runa’s Ash Vial', 'divine', 'Your Fractured victory grants half a Cursed Heart and faster Spectral Soulbolts.', { hooks: [gain('cursed', 1)], infusions: [imbue('spectral')], modifiers: [scale('speed', 1.16)] }, 4),
    crafted('fractured-hroth', 'hroths-hammer-pin', 'Hroth’s Hammer Pin', 'forge', 'Your Fractured victory grants harder Lightning Soulbolts with increased reach.', { infusions: [imbue('lightning')], modifiers: [add('damage', .30), scale('range', 1.12)] }, 4)
];
