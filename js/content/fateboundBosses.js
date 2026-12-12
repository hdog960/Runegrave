const fan = (speed, damage, ...offsets) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, speed, offset = 0) => fan(speed, 1, ...Array.from({ length: count }, (_, index) => offset + 2 * Math.PI * index / count));
const attack = (id, label, aim, windup, shots, followup) => ({ id, label, aim, windup, shots, followup, recovery: .46, cooldown: 1.08 });
export const FATEBOUND_BOSSES = {
    'ash-vowguard-awakened': { name: 'Awakened Ash Vowguard', short: 'AWAKENED VOWGUARD', hp: 55, radius: 20, reward: { silver: 23, extra: 'bomb' }, phases: [
            { maxHealth: 1, speed: 23, attacks: [attack('wake-the-ash', 'WAKE THE ASH', 'room', 1.1, ring(6, 110, .25), { delay: .42, shots: ring(6, 133, .69) })] },
            { maxHealth: .57, speed: 30, attacks: [attack('lash-of-coals', 'LASH OF COALS', 'lead', .95, fan(151, 1, -.39, -.13, .13, .39))] },
            { maxHealth: .29, speed: 35, attacks: [attack('iron-funeral', 'IRON FUNERAL', 'player', .88, fan(165, 2, -.20, 0, .20))] }
        ] },
    'hel-unveiled': { name: 'Hel Unveiled', short: 'HEL UNVEILED', hp: 88, radius: 21, reward: { silver: 36, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 17, attacks: [attack('river-veils', 'RIVER VEILS', 'room', 1.2, ring(7, 105, .22))] },
            { maxHealth: .72, speed: 23, attacks: [attack('the-pale-hand', 'PALE HAND', 'player', 1.00, fan(120, 1, -.8, -.4, 0, .4, .8), { delay: .42, shots: fan(158, 1, -.19, .19) })] },
            { maxHealth: .43, speed: 28, attacks: [attack('death-tide', 'DEATH TIDE', 'room', 1.02, ring(10, 133, .37), { delay: .36, shots: ring(5, 164, .70) })] },
            { maxHealth: .21, speed: 34, attacks: [attack('last-stitch', 'LAST STITCH', 'lead', .87, fan(179, 2, -.27, 0, .27))] }
        ] },
    'storm-throne-echo': { name: 'Echo of the Storm Throne', short: 'STORM THRONE ECHO', hp: 92, radius: 22, reward: { silver: 39, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 21, attacks: [attack('storm-prongs', 'STORM PRONGS', 'lead', 1.17, fan(156, 1, -.45, -.15, .15, .45))] },
            { maxHealth: .7, speed: 25, attacks: [attack('wheel-of-oaths', 'WHEEL OF OATHS', 'room', 1.09, ring(8, 124, .16), { delay: .39, shots: ring(8, 147, .49) })] },
            { maxHealth: .41, speed: 31, attacks: [attack('throne-passage', 'THRONE PASSAGE', 'player', .96, fan(130, 1, -.92, -.57, -.2, .2, .57, .92))] },
            { maxHealth: .23, speed: 36, attacks: [attack('gilded-thunder', 'GILDED THUNDER', 'lead', .86, fan(183, 2, -.2, .0, .2))] }
        ] },
    'odin-last-root': { name: 'Odin of the Last Root', short: 'ODIN OF THE LAST ROOT', hp: 113, radius: 22, reward: { silver: 49, extra: 'spirit' }, phases: [
            { maxHealth: 1, speed: 22, attacks: [attack('root-compass', 'ROOT COMPASS', 'room', 1.15, ring(8, 116, .33), { delay: .38, shots: ring(8, 149, .70) })] },
            { maxHealth: .77, speed: 27, attacks: [attack('forgotten-prophecy', 'FORGOTTEN PROPHECY', 'lead', 1, fan(157, 1, -.65, -.3, 0, .3, .65))] },
            { maxHealth: .5, speed: 32, attacks: [attack('spear-and-earth', 'SPEAR AND EARTH', 'player', .99, fan(147, 1, -.79, -.48, -.15, .15, .48, .79), { delay: .35, shots: fan(185, 2, -.11, .11) })] },
            { maxHealth: .26, speed: 36, attacks: [attack('last-root', 'LAST ROOT', 'room', .92, ring(12, 152, .18)),
                    attack('cut-the-crown', 'CUT THE CROWN', 'lead', .83, fan(184, 2, -.24, 0, .24))] }
        ] }
};
