const fan = (speed, damage, ...offsets) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, speed, offset = 0) => fan(speed, 1, ...Array.from({ length: count }, (_, index) => offset + 2 * Math.PI * index / count));
function attack(id, label, aim, windup, shots, followup) { return { id, label, aim, windup, shots, followup, recovery: .61, cooldown: 1.14 }; }
export const THREAD_BOSSES = {
    'keeper-of-the-first-anvil': { name: 'Keeper of the First Anvil', short: 'FIRST ANVIL KEEPER', hp: 87, radius: 22, reward: { silver: 39, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [attack('hammer-echo', 'HAMMER ECHO', 'lead', 1.22, fan(143, 1, -.48, 0, .48), { delay: .44, shots: fan(178, 1, -.14, .14) })] },
            { maxHealth: .63, speed: 23, attacks: [attack('frozen-ring', 'FROZEN RING', 'room', 1.1, ring(6, 108, .3), { delay: .35, shots: ring(6, 144, .82) })] },
            { maxHealth: .31, speed: 30, attacks: [attack('stolen-heat', 'STOLEN HEAT', 'player', .97, fan(165, 2, -.63, -.26, .26, .63)),
                    attack('quenched-cross', 'QUENCHED CROSS', 'room', 1, ring(8, 148, .41))] }
        ] },
    'seed-without-shadow': { name: 'Seed Without Shadow', short: 'SEED WITHOUT SHADOW', hp: 93, radius: 22, reward: { silver: 44, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 14, attacks: [attack('closed-petals', 'CLOSED PETALS', 'room', 1.27, ring(7, 103, .2))] },
            { maxHealth: .7, speed: 21, attacks: [attack('seed-rain', 'SEED RAIN', 'lead', 1.12, fan(147, 1, -.91, -.47, 0, .47, .91), { delay: .43, shots: fan(176, 1, -.17, .17) })] },
            { maxHealth: .4, speed: 28, attacks: [attack('unlit-bloom', 'UNLIT BLOOM', 'room', 1.02, ring(10, 138, .31), { delay: .38, shots: ring(5, 164, .63) }), attack('first-shadow', 'FIRST SHADOW', 'player', 1, fan(172, 2, -.21, 0, .21))] }
        ] },
    'unbound-weaver': { name: 'The Unbound Weaver', short: 'UNBOUND WEAVER', hp: 112, radius: 22, reward: { silver: 51, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 19, movement: 'orbit', attacks: [
                    attack('shuttle-flight', 'SHUTTLE FLIGHT', 'player', 1.31, fan(119, 1, -.57, -.29, .29, .57), { delay: .48, shots: fan(160, 1, 0), reaim: true })
                ] },
            { maxHealth: .76, speed: 25, movement: 'retreat', attacks: [
                    attack('woven-ring', 'WOVEN RING', 'room', 1.16, ring(8, 127, .21), { delay: .4, shots: ring(8, 148, .6) })
                ] },
            { maxHealth: .51, speed: 30, movement: 'orbit', attacks: [
                    attack('snare-the-line', 'SNARE THE LINE', 'lead', 1.1, fan(149, 1, -.78, -.38, .38, .78), { delay: .44, shots: fan(179, 2, -.12, .12), reaim: true }),
                    attack('knot-in-the-warp', 'KNOT IN THE WARP', 'room', 1.06, ring(10, 133, .16))
                ] },
            { maxHealth: .24, speed: 33, attacks: [
                    attack('loose-ends', 'LOOSE ENDS', 'room', 1.13, ring(5, 152, .34), { delay: .43, shots: ring(10, 134, .65) }),
                    attack('release-the-weft', 'RELEASE THE WEFT', 'player', .98, fan(173, 1, -.83, -.41, 0, .41, .83), { delay: .49, shots: fan(181, 2, 0), reaim: true })
                ] }
        ] }
};
const spirit = (label, family, movement, action, hp, speed, ink, body, traits = {}) => ({ label, family, movement, action, hp, radius: 10, speed, cost: 4, windup: 1.03, cooldown: 1.7, shotSpeed: 137,
    angles: [-.51, 0, .51], ink, body, ...traits });
export const THREAD_ENEMIES = {
    'minute-keeper': spirit('MINUTE KEEPER', 'archer', 'retreat', 'predict', 13, 24, '#d4e0df', '#4d6368', { shotSpeed: 176 }),
    'heatless-draugr': spirit('HEATLESS DRAUGR', 'draugr', 'chase', 'drain', 16, 31, '#b2cfc5', '#52676d', { healing: 4 }),
    'seam-breaker': spirit('SEAM BREAKER', 'charger', 'chase', 'dash', 16, 34, '#e5b89b', '#6c5c56', { repeatDash: true, dashSpeed: 171 }),
    'forge-acolyte-shade': spirit('ANVIL REVENANT', 'shade', 'retreat', 'echo', 13, 29, '#d5c7d9', '#5d5b6b', { retreatDistance: 105 }),
    'bloom-before-dawn': spirit('BLOOM BEFORE DAWN', 'sentinel', 'still', 'split', 18, 0, '#ead0a1', '#6e6b54', { angles: [0, 1.57, 3.14, 4.71] }),
    'slumbering-sap': spirit('SLUMBERING SAP', 'draugr', 'chase', 'ward', 14, 26, '#c6d58f', '#54634e', { contactDamage: 2 }),
    'beforelight-wasp': spirit('BEFORELIGHT WASP', 'wisp', 'orbit', 'predict', 10, 39, '#f2d596', '#6c7054', { shotSpeed: 181 }),
    'choirless-seed': spirit('CHOIRLESS SEED', 'shade', 'orbit', 'heal', 11, 28, '#acd1bf', '#536a5e', { healing: 5 })
};
