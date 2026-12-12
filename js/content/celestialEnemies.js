export const CELESTIAL_ENEMIES = {
    'sun-disc': { label: 'SUN DISC', family: 'wisp', hp: 9, radius: 9, speed: 41, cost: 3, movement: 'orbit', action: 'echo',
        windup: .92, cooldown: 1.56, shotSpeed: 124, angles: [-.82, 0, .61], orbitDirection: -1, ink: '#ffe9b1', body: '#99764d' },
    'gilt-javelin': { label: 'GILT JAVELIN', family: 'archer', hp: 10, radius: 9, speed: 30, cost: 4, movement: 'retreat', action: 'predict',
        windup: 1.05, cooldown: 1.68, shotSpeed: 183, angles: [-.11, .18], retreatDistance: 122, ink: '#fae1a9', body: '#8d7c61' },
    'bridge-engine': { label: 'BRIDGE ENGINE', family: 'sentinel', hp: 16, radius: 13, speed: 17, cost: 5, movement: 'chase', action: 'ward',
        windup: 1.21, cooldown: 1.91, shotSpeed: 109, angles: [-1.12, -.52, 0, .52, 1.12], ink: '#ecd3a1', body: '#797264' },
    'meridian-steed': { label: 'MERIDIAN STEED', family: 'charger', hp: 13, radius: 12, speed: 34, cost: 4, movement: 'chase', action: 'dash',
        windup: .86, cooldown: 1.56, shotSpeed: 110, angles: [-.8, 0, .8], dashSpeed: 193, contactDamage: 2, ink: '#ebcb92', body: '#8f6c5c' },
    'constellation-keeper': { label: 'CONSTELLATION KEEPER', family: 'shade', hp: 11, radius: 10, speed: 25, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.13, cooldown: 2.41, shotSpeed: 113, angles: [-.49, .49], summon: 'sun-disc', ink: '#e4d5e9', body: '#786177' }
};
