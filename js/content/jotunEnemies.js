export const JOTUN_ENEMIES = {
    'scree-hound': { label: 'SCREE HOUND', family: 'charger', hp: 8, radius: 10, speed: 38, cost: 3, movement: 'chase', action: 'dash',
        windup: .83, cooldown: 1.56, shotSpeed: 105, angles: [-.52, .52], dashSpeed: 196, ink: '#eee3cc', body: '#706c6d' },
    'ridge-tosser': { label: 'RIDGE TOSSER', family: 'archer', hp: 12, radius: 12, speed: 26, cost: 4, movement: 'retreat', action: 'predict',
        windup: 1.24, cooldown: 1.87, shotSpeed: 170, angles: [-.28, .28], retreatDistance: 130, ink: '#e4d3ba', body: '#806963' },
    'rune-hauler': { label: 'RUNE HAULER', family: 'sentinel', hp: 17, radius: 14, speed: 15, cost: 5, movement: 'chase', action: 'ward',
        windup: 1.29, cooldown: 1.96, shotSpeed: 103, angles: [-.92, -.46, 0, .46, .92], ink: '#d9c5b4', body: '#695d64' },
    'barrow-troll': { label: 'BARROW TROLL', family: 'draugr', hp: 18, radius: 15, speed: 20, cost: 5, movement: 'chase', action: 'contact',
        windup: 0, cooldown: 0, shotSpeed: 0, angles: [], contactDamage: 2, ink: '#ded5af', body: '#70745f' },
    'cairn-crone': { label: 'CAIRN CRONE', family: 'shade', hp: 9, radius: 10, speed: 26, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.16, cooldown: 2.47, shotSpeed: 89, angles: [-.57, .57], summon: 'scree-hound', ink: '#d4d1ef', body: '#6c607d' },
    'slope-wraith': { label: 'SLOPE WRAITH', family: 'wisp', hp: 6, radius: 9, speed: 52, cost: 3, movement: 'orbit', action: 'echo',
        windup: .86, cooldown: 1.51, shotSpeed: 115, angles: [-.51, 0, .61], orbitDirection: 1, ink: '#d6e6f1', body: '#566984' }
};
