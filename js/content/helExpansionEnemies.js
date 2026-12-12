export const HEL_EXPANSION_ENEMIES = {
    'unseated-judge': { label: 'UNSEATED JUDGE', family: 'sentinel', hp: 18, radius: 12, speed: 16, cost: 5, movement: 'chase', action: 'ward',
        windup: 1.32, cooldown: 1.97, shotSpeed: 120, angles: [-1, -.51, 0, .51, 1], ink: '#c7b4e9', body: '#594b6c' },
    'hollow-skald': { label: 'HOLLOW SKALD', family: 'shade', hp: 11, radius: 10, speed: 24, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.14, cooldown: 2.42, shotSpeed: 108, angles: [-.38, .38], summon: 'wake-moth', ink: '#d7c5dc', body: '#6e5572' },
    'wake-moth': { label: 'WAKE MOTH', family: 'wisp', hp: 5, radius: 8, speed: 49, cost: 2, movement: 'orbit', action: 'echo',
        windup: .83, cooldown: 1.43, shotSpeed: 111, angles: [-.67, 0, .45], orbitDirection: -1, ink: '#d7d1f0', body: '#5a567b' },
    'oarless-dead': { label: 'OARLESS DEAD', family: 'draugr', hp: 14, radius: 11, speed: 29, cost: 4, movement: 'chase', action: 'contact',
        windup: 0, cooldown: 0, shotSpeed: 0, angles: [], contactDamage: 2, ink: '#b5d3c7', body: '#485e60' },
    'grave-stitcher': { label: 'GRAVE STITCHER', family: 'archer', hp: 8, radius: 9, speed: 28, cost: 3, movement: 'retreat', action: 'predict',
        windup: 1.04, cooldown: 1.59, shotSpeed: 173, angles: [-.12, .19], retreatDistance: 116, ink: '#dabbd6', body: '#72546e' },
    'seam-rider': { label: 'SEAM RIDER', family: 'charger', hp: 12, radius: 10, speed: 33, cost: 4, movement: 'chase', action: 'dash',
        windup: .96, cooldown: 1.61, shotSpeed: 112, angles: [-.86, 0, .86], dashSpeed: 198, contactDamage: 2, ink: '#b4d7d5', body: '#505d6f' }
};
