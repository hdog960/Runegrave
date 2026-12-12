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
