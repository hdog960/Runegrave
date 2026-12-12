const fan = (speed, damage, ...offsets) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, speed, offset = 0) => fan(speed, 1, ...Array.from({ length: count }, (_, index) => offset + 2 * Math.PI * index / count));
function attack(id, label, aim, windup, shots, followup) {
    return { id, label, aim, windup, shots, followup, recovery: .52, cooldown: 1.10 };
}
const phase = (maxHealth, speed, ...attacks) => ({ maxHealth, speed, attacks });
export const CROWN_BOSSES = {
    'root-of-gjoll': { name: 'The Root of Gjöll', short: 'ROOT OF GJÖLL', hp: 71, radius: 21, reward: { silver: 31, extra: 'spirit' }, phases: [
            phase(1, 16, attack('rising-roots', 'RISING ROOTS', 'room', 1.25, ring(6, 98, .4))),
            phase(.62, 23, attack('root-feint', 'ROOT FEINT', 'player', 1.1, fan(128, 1, -.50, -.25, .25, .50), { delay: .43, shots: fan(161, 1, -.13, .13) })),
            phase(.28, 30, attack('severed-bank', 'SEVERED BANK', 'lead', .97, fan(146, 2, -.33, 0, .33)))
        ] },
    'furnace-of-memory': { name: 'The Furnace of Memory', short: 'FURNACE OF MEMORY', hp: 78, radius: 23, reward: { silver: 35, extra: 'bomb' }, phases: [
            phase(1, 13, attack('embers-in-pairs', 'EMBERS IN PAIRS', 'player', 1.22, fan(115, 1, -.72, -.39, .39, .72), { delay: .38, shots: fan(155, 1, -.18, 0, .18) })),
            phase(.64, 21, attack('open-grate', 'OPEN GRATE', 'room', 1.16, ring(10, 124, .1))),
            phase(.31, 32, attack('white-iron', 'WHITE IRON', 'lead', .96, fan(174, 2, -.24, .04, .26)), attack('cooling-cross', 'COOLING CROSS', 'room', 1.06, ring(4, 170, .5), { delay: .38, shots: ring(8, 107, .79) }))
        ] },
    'odin-unbound': { name: 'Odin Unbound', short: 'ODIN UNBOUND', hp: 89, radius: 22, reward: { silver: 40, extra: 'spirit' }, phases: [
            phase(1, 17, attack('spear-of-earth', 'SPEAR OF EARTH', 'lead', 1.29, fan(159, 1, -.34, 0, .34))),
            phase(.74, 21, attack('nine-branches', 'NINE BRANCHES', 'room', 1.18, ring(9, 108, .12), { delay: .42, shots: ring(9, 142, .47) })),
            phase(.49, 25, attack('eye-in-the-root', 'EYE IN THE ROOT', 'player', 1.07, fan(107, 1, -.83, -.51, -.19, .19, .51, .83), { delay: .47, shots: fan(176, 2, -.12, .12) })),
            phase(.25, 32, attack('unwritten-spear', 'UNWRITTEN SPEAR', 'lead', .96, fan(171, 2, -.27, 0, .27)), attack('broken-crown', 'BROKEN CROWN', 'room', 1.03, ring(6, 133, .4), { delay: .39, shots: ring(6, 153, .94) }))
        ] }
};
const foe = (label, family, movement, action, hp, speed, ink, body, traits = {}) => ({ label, family, movement, action, hp, radius: 10, speed, cost: 4, windup: 1.03, cooldown: 1.7, shotSpeed: 137,
    angles: [-.46, 0, .46], ink, body, ...traits });
export const CROWN_ENEMIES = {
    'drowned-root': foe('DROWNED ROOT', 'draugr', 'chase', 'drain', 14, 30, '#acc9af', '#4d695d', { healing: 5 }),
    'ferry-stump': foe('FERRY STUMP', 'sentinel', 'still', 'split', 16, 0, '#e3c694', '#665d51', { angles: [0, 1.57, 3.14, 4.71] }),
    'unwritten-dead': foe('UNWRITTEN DEAD', 'shade', 'retreat', 'blink', 10, 30, '#d8c3e8', '#695576', { blinkCycle: 2 }),
    'root-water-moth': foe('ROOT WATER MOTH', 'wisp', 'orbit', 'echo', 9, 36, '#c7e1d3', '#4e7164', { orbitDirection: -1 }),
    'ember-memory': foe('EMBER MEMORY', 'archer', 'retreat', 'predict', 11, 28, '#f4b479', '#694d4a', { shotSpeed: 179, angles: [-.16, .16] }),
    'unfired-hound': foe('UNFIRED HOUND', 'charger', 'chase', 'dash', 14, 34, '#e8bb96', '#624f49', { repeatDash: true, dashSpeed: 166 }),
    'ashes-collector': foe('ASHES COLLECTOR', 'shade', 'orbit', 'summon', 10, 29, '#ddbea8', '#735e57', { summon: 'ember-spitter' }),
    'banked-idol': foe('BANKED IDOL', 'sentinel', 'retreat', 'ward', 17, 17, '#e9a785', '#7a5551', { contactDamage: 2 }),
    'crown-hornet': foe('CROWN HORNET', 'wisp', 'orbit', 'predict', 9, 41, '#e6dc92', '#686b51', { shotSpeed: 175 }),
    'twig-oracle': foe('TWIG ORACLE', 'shade', 'still', 'heal', 13, 0, '#c2ce83', '#536443', { healing: 4 }),
    'riven-hart': foe('RIVEN HART', 'charger', 'chase', 'dash', 16, 34, '#dcbea0', '#696155', { repeatDash: true, dashSpeed: 169 }),
    'first-root-guard': foe('FIRST ROOT GUARD', 'sentinel', 'chase', 'volley', 18, 19, '#e5d0a2', '#627050', { angles: [0, 1.05, 2.09, 3.14, 4.19, 5.24], contactDamage: 2 })
};
