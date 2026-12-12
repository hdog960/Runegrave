const shots = (speed, damage, offsets) => offsets.map(offset => ({ offset, speed, damage }));
export const FAFNIR = { name: 'Fáfnir', short: 'FÁFNIR', hp: 88, radius: 22, reward: { silver: 36, extra: 'spirit' }, phases: [
        { maxHealth: 1, speed: 17, attacks: [
                { id: 'hoard-breath', label: 'HOARD BREATH', aim: 'player', windup: 1.17, recovery: .53, cooldown: 1.36, shots: shots(126, 1, [-.76, -.38, 0, .38, .76]) }
            ] },
        { maxHealth: .68, speed: 23, attacks: [
                { id: 'scales-wheel', label: 'SCALES WHEEL', aim: 'room', windup: 1.13, recovery: .5, cooldown: 1.21,
                    shots: shots(106, 1, Array.from({ length: 8 }, (_, index) => index * Math.PI / 4)),
                    followup: { delay: .42, shots: shots(157, 1, Array.from({ length: 8 }, (_, index) => (index + .5) * Math.PI / 4)) } }
            ] },
        { maxHealth: .29, speed: 33, attacks: [
                { id: 'last-ember', label: 'LAST EMBER', aim: 'lead', windup: .99, recovery: .51, cooldown: 1.12,
                    shots: shots(166, 2, [-.52, -.21, .21, .52]), followup: { delay: .38, shots: shots(118, 1, [-.92, 0, .92]) } }
            ] }
    ] };
export const FORSAKEN_FAFNIR = { name: 'Forsaken Fáfnir', short: 'FORSAKEN FÁFNIR', hp: 112, radius: 22, reward: { silver: 41, extra: 'spirit' }, phases: [
        { maxHealth: 1, speed: 22, attacks: [
                { id: 'ember-debt', label: 'EMBER DEBT', aim: 'lead', windup: 1.18, recovery: .49, cooldown: 1.14,
                    shots: shots(154, 1, [-.7, -.36, .36, .7]), followup: { delay: .46, shots: shots(170, 1, [-.12, .12]) } }
            ] },
        { maxHealth: .74, speed: 28, attacks: [
                { id: 'forsaken-scales', label: 'FORSAKEN SCALES', aim: 'room', windup: 1.12, recovery: .48, cooldown: 1.12,
                    shots: shots(116, 1, Array.from({ length: 10 }, (_, index) => index * Math.PI / 5)),
                    followup: { delay: .39, shots: shots(150, 1, Array.from({ length: 10 }, (_, index) => (index + .5) * Math.PI / 5)) } }
            ] },
        { maxHealth: .42, speed: 34, attacks: [
                { id: 'hoard-fangs', label: 'HOARD FANGS', aim: 'player', windup: 1.03, recovery: .48, cooldown: 1.03,
                    shots: shots(152, 2, [-.8, -.41, .41, .8]), followup: { delay: .37, shots: shots(173, 1, [-.22, 0, .22]) } }
            ] },
        { maxHealth: .19, speed: 38, attacks: [
                { id: 'cold-hoard-cross', label: 'COLD HOARD CROSS', aim: 'room', windup: .96, recovery: .46, cooldown: 1.01,
                    shots: shots(183, 2, [0, Math.PI / 2, Math.PI, -Math.PI / 2]),
                    followup: { delay: .33, shots: shots(129, 1, Array.from({ length: 8 }, (_, index) => (index + .5) * Math.PI / 4)) } }
            ] }
    ] };
