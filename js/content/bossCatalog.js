const volley = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, offset, speed, damage = 1) => volley(Array.from({ length: count }, (_, i) => offset + i * 2 * Math.PI / count), speed, damage);
const wardenOffsets = [-.36, -.18, 0, .18, .36];
export const BOSS_CATALOG = {
    'rootbound-warden': {
        name: 'Rootbound Warden', short: 'WARDEN', hp: 28, radius: 18, reward: { silver: 12 },
        phases: [
            { maxHealth: 1, speed: 22, attacks: [
                    { id: 'warden-fan', label: 'WARDEN STRIKE', aim: 'player', windup: 1.05, recovery: .48, cooldown: 1.3, shots: volley(wardenOffsets, 115) }
                ] },
            { maxHealth: .5, speed: 35, attacks: [
                    { id: 'warden-fork', label: 'WARDEN STRIKE', aim: 'player', windup: .66, recovery: .28, cooldown: .75,
                        shots: [...volley(wardenOffsets, 145, 2), ...volley([Math.PI / 2, -Math.PI / 2], 100)] }
                ] }
        ]
    },
    'cinder-jarl': {
        name: 'Cinder Jarl', short: 'JARL', hp: 34, radius: 19, reward: { silver: 16, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 16, attacks: [
                    { id: 'hearth-ring', label: 'HEARTH RING', aim: 'room', windup: .95, recovery: .47, cooldown: 1.16, shots: ring(8, 0, 102) },
                    { id: 'kindling-fan', label: 'KINDLING FAN', aim: 'player', windup: .85, recovery: .5, cooldown: .96, shots: volley([-.36, 0, .36], 132) }
                ] },
            { maxHealth: .5, speed: 28, attacks: [
                    { id: 'furnace-bloom', label: 'FURNACE BLOOM', aim: 'room', windup: .80, recovery: .36, cooldown: .87, shots: ring(10, Math.PI / 10, 124) },
                    { id: 'cinder-forks', label: 'CINDER FORKS', aim: 'player', windup: .78, recovery: .42, cooldown: .91,
                        shots: [...volley([-.44, .44], 137, 2), ...volley([-.94, 0, .94], 107)] }
                ] }
        ]
    },
    'barrow-bell': {
        name: 'Barrow Bell', short: 'BELL', hp: 32, radius: 18, reward: { silver: 14, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 8, attacks: [
                    { id: 'cross-toll', label: 'CROSS TOLL', aim: 'player', windup: 1.13, recovery: .42, cooldown: .92, shots: ring(4, 0, 146) },
                    { id: 'echo-toll', label: 'ECHO TOLL', aim: 'player', windup: .84, recovery: .5, cooldown: 1.12,
                        shots: [...volley([-.24, .24], 142), ...volley([-.10, .10], 94)] }
                ] },
            { maxHealth: .55, speed: 13, attacks: [
                    { id: 'severed-bells', label: 'SEVERED BELLS', aim: 'player', windup: .85, recovery: .40, cooldown: .79,
                        shots: [...ring(4, Math.PI / 4, 127), ...volley([0], 150, 2)] }
                ] },
            { maxHealth: .24, speed: 20, attacks: [
                    { id: 'final-toll', label: 'FINAL TOLL', aim: 'player', windup: .73, recovery: .38, cooldown: .78,
                        shots: [...volley([-.65, 0, .65], 150, 2), ...volley([-1.28, -.31, .31, 1.28], 112)] },
                    { id: 'ringing-crypt', label: 'RINGING CRYPT', aim: 'room', windup: .79, recovery: .33, cooldown: .83, shots: ring(8, Math.PI / 8, 130) }
                ] }
        ]
    }
};
export const BOSS_IDS = Object.keys(BOSS_CATALOG);
export const DEFAULT_BOSS = 'rootbound-warden';
export function bossPhaseAt(healthRatio, definition) {
    return definition.phases.reduce((current, phase, index) => healthRatio <= phase.maxHealth ? index + 1 : current, 1);
}
