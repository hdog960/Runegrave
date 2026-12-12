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
        description: 'Face an attack and release fire to block it. Your next Soulbolt counters for extra damage.' },
    hrafn: { name: 'Hrafn, the Seer', short: 'Hrafn', hearts: 3, bone: 0, spirit: 1, speed: 100, ability: 'foresight',
        profile: { damage: 1.9, cooldown: .25, speed: 293, range: 306, knockback: 8 },
        description: 'Read the floor ahead and replace shop stock once for free. A Knot Raven strikes nearby foes.' },
    sigrun: { name: 'Sigrun, the Valkyrie', short: 'Sigrun', hearts: 2, bone: 0, spirit: 2, speed: 112, ability: 'flight',
        profile: { damage: 1.75, cooldown: .26, speed: 316, range: 302, knockback: 8 },
        description: 'Fly over low scenery and floor traps. Soulbolts mark targets with Spectral energy.' },
    ulf: { name: 'Ulf, the Berserker', short: 'Ulf', hearts: 3, bone: 0, spirit: 0, cursed: 2, speed: 107, ability: 'frenzy',
        profile: { damage: 2.4, cooldown: .29, speed: 247, range: 238, knockback: 16 },
        description: 'Begin with a Cursed Heart. Each wound builds a damage frenzy up to three stacks.' },
    nott: { name: 'Nótt, the Shade', short: 'Nótt', hearts: 1, bone: 0, spirit: 3, speed: 114, ability: 'shade', starterRelic: 'shade-loop',
        profile: { damage: 2.1, cooldown: .28, speed: 296, range: 274, knockback: 9 },
        description: 'One Mortal Heart and three Spirit halves. Returning Soulbolts mark enemies with Spectral.' },
    brokkr: { name: 'Brokkr, the Runeforger', short: 'Brokkr', hearts: 4, bone: 1, spirit: 0, speed: 94, ability: 'runeforge',
        profile: { damage: 2.5, cooldown: .30, speed: 225, range: 241, knockback: 14 },
        description: 'Begin with half a Bone Heart. Spend six silver at a merchant to temper your Soulbolts once per descent.' },
    mimir: { name: 'Mimir’s Echo', short: 'Mimir’s Echo', hearts: 2, bone: 0, spirit: 2, speed: 102, ability: 'oracle', starterRelic: 'mimirs-sight',
        profile: { damage: 1.9, cooldown: .29, speed: 262, range: 300, knockback: 7 },
        description: 'Soulbolts turn toward nearby enemies and carry Charm.' },
    lokk: { name: 'Lokk, the Mirror-Thief', short: 'Lokk', hearts: 3, bone: 0, spirit: 1, speed: 115, ability: 'mirror', starterRelic: 'lokk-glass',
        profile: { damage: 1.8, cooldown: .26, speed: 292, range: 258, knockback: 8 },
        description: 'Ricocheting Soulbolts set up a stronger third shot.' },
    asta: { name: 'Asta, the Forge-Saint', short: 'Asta', hearts: 3, bone: 0, spirit: 2, speed: 98, ability: 'forgefire', starterRelic: 'astas-ember',
        profile: { damage: 2.3, cooldown: .31, speed: 238, range: 250, knockback: 13 },
        description: 'Fire Soulbolts kindle enemies. A combat clear without damage grants half a Spirit Heart.' },
    fen: { name: 'Fen, the Wolf-Kin', short: 'Fen', hearts: 3, bone: 0, spirit: 0, speed: 111, ability: 'hunt', starterRelic: 'fen-fang',
        profile: { damage: 2.3, cooldown: .28, speed: 283, range: 223, knockback: 12 },
        description: 'Short bolts cause Bleed. A kill briefly speeds movement and strengthens Soulbolts.' },
    ivar: { name: 'Ivar, the Bone-Smith', short: 'Ivar', hearts: 3, bone: 2, spirit: 0, speed: 90, ability: 'bulwark',
        profile: { damage: 2.9, cooldown: .34, speed: 207, range: 251, knockback: 17 },
        description: 'Start with a filled Bone Heart. Every third combat clear adds another Bone Heart.' },
    dagr: { name: 'Dagr and Dusk', short: 'Dagr / Dusk', hearts: 3, bone: 0, spirit: 1, speed: 105, ability: 'twilight',
        profile: { damage: 2.15, cooldown: .28, speed: 263, range: 268, knockback: 10 },
        description: 'Begin with Fire Soulbolts as Dagr. Each combat clear switches between Fire and Spectral bolts.' },
    runa: { name: 'Runa, the Revenant', short: 'Runa', hearts: 2, bone: 0, spirit: 0, cursed: 2, speed: 103, ability: 'revenant',
        profile: { damage: 2.1, cooldown: .30, speed: 252, range: 268, knockback: 10 },
        description: 'Start with a Cursed Heart. The first lethal hit each descent restores one Mortal Heart and grants temporary Spectral bolts.' },
    hroth: { name: 'Hroth, the Storm-Bound', short: 'Hroth', hearts: 3, bone: 0, spirit: 1, speed: 101, ability: 'stormcall', starterRelic: 'hroths-pin',
        profile: { damage: 2.05, cooldown: .29, speed: 269, range: 277, knockback: 12 },
        description: 'Carry a charged Thunder Stone. Activating it empowers your next three Lightning Soulbolts.' },
    'fractured-vargr': { name: 'Fractured Vargr', short: 'Fractured Vargr', hearts: 3, bone: 0, spirit: 1, speed: 104, ability: 'fusion',
        profile: { damage: 2, cooldown: .28, speed: 263, range: 246, knockback: 10 },
        description: 'Bind five relics at once. Use a quiet space to fuse matching relics into a stronger item.' },
    'fractured-eira': { name: 'Fractured Eira', short: 'Fractured Eira', hearts: 6, bone: 0, spirit: 1, speed: 98, ability: 'hearthprice',
        profile: { damage: 1.85, cooldown: .31, speed: 243, range: 249, knockback: 11 },
        description: 'Ordinary healing fails. Use a quiet space to offer a full Mortal container for a weapon upgrade and ritual mending.' },
    'fractured-skadi': { name: 'Fractured Skadi’s Disciple', short: 'Fractured Skadi', hearts: 2, bone: 0, spirit: 4, speed: 116, ability: 'precision',
        profile: { damage: 3.1, cooldown: .14, speed: 304, range: 289, knockback: 12 },
        description: 'Hold aim, then release when the charge is ready. Early or late releases lose the shot.' },
    'fractured-brynja': { name: 'Fractured Brynja', short: 'Fractured Brynja', hearts: 4, bone: 1, spirit: 0, speed: 92, ability: 'shieldhand',
        profile: { damage: 2.85, cooldown: .3, speed: 245, range: 244, knockback: 16 },
        description: 'Use raises or lowers the shield during combat. Aim moves the shield, which reflects frontal Soulshots and stops your own shots while raised.' },
    'fractured-hrafn': { name: 'Fractured Hrafn', short: 'Fractured Hrafn', hearts: 3, bone: 0, spirit: 2, speed: 102, ability: 'foretell',
        profile: { damage: 1.95, cooldown: .28, speed: 294, range: 300, knockback: 10 },
        description: 'See an unvisited chamber and its relic. Use a quiet space to change that reward and lose foresight for the rest of this floor.' },
    'fractured-sigrun': { name: 'Fractured Sigrun', short: 'Fractured Sigrun', hearts: 2, bone: 0, spirit: 3, speed: 114, ability: 'spectralstep',
        profile: { damage: 2, cooldown: .27, speed: 305, range: 298, knockback: 9 },
        description: 'Hold movement to fly in pulses. Each spectral dash ignores low scenery and recovers before the next dash.' },
    'fractured-ulf': { name: 'Fractured Ulf', short: 'Fractured Ulf', hearts: 4, bone: 0, spirit: 0, cursed: 2, speed: 105, ability: 'berserk',
        profile: { damage: 2.2, cooldown: .31, speed: 246, range: 236, knockback: 15 },
        description: 'Wounds build a stronger frenzy. At four stacks, Ulf surges in the direction he aims before regaining his footing.' },
    'fractured-nott': { name: 'Fractured Nótt', short: 'Fractured Nótt', hearts: 2, bone: 0, spirit: 2, speed: 105, ability: 'shadowbody',
        profile: { damage: 1.86, cooldown: .27, speed: 296, range: 258, knockback: 10 },
        description: 'Use to switch between Nótt and an independent shadow. The shadow passes through foes, but two Soulshots send it back to its body.' },
    'fractured-brokkr': { name: 'Fractured Brokkr', short: 'Fractured Brokkr', hearts: 4, bone: 2, spirit: 0, speed: 92, ability: 'salvage',
        profile: { damage: 2.25, cooldown: .32, speed: 234, range: 249, knockback: 12 },
        description: 'Ordinary relics break into rune scrap. Use a quiet space to forge weapon parts from the scrap you gathered.' },
    'fractured-mimir': { name: 'Fractured Mimir’s Echo', short: 'Fractured Mimir', hearts: 3, bone: 0, spirit: 1, speed: 102, ability: 'oraclebody',
        profile: { damage: 2, cooldown: .28, speed: 277, range: 277, knockback: 9 },
        description: 'Use to send a tethered consciousness from your body. It moves and fires Charm Soulbolts while enemies keep attacking your physical body.' },
    'fractured-lokk': { name: 'Fractured Lokk', short: 'Fractured Lokk', hearts: 3, bone: 0, spirit: 2, speed: 110, ability: 'masks',
        profile: { damage: 1.94, cooldown: .285, speed: 276, range: 260, knockback: 9 },
        description: 'Draw a mask when entering battle. Ash Wolf hits harder, Glass Hare adds a ricochet and moves faster, and Pale Crow fires seeking shots more often.' },
    'fractured-asta': { name: 'Fractured Asta', short: 'Fractured Asta', hearts: 3, bone: 1, spirit: 1, speed: 100, ability: 'runespells',
        profile: { damage: 2.08, cooldown: .30, speed: 247, range: 264, knockback: 12 },
        description: 'Use in battle to cast Ember, Rime, then Thunder. Casts temporarily change your Soulbolts. Hold two charges and restore one after each fight.' },
    'fractured-fen': { name: 'Fractured Fen', short: 'Fractured Fen', hearts: 4, bone: 0, spirit: 0, speed: 112, ability: 'wolfpack',
        profile: { damage: 1.9, cooldown: .28, speed: 270, range: 243, knockback: 11 },
        description: 'Aim at an enemy and Use to send two wolves. They strike in turn and cause Bleed. Use again to recall them.' },
    'fractured-ivar': { name: 'Fractured Ivar', short: 'Fractured Ivar', hearts: 5, bone: 1, spirit: 0, speed: 94, ability: 'ironcovenant',
        profile: { damage: 2.25, cooldown: .32, speed: 231, range: 245, knockback: 16 },
        description: 'Pay Mortal health to swear an oath. Clear the next battle quickly and without a wound to gain Bone protection and stronger Soulbolts. Three oaths cost progressively more.' },
    'fractured-dagr': { name: 'Fractured Dagr and Dusk', short: 'Fractured Dagr / Dusk', hearts: 3, bone: 0, spirit: 2, speed: 104, ability: 'twinlight',
        profile: { damage: 2, cooldown: .285, speed: 267, range: 252, knockback: 10 },
        description: 'Use to control Dagr or Dusk. They occupy separate positions and share health. Enemies hunt the inactive twin. Dagr’s Fire bolts hit harder, and Dusk moves faster with Spectral bolts.' },
    'fractured-runa': { name: 'Fractured Runa', short: 'Fractured Runa', hearts: 4, bone: 0, spirit: 0, cursed: 2, speed: 103, ability: 'ashrite',
        profile: { damage: 2.2, cooldown: .30, speed: 248, range: 265, knockback: 11 },
        description: 'Use in a quiet spot to offer one Mortal Heart. The rite revives Runa once with three half-hearts and briefly grants Spectral Soulbolts. The next floor renews the rite.' },
    'fractured-hroth': { name: 'Fractured Hroth', short: 'Fractured Hroth', hearts: 4, bone: 1, spirit: 0, speed: 95, ability: 'gianthammer',
        profile: { damage: 1.94, cooldown: .32, speed: 258, range: 251, knockback: 13 },
        description: 'Aim and Use to wind up a giant hammer. Swing near enemies, with the outer edge striking harder and applying Lightning. Ordinary Soulbolts still carry your relic effects.' }
};
export const isCharacter = (value) => typeof value === 'string' && Object.hasOwn(CHARACTER_CATALOG, value);
export const brynjaUnlocked = (bosses) => bosses.includes('ash-vowguard');
export function availableCharacters(victories, victor = {}, ashenClears = [], milestones = {}) {
    const playable = ['wayfarer', 'eira'];
    const clears = Object.keys(victories).filter(attempt => victories[attempt] === 'ash-vowguard');
    // Older profiles recorded only the boss. Brynja was gated behind a Vargr clear.
    if (ashenClears.includes('wayfarer') || clears.some(attempt => (victor[attempt] ?? 'wayfarer') === 'wayfarer'))
        playable.push('skadi');
    if (ashenClears.length || brynjaUnlocked(Object.values(victories)))
        playable.push('brynja');
    if (milestones.niflheim)
        playable.push('hrafn');
    if (milestones.hel)
        playable.push('sigrun');
    if (milestones.emberWatch)
        playable.push('ulf');
    if (milestones.gjoll)
        playable.push('nott');
    if (milestones.forge)
        playable.push('brokkr');
    if (milestones.einherjar)
        playable.push('mimir');
    if (milestones.twilight)
        playable.push('lokk');
    if (milestones.fire)
        playable.push('asta');
    if (milestones.growth)
        playable.push('fen');
    if (milestones.mountain)
        playable.push('ivar');
    if (milestones.throne)
        playable.push('dagr');
    if (milestones.coil)
        playable.push('runa');
    if (milestones.peal)
        playable.push('hroth');
    if (milestones.fracturedVargr)
        playable.push('fractured-vargr');
    if (milestones.fracturedEira)
        playable.push('fractured-eira');
    if (milestones.fracturedSkadi)
        playable.push('fractured-skadi');
    if (milestones.fracturedBrynja)
        playable.push('fractured-brynja');
    if (milestones.fracturedHrafn)
        playable.push('fractured-hrafn');
    if (milestones.fracturedSigrun)
        playable.push('fractured-sigrun');
    if (milestones.fracturedUlf)
        playable.push('fractured-ulf');
    if (milestones.fracturedNott)
        playable.push('fractured-nott');
    if (milestones.fracturedBrokkr)
        playable.push('fractured-brokkr');
    if (milestones.fracturedMimir)
        playable.push('fractured-mimir');
    if (milestones.fracturedLokk)
        playable.push('fractured-lokk');
    if (milestones.fracturedAsta)
        playable.push('fractured-asta');
    if (milestones.fracturedFen)
        playable.push('fractured-fen');
    if (milestones.fracturedIvar)
        playable.push('fractured-ivar');
    if (milestones.fracturedDagr)
        playable.push('fractured-dagr');
    if (milestones.fracturedRuna)
        playable.push('fractured-runa');
    if (milestones.fracturedHroth)
        playable.push('fractured-hroth');
    return playable;
}
export function grantCharacterProtection(character, health) {
    if (character.bone)
        health.grantProtection('bone', character.bone);
    if (character.spirit)
        health.grantProtection('spirit', character.spirit);
    if (character.cursed)
        health.grantProtection('cursed', character.cursed);
}
