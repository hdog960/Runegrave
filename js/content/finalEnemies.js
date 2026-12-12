const muted = ['#e0c7a2', '#585749'];
const frost = ['#c2e5ee', '#4c6273'];
const forge = ['#e6ab89', '#644d46'];
const light = ['#f5d696', '#645a52'];
const green = ['#c1d5a2', '#435747'];
const fire = ['#ef9b76', '#683c46'];
const stone = ['#d1bba0', '#605760'];
const hel = ['#c5d0d8', '#484555'];
const sky = ['#ecd4ba', '#665a71'];
const coil = ['#b7d69c', '#495550'];
const foe = (label, [ink, body], build) => ({ label, ink, body, ...build });
export const FINAL_ENEMIES = {
    'hinge-sentinel': foe('HINGE SENTINEL', muted, { family: 'sentinel', hp: 8, radius: 11, speed: 18, cost: 3, movement: 'orbit', action: 'counter',
        windup: .62, cooldown: 1.42, shotSpeed: 143, angles: [-.25, 0, .25], bounty: 2 }),
    'sawtooth-revenant': foe('SAWTOOTH REVENANT', muted, { family: 'draugr', hp: 12, radius: 11, speed: 27, cost: 4, movement: 'chase', action: 'sweep',
        windup: 1.08, cooldown: 1.69, shotSpeed: 108, angles: [-.20, .20], sweepAngle: .44 }),
    'gatebeetle': foe('GATEBEETLE', muted, { family: 'charger', hp: 7, radius: 8, speed: 42, cost: 3, movement: 'chase', action: 'dash',
        windup: .83, cooldown: 1.53, shotSpeed: 95, angles: [-.7, .7], dashSpeed: 174, contactDamage: 2 }),
    'snow-blinded-jarl': foe('SNOW-BLINDED JARL', frost, { family: 'sentinel', hp: 11, radius: 10, speed: 9, cost: 4, movement: 'orbit', action: 'sweep',
        windup: .94, cooldown: 1.78, shotSpeed: 135, angles: [0], sweepAngle: -.60, bounty: 2 }),
    'ice-latch-knight': foe('ICE LATCH KNIGHT', frost, { family: 'archer', hp: 9, radius: 9, speed: 27, cost: 3, movement: 'retreat', action: 'counter',
        windup: .74, cooldown: 1.18, shotSpeed: 163, angles: [-.24, .24], retreatDistance: 107 }),
    'hoarfrost-tatter': foe('HOARFROST TATTER', frost, { family: 'shade', hp: 7, radius: 9, speed: 38, cost: 3, movement: 'orbit', action: 'blink',
        windup: .89, cooldown: 1.4, shotSpeed: 118, angles: [-.25, .2], blinkCycle: 2, orbitDirection: -1 }),
    'hammer-lamp': foe('HAMMER LAMP', forge, { family: 'wisp', hp: 7, radius: 8, speed: 34, cost: 3, movement: 'orbit', action: 'heal',
        windup: 1.06, cooldown: 2.15, shotSpeed: 128, angles: [0, Math.PI * .7, -Math.PI * .7], healing: 2 }),
    'bronze-flue-dwarf': foe('BRONZE FLUE DWARF', forge, { family: 'draugr', hp: 10, radius: 11, speed: 27, cost: 4, movement: 'retreat', action: 'sweep',
        windup: 1.04, cooldown: 1.55, shotSpeed: 95, angles: [-.22, .22], sweepAngle: .73, retreatDistance: 74, bounty: 2 }),
    'temper-knife': foe('TEMPER KNIFE', forge, { family: 'charger', hp: 8, radius: 9, speed: 41, cost: 3, movement: 'chase', action: 'counter',
        windup: .68, cooldown: 1.39, shotSpeed: 173, angles: [0], shotDamage: 2 }),
    'window-of-midday': foe('WINDOW OF MIDDAY', light, { family: 'sentinel', hp: 10, radius: 12, speed: 0, cost: 4, movement: 'still', action: 'sweep',
        windup: 1.10, cooldown: 1.48, shotSpeed: 147, angles: [-.15, .15], sweepAngle: -.52, bounty: 2 }),
    'sunfeather-recluse': foe('SUNFEATHER RECLUSE', light, { family: 'archer', hp: 8, radius: 8, speed: 28, cost: 3, movement: 'retreat', action: 'counter',
        windup: .83, cooldown: 1.39, shotSpeed: 165, angles: [0, .43, -.43], retreatDistance: 114 }),
    'burnished-doe': foe('BURNISHED DOE', light, { family: 'charger', hp: 10, radius: 11, speed: 36, cost: 3, movement: 'orbit', action: 'dash',
        windup: .89, cooldown: 1.72, shotSpeed: 113, angles: [-.63, .63], dashSpeed: 182, repeatDash: true }),
    'elder-sap-miller': foe('ELDER SAP MILLER', green, { family: 'sentinel', hp: 11, radius: 11, speed: 19, cost: 4, movement: 'chase', action: 'heal',
        windup: 1.12, cooldown: 2.09, shotSpeed: 97, angles: [-.4, .4], healing: 3, bounty: 2 }),
    'thornhide-mallow': foe('THORNHIDE MALLOW', green, { family: 'draugr', hp: 9, radius: 10, speed: 28, cost: 3, movement: 'chase', action: 'counter',
        windup: .66, cooldown: 1.38, shotSpeed: 130, angles: [-.44, 0, .44] }),
    'briar-necklace': foe('BRIAR NECKLACE', green, { family: 'wisp', hp: 7, radius: 8, speed: 37, cost: 3, movement: 'orbit', action: 'sweep',
        windup: .97, cooldown: 1.67, shotSpeed: 104, angles: [0, Math.PI], sweepAngle: .49, orbitDirection: -1 }),
    'magma-whittler': foe('MAGMA WHITTLER', fire, { family: 'archer', hp: 9, radius: 9, speed: 28, cost: 3, movement: 'retreat', action: 'counter',
        windup: .76, cooldown: 1.42, shotSpeed: 126, angles: [-.47, -.1, .1, .47], retreatDistance: 98 }),
    'coalmouth-lamprey': foe('COALMOUTH LAMPREY', fire, { family: 'shade', hp: 9, radius: 10, speed: 30, cost: 4, movement: 'chase', action: 'drain',
        windup: 1.03, cooldown: 1.66, shotSpeed: 119, angles: [-.34, .34], healing: 2, bounty: 2 }),
    'ash-wheel': foe('ASH WHEEL', fire, { family: 'charger', hp: 10, radius: 10, speed: 34, cost: 3, movement: 'orbit', action: 'sweep',
        windup: 1.06, cooldown: 1.8, shotSpeed: 108, angles: [0, Math.PI], sweepAngle: -.76 }),
    'ridges-fallow-keeper': foe('RIDGE’S FALLOW KEEPER', stone, { family: 'sentinel', hp: 13, radius: 12, speed: 16, cost: 4, movement: 'chase', action: 'counter',
        windup: .91, cooldown: 1.63, shotSpeed: 147, angles: [-.30, 0, .30], bounty: 2 }),
    'runefang-foal': foe('RUNEFANG FOAL', stone, { family: 'charger', hp: 9, radius: 9, speed: 42, cost: 3, movement: 'chase', action: 'dash',
        windup: .79, cooldown: 1.93, shotSpeed: 97, angles: [-.32, .32], dashSpeed: 193, repeatDash: true }),
    'loose-cairn-singer': foe('LOOSE CAIRN SINGER', stone, { family: 'wisp', hp: 7, radius: 8, speed: 28, cost: 3, movement: 'orbit', action: 'sweep',
        windup: 1.12, cooldown: 1.66, shotSpeed: 116, angles: [-.19, .19], sweepAngle: -.82 }),
    'dead-sail-steward': foe('DEAD SAIL STEWARD', hel, { family: 'shade', hp: 11, radius: 11, speed: 21, cost: 4, movement: 'chase', action: 'counter',
        windup: .82, cooldown: 1.31, shotSpeed: 139, angles: [-.60, 0, .60], bounty: 2 }),
    'skein-tugger': foe('SKEIN TUGGER', hel, { family: 'wisp', hp: 6, radius: 8, speed: 37, cost: 3, movement: 'orbit', action: 'sweep',
        windup: .99, cooldown: 1.73, shotSpeed: 119, angles: [-.38, .38], sweepAngle: .40 }),
    'oarless-fare': foe('OARLESS FARE', hel, { family: 'draugr', hp: 9, radius: 10, speed: 25, cost: 3, movement: 'retreat', action: 'drain',
        windup: 1.04, cooldown: 1.69, shotSpeed: 144, angles: [0], healing: 2, shotDamage: 2 }),
    'gate-bronze-cantor': foe('GATE BRONZE CANTOR', sky, { family: 'sentinel', hp: 12, radius: 12, speed: 14, cost: 4, movement: 'orbit', action: 'sweep',
        windup: 1.08, cooldown: 1.65, shotSpeed: 143, angles: [-.12, .12], sweepAngle: .41, bounty: 2 }),
    'sky-tithe-jerfalcon': foe('SKY TITHE JERFALCON', sky, { family: 'wisp', hp: 7, radius: 8, speed: 41, cost: 3, movement: 'orbit', action: 'counter',
        windup: .71, cooldown: 1.39, shotSpeed: 156, angles: [0, -.62, .62], orbitDirection: -1 }),
    'valhall-runner': foe('VALHALL RUNNER', sky, { family: 'charger', hp: 8, radius: 9, speed: 42, cost: 3, movement: 'chase', action: 'predict',
        windup: .98, cooldown: 1.52, shotSpeed: 180, angles: [-.18, .18] }),
    'unfinished-scale': foe('UNFINISHED SCALE', coil, { family: 'sentinel', hp: 12, radius: 11, speed: 14, cost: 4, movement: 'orbit', action: 'sweep',
        windup: .98, cooldown: 1.79, shotSpeed: 123, angles: [0, Math.PI], sweepAngle: -.41, bounty: 2 }),
    'sideways-jaw': foe('SIDEWAYS JAW', coil, { family: 'charger', hp: 9, radius: 10, speed: 32, cost: 3, movement: 'chase', action: 'counter',
        windup: .77, cooldown: 1.15, shotSpeed: 143, angles: [-.27, .27], shotDamage: 2 }),
    'venom-winnower': foe('VENOM WINNOWER', coil, { family: 'archer', hp: 8, radius: 9, speed: 21, cost: 3, movement: 'retreat', action: 'ward',
        windup: .87, cooldown: 1.61, shotSpeed: 113, angles: [-.66, -.25, .25, .66], retreatDistance: 118 })
};
