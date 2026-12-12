const spread = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const coils = (amount, angle, speed, damage = 1) => spread(Array.from({ length: amount }, (_, index) => angle + 2 * Math.PI * index / amount), speed, damage);
export const SERPENT_BOSSES = {
    'jaws-warden': { name: 'Warden of the Jaws', short: 'JAWS WARDEN', hp: 65, radius: 20, reward: { silver: 24, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 19, attacks: [
                    { id: 'returning-tide', label: 'RETURNING TIDE', aim: 'room', windup: 1.24, recovery: .60, cooldown: 1.41, shots: spread([0, .33, Math.PI, Math.PI + .33], 106) },
                    { id: 'hinge-spit', label: 'HINGE SPIT', aim: 'lead', windup: 1.08, recovery: .56, cooldown: 1.33, shots: spread([-.15, .16], 179) }
                ] },
            { maxHealth: .65, speed: 23, attacks: [
                    { id: 'coastal-forks', label: 'COASTAL FORKS', aim: 'player', windup: 1.15, recovery: .48, cooldown: 1.21, shots: spread([-1.13, -.63, -.27, .27, .63, 1.13], 129) }
                ] },
            { maxHealth: .27, speed: 35, attacks: [
                    { id: 'closing-jaws', label: 'CLOSING JAWS', aim: 'lead', windup: .91, recovery: .43, cooldown: 1.1, shots: spread([-.42, 0, .42], 152, 2),
                        followup: { delay: .4, shots: spread([-.2, .2], 163) } }
                ] }
        ] },
    jormungandr: { name: 'Jörmungandr', short: 'JÖRMUNGANDR', hp: 93, radius: 22, reward: { silver: 45, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [
                    { id: 'forked-fangs', label: 'FORKED FANGS', aim: 'lead', windup: 1.22, recovery: .64, cooldown: 1.45, shots: spread([-.21, 0, .21], 175, 2) },
                    { id: 'coil-shed', label: 'COIL SHED', aim: 'room', windup: 1.13, recovery: .55, cooldown: 1.28, shots: coils(6, 0, 108) }
                ] },
            { maxHealth: .66, speed: 24, attacks: [
                    { id: 'tide-spine', label: 'TIDE SPINE', aim: 'room', windup: 1.11, recovery: .53, cooldown: 1.32, shots: coils(8, Math.PI / 8, 116),
                        followup: { delay: .43, shots: coils(8, 0, 129) } }
                ] },
            { maxHealth: .32, speed: 32, attacks: [
                    { id: 'venom-crown', label: 'VENOM CROWN', aim: 'room', windup: 1.03, recovery: .51, cooldown: 1.19, shots: coils(10, 0, 122),
                        followup: { delay: .35, shots: coils(5, Math.PI / 5, 155, 2) } },
                    { id: 'world-bite', label: 'WORLD BITE', aim: 'lead', windup: .97, recovery: .48, cooldown: 1.03, shots: spread([-.38, -.1, .1, .38], 157, 2) }
                ] }
        ] }
};
