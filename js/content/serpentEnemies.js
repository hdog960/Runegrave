export const SERPENT_ENEMIES = {
    'brine-scale': { label: 'BRINE SCALE', family: 'wisp', hp: 7, radius: 9, speed: 44, cost: 3, movement: 'orbit', action: 'echo',
        windup: .9, cooldown: 1.56, shotSpeed: 117, angles: [-.62, 0, .61], orbitDirection: 1, ink: '#bbd6a2', body: '#536d62' },
    'venom-tongue': { label: 'VENOM TONGUE', family: 'archer', hp: 9, radius: 9, speed: 27, cost: 3, movement: 'retreat', action: 'predict',
        windup: 1.08, cooldown: 1.66, shotSpeed: 176, angles: [-.21, .17], retreatDistance: 122, ink: '#d2dc9d', body: '#697749' },
    'scale-keeper': { label: 'SCALE KEEPER', family: 'sentinel', hp: 15, radius: 12, speed: 16, cost: 5, movement: 'chase', action: 'ward',
        windup: 1.25, cooldown: 1.96, shotSpeed: 119, angles: [-1.02, -.5, 0, .5, 1.02], ink: '#d4d9a8', body: '#65765b' },
    'marrow-eel': { label: 'MARROW EEL', family: 'charger', hp: 12, radius: 10, speed: 37, cost: 4, movement: 'chase', action: 'dash',
        windup: .88, cooldown: 1.60, shotSpeed: 118, angles: [-.88, 0, .88], dashSpeed: 206, contactDamage: 2, ink: '#cdddac', body: '#6b7565' },
    'undertow-singer': { label: 'UNDERTOW SINGER', family: 'shade', hp: 12, radius: 10, speed: 25, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.16, cooldown: 2.32, shotSpeed: 115, angles: [-.41, .41], summon: 'brine-scale', ink: '#b6dbd1', body: '#58666b' }
};
