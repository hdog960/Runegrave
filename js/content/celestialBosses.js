const spray = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const halo = (count, start, speed, damage = 1) => spray(Array.from({ length: count }, (_, index) => start + 2 * Math.PI * index / count), speed, damage);
export const CELESTIAL_BOSSES = {
    'meridian-sentinel': { name: 'Meridian Sentinel', short: 'MERIDIAN SENTINEL', hp: 67, radius: 21, reward: { silver: 29, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 19, attacks: [
                    { id: 'meridian-lines', label: 'MERIDIAN LINES', aim: 'room', windup: 1.19, recovery: .53, cooldown: 1.48, shots: spray([0, .35, Math.PI, Math.PI + .35], 114) },
                    { id: 'sun-needle', label: 'SUN NEEDLE', aim: 'lead', windup: 1.04, recovery: .51, cooldown: 1.33, shots: spray([0], 188, 2) }
                ] },
            { maxHealth: .61, speed: 25, attacks: [
                    { id: 'first-parallax', label: 'FIRST PARALLAX', aim: 'room', windup: 1.09, recovery: .49, cooldown: 1.25, shots: halo(7, 0, 117),
                        followup: { delay: .41, shots: halo(7, Math.PI / 7, 131) } }
                ] },
            { maxHealth: .29, speed: 32, attacks: [
                    { id: 'crossed-noon', label: 'CROSSED NOON', aim: 'lead', windup: .91, recovery: .46, cooldown: 1.1, shots: spray([-.36, 0, .36], 154, 2) }
                ] }
        ] },
    'vault-advocate': { name: 'Vault Advocate', short: 'VAULT ADVOCATE', hp: 81, radius: 22, reward: { silver: 35, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [
                    { id: 'council-arc', label: 'COUNCIL ARC', aim: 'player', windup: 1.28, recovery: .52, cooldown: 1.49, shots: spray([-1.10, -.56, 0, .56, 1.1], 109) },
                    { id: 'citation', label: 'CITATION', aim: 'lead', windup: 1.08, recovery: .55, cooldown: 1.44, shots: spray([-.08, .08], 176, 2) }
                ] },
            { maxHealth: .64, speed: 23, attacks: [
                    { id: 'far-shadows', label: 'FAR SHADOWS', aim: 'room', windup: 1.11, recovery: .5, cooldown: 1.21, shots: halo(8, 0, 113),
                        followup: { delay: .38, shots: halo(8, Math.PI / 8, 134) } }
                ] },
            { maxHealth: .30, speed: 34, attacks: [
                    { id: 'gold-decree', label: 'GOLD DECREE', aim: 'player', windup: .91, recovery: .47, cooldown: 1.06, shots: spray([-.65, -.24, .24, .65], 157, 2) },
                    { id: 'halls-stillness', label: 'HALL’S STILLNESS', aim: 'room', windup: 1.06, recovery: .5, cooldown: 1.08, shots: halo(10, 0, 112),
                        followup: { delay: .40, shots: halo(5, Math.PI / 5, 153, 2) } }
                ] }
        ] }
};
