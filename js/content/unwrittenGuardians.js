const fan = (speed, damage, ...offsets) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, speed, offset = 0) => fan(speed, 1, ...Array.from({ length: count }, (_, index) => offset + 2 * Math.PI * index / count));
const strike = (id, label, aim, windup, shots, followup) => ({ id, label, aim, windup, shots, followup, recovery: .53, cooldown: 1.11 });
export const UNWRITTEN_BOSSES = {
    'lintel-regent': { name: 'Lintel Regent', short: 'LINTEL REGENT', hp: 48, radius: 18, reward: { silver: 20, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 18, attacks: [strike('lintel-burst', 'LINTEL BURST', 'room', 1.15, ring(6, 113, .5))] },
            { maxHealth: .58, speed: 26, attacks: [strike('seal-and-key', 'SEAL AND KEY', 'player', 1.02, fan(139, 1, -.63, -.24, .24, .63), { delay: .37, shots: fan(163, 1, -.15, .15) })] }
        ] },
    'brazen-jailer': { name: 'Brazen Jailer', short: 'BRAZEN JAILER', hp: 56, radius: 20, reward: { silver: 25, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [strike('locked-embers', 'LOCKED EMBERS', 'room', 1.22, ring(7, 104, .15))] },
            { maxHealth: .64, speed: 23, attacks: [strike('chain-cast', 'CHAIN CAST', 'lead', 1.06, fan(152, 1, -.59, -.23, .23, .59))] },
            { maxHealth: .30, speed: 29, attacks: [strike('broken-shackle', 'BROKEN SHACKLE', 'room', .98, ring(8, 141, .37), { delay: .35, shots: ring(4, 154, .79) })] }
        ] },
    'white-cairn-mother': { name: 'White Cairn Mother', short: 'WHITE CAIRN MOTHER', hp: 63, radius: 20, reward: { silver: 26, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 15, attacks: [strike('cairn-chimes', 'CAIRN CHIMES', 'player', 1.23, fan(100, 1, -.7, -.31, 0, .31, .7), { delay: .45, shots: fan(147, 1, 0) })] },
            { maxHealth: .55, speed: 24, attacks: [strike('second-winter', 'SECOND WINTER', 'room', 1.08, ring(9, 115, .31))] },
            { maxHealth: .27, speed: 32, attacks: [strike('frozen-wake', 'FROZEN WAKE', 'lead', .96, fan(159, 2, -.25, .02, .27))] }
        ] },
    'cinder-ferrier': { name: 'Cinder Ferrier', short: 'CINDER FERRIER', hp: 69, radius: 21, reward: { silver: 30, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [strike('ferry-embers', 'FERRY EMBERS', 'room', 1.25, ring(5, 98, .15), { delay: .43, shots: ring(7, 136, .52) })] },
            { maxHealth: .58, speed: 23, attacks: [strike('ferrier-hook', 'FERRIER HOOK', 'lead', 1.08, fan(147, 1, -.73, -.33, 0, .37, .74))] },
            { maxHealth: .30, speed: 32, attacks: [strike('cinder-cross', 'CINDER CROSS', 'room', .91, ring(4, 174, 0), { delay: .38, shots: ring(6, 118, .44) })] }
        ] },
    'spear-of-the-gate': { name: 'Spear of the Gate', short: 'SPEAR OF THE GATE', hp: 78, radius: 21, reward: { silver: 34, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 20, attacks: [strike('edge-lights', 'EDGE LIGHTS', 'lead', 1.14, fan(158, 1, -.27, .02, .29))] },
            { maxHealth: .67, speed: 26, attacks: [strike('copper-ring', 'COPPER RING', 'room', 1.05, ring(10, 122, .27))] },
            { maxHealth: .32, speed: 36, attacks: [strike('spear-spokes', 'SPEAR SPOKES', 'player', .9, fan(175, 2, -.63, -.22, .22, .63), { delay: .40, shots: fan(140, 1, -.15, .15) })] }
        ] },
    'coil-inquisitor': { name: 'Coil Inquisitor', short: 'COIL INQUISITOR', hp: 92, radius: 22, reward: { silver: 38, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [strike('inquest-tide', 'INQUEST TIDE', 'room', 1.27, ring(8, 106, .39))] },
            { maxHealth: .70, speed: 22, attacks: [strike('measured-venom', 'MEASURED VENOM', 'player', 1.13, fan(132, 1, -.86, -.43, 0, .43, .86), { delay: .44, shots: fan(158, 1, -.16, .16) })] },
            { maxHealth: .43, speed: 28, attacks: [strike('coil-unravelled', 'COIL UNRAVELLED', 'room', 1.04, ring(10, 131, .12))] },
            { maxHealth: .23, speed: 35, attacks: [strike('last-inquest', 'LAST INQUEST', 'lead', .93, fan(176, 2, -.22, .02, .25))] }
        ] }
};
const creature = (label, family, movement, action, hp, speed, ink, body, traits = {}) => ({ label, family, movement, action, hp, speed, radius: 10, cost: 4, windup: 1.02, cooldown: 1.71, shotSpeed: 131,
    angles: [-.49, -.14, .14, .49], ink, body, ...traits });
export const UNWRITTEN_ENEMIES = {
    'stone-mariner': creature('STONE MARINER', 'draugr', 'chase', 'drain', 13, 30, '#c2c698', '#5d634e', { healing: 3 }),
    'threshold-wasp': creature('THRESHOLD WASP', 'wisp', 'orbit', 'echo', 9, 35, '#e0c795', '#6c604a'),
    'frozen-scrapper': creature('FROZEN SCRAPPER', 'charger', 'chase', 'dash', 13, 33, '#c8e4e8', '#5c7182', { dashSpeed: 161, repeatDash: true }),
    'pale-glass-witch': creature('PALE GLASS WITCH', 'shade', 'retreat', 'heal', 10, 26, '#eddff3', '#6d6884', { healing: 4 }),
    'bellows-crow': creature('BELLOWS CROW', 'wisp', 'orbit', 'predict', 9, 37, '#e2ae89', '#71584a', { shotSpeed: 166 }),
    'quench-matron': creature('QUENCH MATRON', 'sentinel', 'retreat', 'ward', 16, 19, '#c4d7cb', '#596c67', { contactDamage: 2 }),
    'sun-spindle-foe': creature('SUN SPINDLE', 'sentinel', 'still', 'volley', 14, 0, '#ecd6a3', '#7a6f53', { angles: [0, 1.05, 2.10, 3.14, 4.19, 5.24] }),
    'golden-gull': creature('GOLDEN GULL', 'wisp', 'orbit', 'predict', 8, 41, '#e7d88d', '#746854', { shotSpeed: 172 }),
    'briar-usher': creature('BRIAR USHER', 'draugr', 'chase', 'ward', 15, 27, '#c4d598', '#53644c', { contactDamage: 2 }),
    'green-wake': creature('GREEN WAKE', 'shade', 'retreat', 'summon', 10, 28, '#bdd5ae', '#536b56', { summon: 'sap-asp' }),
    'lava-reefer': creature('LAVA REEFER', 'sentinel', 'still', 'echo', 15, 0, '#eca888', '#725448', { angles: [-.78, -.36, .36, .78] }),
    'scorch-rider': creature('SCORCH RIDER', 'charger', 'chase', 'dash', 14, 31, '#eabe93', '#725452', { repeatDash: true, dashSpeed: 163 }),
    'scree-guardian': creature('SCREE GUARDIAN', 'sentinel', 'retreat', 'split', 17, 15, '#d9cca5', '#6f6454', { contactDamage: 2 }),
    'cairn-flutist': creature('CAIRN FLUTIST', 'wisp', 'orbit', 'summon', 10, 30, '#d3cee2', '#625a6f', { summon: 'scree-hound' }),
    'keel-scribe': creature('KEEL SCRIBE', 'shade', 'retreat', 'blink', 11, 28, '#bed8d0', '#576c70', { blinkCycle: 2 }),
    'afterlight-wight': creature('AFTERLIGHT WIGHT', 'archer', 'chase', 'predict', 12, 27, '#d2d3ed', '#605e79', { shotSpeed: 179 }),
    'spire-steward': creature('SPIRE STEWARD', 'sentinel', 'chase', 'heal', 15, 25, '#ddd6a5', '#746b56', { healing: 5 }),
    'white-banners': creature('WHITE BANNERS', 'wisp', 'orbit', 'echo', 10, 34, '#e7e1b3', '#72715c', { orbitDirection: -1 }),
    'toxin-tiller': creature('TOXIN TILLER', 'shade', 'retreat', 'echo', 12, 32, '#bdc58e', '#5c6248'),
    'spine-minder': creature('SPINE MINDER', 'draugr', 'chase', 'drain', 15, 33, '#d3c199', '#6c634c', { healing: 5 })
};
