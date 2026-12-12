const pattern = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const circle = (count, start, speed, damage = 1) => pattern(Array.from({ length: count }, (_, index) => start + 2 * Math.PI * index / count), speed, damage);
const aimed = (id, label, windup, cooldown, shots, aim = 'player') => ({ id, label, windup, cooldown, shots, aim, recovery: .48 });
export const CHECKPOINT_BOSSES = {
    'moss-lord': { name: 'Moss Lord', short: 'MOSS LORD', hp: 35, radius: 17, reward: { silver: 16, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 19, attacks: [aimed('briar-fan', 'BRIAR FAN', 1.08, 1.47, pattern([-.57, -.2, .2, .57], 116))] },
            { maxHealth: .47, speed: 28, attacks: [aimed('root-cross', 'ROOT CROSS', .9, 1.1, circle(4, Math.PI / 4, 114), 'room'),
                    aimed('burrow-spear', 'BURROW SPEAR', .82, 1.15, pattern([-.1, .1], 158, 2), 'lead')] }
        ] },
    'kiln-matron': { name: 'Kiln Matron', short: 'KILN MATRON', hp: 45, radius: 19, reward: { silver: 21, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 21, attacks: [{ ...aimed('kiln-bank', 'KILN BANK', 1.04, 1.34, pattern([-.7, .7], 92)),
                        followup: { delay: .42, shots: pattern([-.28, 0, .28], 142) } }] },
            { maxHealth: .53, speed: 31, attacks: [aimed('kindled-flare', 'KINDLED FLARE', .93, 1.15, circle(8, 0, 125), 'room'),
                    aimed('swept-embers', 'SWEPT EMBERS', .84, 1.04, pattern([-.42, -.14, .14, .42], 136), 'lead')] }
        ] },
    'white-reaver': { name: 'White Reaver', short: 'WHITE REAVER', hp: 47, radius: 18, reward: { silver: 22, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 24, attacks: [aimed('ice-fork', 'ICE FORK', 1.12, 1.33, pattern([-.45, 0, .45], 144)),
                    aimed('white-crown', 'WHITE CROWN', 1.04, 1.35, circle(7, 0, 102), 'room')] },
            { maxHealth: .44, speed: 36, attacks: [{ ...aimed('blind-snow', 'BLIND SNOW', .9, 1.08, circle(6, 0, 118), 'room'),
                        followup: { delay: .34, shots: circle(6, Math.PI / 6, 156) } }] }
        ] },
    'censer-keeper': { name: 'Censer Keeper', short: 'CENSER KEEPER', hp: 57, radius: 20, reward: { silver: 25, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 15, attacks: [{ ...aimed('incense-cloud', 'INCENSE CLOUD', 1.07, 1.39, circle(5, 0, 83), 'room'),
                        followup: { delay: .51, shots: circle(5, Math.PI / 5, 132) } }] },
            { maxHealth: .5, speed: 24, attacks: [aimed('veil-piercer', 'VEIL PIERCER', .87, 1.15, pattern([-.24, 0, .24], 160, 2), 'lead'),
                    aimed('censer-cinders', 'CENSER CINDERS', .98, 1.18, pattern([-.84, -.42, 0, .42, .84], 111))] }
        ] },
    'sun-judge': { name: 'Sun Judge', short: 'SUN JUDGE', hp: 63, radius: 20, reward: { silver: 28, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 22, attacks: [aimed('ray-line', 'RAY LINE', 1.13, 1.38, pattern([-.21, -.07, .07, .21], 177), 'lead')] },
            { maxHealth: .49, speed: 31, attacks: [aimed('judges-diadem', 'JUDGE’S DIADEM', .94, 1.12, circle(10, Math.PI / 10, 111), 'room'),
                    aimed('verdict-spokes', 'VERDICT SPOKES', .83, 1.1, pattern([-.88, -.28, .28, .88], 148, 2))] }
        ] },
    'gold-harbinger': { name: 'Gold Harbinger', short: 'GOLD HARBINGER', hp: 70, radius: 21, reward: { silver: 31, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 16, attacks: [aimed('gold-gates', 'GOLD GATES', 1.19, 1.4, pattern([-Math.PI / 2, -.42, .42, Math.PI / 2], 111), 'room')] },
            { maxHealth: .7, speed: 22, attacks: [aimed('ray-shards', 'RAY SHARDS', 1.02, 1.3, pattern([-.46, -.17, .17, .46], 162), 'lead')] },
            { maxHealth: .36, speed: 31, attacks: [{ ...aimed('last-corona', 'LAST CORONA', .93, 1.11, circle(8, 0, 104), 'room'),
                        followup: { delay: .39, shots: circle(8, Math.PI / 8, 133, 2) } }] }
        ] },
    'wreck-king': { name: 'Wreck King', short: 'WRECK KING', hp: 72, radius: 22, reward: { silver: 31, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [aimed('wreck-wake', 'WRECK WAKE', 1.1, 1.42, pattern([-.68, -.34, 0, .34, .68], 103))] },
            { maxHealth: .63, speed: 23, attacks: [aimed('tide-tines', 'TIDE TINES', .99, 1.29, pattern([-.56, 0, .56], 147, 2), 'lead')] },
            { maxHealth: .34, speed: 32, attacks: [{ ...aimed('breaker-wheel', 'BREAKER WHEEL', .91, 1.1, circle(9, 0, 107), 'room'),
                        followup: { delay: .36, shots: circle(9, Math.PI / 9, 113) } }] }
        ] },
    'cairn-horn': { name: 'Cairn Horn', short: 'CAIRN HORN', hp: 43, radius: 18, reward: { silver: 18, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 19, attacks: [aimed('grave-note', 'GRAVE NOTE', 1.12, 1.44, pattern([-.38, .38], 144))] },
            { maxHealth: .46, speed: 30, attacks: [{ ...aimed('horn-swell', 'HORN SWELL', .91, 1.17, circle(5, Math.PI / 5, 91), 'room'),
                        followup: { delay: .43, shots: pattern([-.23, .23], 163, 2) } }] }
        ] },
    'forge-captain': { name: 'Forge Captain', short: 'FORGE CAPTAIN', hp: 56, radius: 20, reward: { silver: 24, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 22, attacks: [aimed('fire-rake', 'FIRE RAKE', 1.13, 1.39, pattern([-.8, -.4, 0, .4, .8], 123)),
                    aimed('iron-pike', 'IRON PIKE', .98, 1.31, pattern([0], 186, 2), 'lead')] },
            { maxHealth: .47, speed: 32, attacks: [{ ...aimed('forge-beat', 'FORGE BEAT', .94, 1.2, circle(8, 0, 112), 'room'),
                        followup: { delay: .48, shots: pattern([-.37, 0, .37], 152) } }] }
        ] },
    'thorn-magistrate': { name: 'Thorn Magistrate', short: 'THORN JUDGE', hp: 58, radius: 19, reward: { silver: 24, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 20, attacks: [{ ...aimed('thorn-witness', 'THORN WITNESS', 1.09, 1.35, pattern([-.66, 0, .66], 106)),
                        followup: { delay: .37, shots: pattern([-.33, .33], 138) } }] },
            { maxHealth: .52, speed: 31, attacks: [aimed('green-sentence', 'GREEN SENTENCE', .9, 1.21, circle(9, Math.PI / 9, 119), 'room'),
                    aimed('root-lash', 'ROOT LASH', .84, 1.14, pattern([-.21, 0, .21], 147, 2), 'lead')] }
        ] },
    'ghost-tallyman': { name: 'Ghost Tallyman', short: 'GHOST TALLYMAN', hp: 66, radius: 20, reward: { silver: 27, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [aimed('pale-debt', 'PALE DEBT', 1.15, 1.37, pattern([-.5, 0, .5], 132))] },
            { maxHealth: .65, speed: 24, attacks: [aimed('echo-count', 'ECHO COUNT', 1.04, 1.25, circle(7, Math.PI / 7, 113), 'room')] },
            { maxHealth: .33, speed: 32, attacks: [{ ...aimed('total-owed', 'TOTAL OWED', .83, 1.06, pattern([-.4, 0, .4], 157, 2), 'lead'),
                        followup: { delay: .33, shots: pattern([-.84, .84], 112) } }] }
        ] }
};
