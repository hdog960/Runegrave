const spread = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, offset, speed, damage = 1) => spread(Array.from({ length: count }, (_, index) => offset + 2 * Math.PI * index / count), speed, damage);
export const JOTUN_BOSSES = {
    'ridge-father': { name: 'Ridge Father', short: 'RIDGE FATHER', hp: 76, radius: 23, reward: { silver: 31, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [
                    { id: 'ridge-fall', label: 'RIDGE FALL', aim: 'lead', windup: 1.32, recovery: .66, cooldown: 1.55, shots: spread([-.21, 0, .21], 153, 2) },
                    { id: 'broken-apron', label: 'BROKEN APRON', aim: 'player', windup: 1.18, recovery: .61, cooldown: 1.48, shots: spread([-1.11, -.55, 0, .55, 1.11], 111) }
                ] },
            { maxHealth: .62, speed: 22, attacks: [
                    { id: 'cairn-circle', label: 'CAIRN CIRCLE', aim: 'room', windup: 1.20, recovery: .55, cooldown: 1.27, shots: ring(8, 0, 103),
                        followup: { delay: .44, shots: ring(8, Math.PI / 8, 130) } }
                ] },
            { maxHealth: .28, speed: 34, attacks: [
                    { id: 'father-hammer', label: 'FATHER’S HAMMER', aim: 'lead', windup: .94, recovery: .52, cooldown: 1.11, shots: spread([-.38, -.11, .11, .38], 161, 2) }
                ] }
        ] },
    'stone-matron': { name: 'Stone Matron', short: 'STONE MATRON', hp: 82, radius: 23, reward: { silver: 35, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 18, attacks: [
                    { id: 'chain-sweep', label: 'CHAIN SWEEP', aim: 'player', windup: 1.21, recovery: .64, cooldown: 1.49, shots: spread([-1.2, -.77, -.34, .34, .77, 1.2], 114) },
                    { id: 'matron-plumb', label: 'MATRON’S PLUMB', aim: 'lead', windup: 1.09, recovery: .55, cooldown: 1.40, shots: spread([0], 192, 2) }
                ] },
            { maxHealth: .63, speed: 22, attacks: [
                    { id: 'vault-key', label: 'VAULT KEY', aim: 'room', windup: 1.14, recovery: .52, cooldown: 1.28, shots: ring(7, 0, 117),
                        followup: { delay: .45, shots: ring(7, Math.PI / 7, 129) } }
                ] },
            { maxHealth: .33, speed: 31, attacks: [
                    { id: 'talus-storm', label: 'TALUS STORM', aim: 'room', windup: 1.03, recovery: .48, cooldown: 1.14, shots: ring(10, 0, 123),
                        followup: { delay: .39, shots: ring(5, Math.PI / 5, 155, 2) } },
                    { id: 'stone-obligation', label: 'STONE OBLIGATION', aim: 'lead', windup: .91, recovery: .48, cooldown: 1.05, shots: spread([-.29, 0, .29], 167, 2) }
                ] }
        ] }
};
