const spread = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, start, speed, damage = 1) => spread(Array.from({ length: count }, (_, index) => start + 2 * Math.PI * index / count), speed, damage);
export const MUSPEL_BOSS_DEFINITIONS = {
    'cinder-thegn': { name: 'Cinder Thegn', short: 'CINDER THEGN', hp: 61, radius: 20, reward: { silver: 26, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 22, attacks: [
                    { id: 'cinder-crook', label: 'CINDER CROOK', aim: 'player', windup: 1.13, recovery: .51, cooldown: 1.38, shots: spread([-.6, 0, .6], 124) },
                    { id: 'ember-track', label: 'EMBER TRACK', aim: 'lead', windup: 1.03, recovery: .49, cooldown: 1.28, shots: spread([-.14, .14], 171) }
                ] },
            { maxHealth: .58, speed: 29, attacks: [
                    { id: 'thegns-road', label: 'THEGN’S ROAD', aim: 'room', windup: 1.06, recovery: .48, cooldown: 1.16, shots: ring(6, 0, 109),
                        followup: { delay: .42, shots: ring(6, Math.PI / 6, 135) } }
                ] },
            { maxHealth: .28, speed: 37, attacks: [
                    { id: 'molten-standard', label: 'MOLTEN STANDARD', aim: 'player', windup: .91, recovery: .47, cooldown: 1.03, shots: spread([-.8, -.38, .38, .8], 144, 2) }
                ] }
        ] },
    'basalt-queen': { name: 'Basalt Queen', short: 'BASALT QUEEN', hp: 73, radius: 22, reward: { silver: 32, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [
                    { id: 'basalt-wings', label: 'BASALT WINGS', aim: 'room', windup: 1.20, recovery: .56, cooldown: 1.51, shots: spread([-1.12, -.56, .56, 1.12], 108) },
                    { id: 'furnace-point', label: 'FURNACE POINT', aim: 'lead', windup: 1.1, recovery: .52, cooldown: 1.34, shots: spread([0], 182, 2) }
                ] },
            { maxHealth: .64, speed: 23, attacks: [
                    { id: 'queens-steps', label: 'QUEEN’S STEPS', aim: 'room', windup: 1.07, recovery: .48, cooldown: 1.22, shots: ring(8, Math.PI / 8, 104),
                        followup: { delay: .48, shots: ring(8, 0, 121) } }
                ] },
            { maxHealth: .31, speed: 32, attacks: [
                    { id: 'basalt-corona', label: 'BASALT CORONA', aim: 'room', windup: .97, recovery: .46, cooldown: 1.1, shots: ring(10, 0, 117),
                        followup: { delay: .37, shots: ring(5, Math.PI / 5, 145, 2) } },
                    { id: 'quenchline', label: 'QUENCHLINE', aim: 'lead', windup: .86, recovery: .45, cooldown: 1.07, shots: spread([-.25, .25], 161, 2) }
                ] }
        ] }
};
