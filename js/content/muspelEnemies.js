export const MUSPEL_ENEMIES = {
    'ash-phoenix': { label: 'ASH PHOENIX', family: 'wisp', hp: 7, radius: 9, speed: 47, cost: 3, movement: 'orbit', action: 'echo',
        windup: .89, cooldown: 1.46, shotSpeed: 112, angles: [-.55, .1, .64], orbitDirection: -1, ink: '#ffc58e', body: '#a65c4a' },
    'cinder-witch': { label: 'CINDER WITCH', family: 'shade', hp: 8, radius: 9, speed: 25, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.18, cooldown: 2.27, shotSpeed: 95, angles: [-.47, .47], summon: 'ash-phoenix', ink: '#f2aa83', body: '#6f4648' },
    'basalt-brute': { label: 'BASALT BRUTE', family: 'draugr', hp: 14, radius: 13, speed: 23, cost: 4, movement: 'chase', action: 'contact',
        windup: 0, cooldown: 0, shotSpeed: 0, angles: [], contactDamage: 2, ink: '#f39872', body: '#604641' },
    'firebrand-archer': { label: 'FIREBRAND', family: 'archer', hp: 7, radius: 9, speed: 28, cost: 3, movement: 'retreat', action: 'predict',
        windup: .91, cooldown: 1.4, shotSpeed: 177, angles: [-.09, .3], retreatDistance: 118, ink: '#fbc992', body: '#83564a' },
    'slag-boar': { label: 'SLAG BOAR', family: 'charger', hp: 11, radius: 11, speed: 32, cost: 4, movement: 'chase', action: 'dash',
        windup: .92, cooldown: 1.58, shotSpeed: 115, angles: [-.84, 0, .84], dashSpeed: 205, contactDamage: 2, ink: '#fcc18f', body: '#794a40' },
    'magma-tender': { label: 'MAGMA TENDER', family: 'sentinel', hp: 11, radius: 12, speed: 14, cost: 4, movement: 'chase', action: 'ward',
        windup: 1.23, cooldown: 1.87, shotSpeed: 106, angles: [-.92, -.32, 0, .34, .91], ink: '#f4be91', body: '#79504d' }
};
