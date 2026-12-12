const fan = (angles, speed, damage = 1) => angles.map(offset => ({ offset, speed, damage }));
const ring = (count, start, speed, damage = 1) => fan(Array.from({ length: count }, (_, index) => start + index * 2 * Math.PI / count), speed, damage);
const attack = (id, label, aim, windup, cooldown, shots) => ({ id, label, aim, windup, cooldown, shots, recovery: .46 });
export const DEEP_REALM_BOSSES = {
    'lintel-wight': { name: 'Lintel Wight', short: 'LINTEL WIGHT', hp: 32, radius: 17, reward: { silver: 14 }, phases: [
            { maxHealth: 1, speed: 20, attacks: [attack('stone-crown', 'STONE CROWN', 'room', 1.12, 1.29, ring(5, .31, 102))] },
            { maxHealth: .45, speed: 31, attacks: [attack('split-lintel', 'SPLIT LINTEL', 'lead', .86, 1.16, fan([-.62, -.14, .14, .62], 134))] }
        ] },
    'icicle-abbess': { name: 'Icicle Abbess', short: 'ICICLE ABBESS', hp: 42, radius: 18, reward: { silver: 20, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [attack('white-choir', 'WHITE CHOIR', 'lead', 1.16, 1.36, fan([-.48, -.24, 0, .24, .48], 130))] },
            { maxHealth: .51, speed: 25, attacks: [{ ...attack('closing-cloister', 'CLOSING CLOISTER', 'room', 1.02, 1.2, ring(6, 0, 119)),
                        followup: { delay: .4, shots: ring(6, Math.PI / 6, 159) } }] }
        ] },
    'quench-master': { name: 'Quench Master', short: 'QUENCH MASTER', hp: 49, radius: 19, reward: { silver: 22, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [attack('black-spray', 'BLACK SPRAY', 'player', 1.09, 1.29, fan([-.76, -.34, .34, .76], 102))] },
            { maxHealth: .48, speed: 25, attacks: [{ ...attack('cold-shock', 'COLD SHOCK', 'lead', .93, 1.21, fan([-.2, 0, .2], 166, 2)),
                        followup: { delay: .39, shots: fan([-.8, -.44, .44, .8], 104) } }] }
        ] },
    'prism-duchess': { name: 'Prism Duchess', short: 'PRISM DUCHESS', hp: 48, radius: 18, reward: { silver: 23, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 24, attacks: [attack('seven-rays', 'SEVEN RAYS', 'room', 1.19, 1.37, ring(7, 0, 113))] },
            { maxHealth: .54, speed: 29, attacks: [attack('cut-glass', 'CUT GLASS', 'lead', .85, 1.1, fan([-.34, -.1, .12, .35], 158)),
                    attack('double-sun', 'DOUBLE SUN', 'player', 1.09, 1.27, fan([-.66, .66, Math.PI - .35, Math.PI + .35], 127, 2))] }
        ] },
    'teasel-steward': { name: 'Teasel Steward', short: 'TEASEL STEWARD', hp: 46, radius: 19, reward: { silver: 22, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 18, attacks: [{ ...attack('burr-seed', 'BURR SEED', 'player', 1.07, 1.35, fan([-.52, 0, .52], 89)),
                        followup: { delay: .44, shots: fan([-.31, .31], 160) } }] },
            { maxHealth: .46, speed: 27, attacks: [attack('bramble-wheel', 'BRAMBLE WHEEL', 'room', .98, 1.17, ring(9, .34, 108)),
                    attack('green-spike', 'GREEN SPIKE', 'lead', .88, 1.14, fan([-.13, .13], 178, 2))] }
        ] },
    'furnace-bishop': { name: 'Furnace Bishop', short: 'FURNACE BISHOP', hp: 62, radius: 20, reward: { silver: 26, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 15, attacks: [attack('braziers', 'BRAZIERS', 'room', 1.22, 1.41, ring(6, Math.PI / 6, 107))] },
            { maxHealth: .64, speed: 23, attacks: [attack('ember-psalm', 'EMBER PSALM', 'player', 1.03, 1.25, fan([-.87, -.46, 0, .46, .87], 120))] },
            { maxHealth: .3, speed: 29, attacks: [{ ...attack('crossed-coals', 'CROSSED COALS', 'room', .95, 1.15, ring(4, 0, 175, 2)),
                        followup: { delay: .35, shots: ring(8, Math.PI / 8, 112) } }] }
        ] },
    'cairn-astronomer': { name: 'Cairn Astronomer', short: 'CAIRN ASTRONOMER', hp: 69, radius: 22, reward: { silver: 29, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 12, attacks: [attack('stone-orbit', 'STONE ORBIT', 'room', 1.18, 1.39, ring(7, Math.PI / 7, 91))] },
            { maxHealth: .65, speed: 20, attacks: [attack('fall-line', 'FALL LINE', 'lead', 1.02, 1.19, fan([-.12, 0, .12], 174, 2))] },
            { maxHealth: .31, speed: 28, attacks: [{ ...attack('broken-sky', 'BROKEN SKY', 'player', 1.02, 1.2, fan([-.84, -.42, 0, .42, .84], 128)),
                        followup: { delay: .43, shots: fan([-.63, -.21, .21, .63], 148) } }] }
        ] }
};
export const DEEP_REALM_GUARDIANS = {
    niflheim: 'icicle-abbess', svartalfheim: 'quench-master', alfheim: 'prism-duchess', vanaheim: 'teasel-steward',
    muspelheim: 'furnace-bishop', jotunheim: 'cairn-astronomer'
};
