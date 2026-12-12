const fan = (speed, ...offsets) => offsets.map(offset => ({ offset, speed, damage: 1 }));
const ring = (count, speed, offset = 0) => fan(speed, ...Array.from({ length: count }, (_, i) => offset + 2 * Math.PI * i / count));
const heavy = (shots) => shots.map(shot => ({ ...shot, damage: 2 }));
const strike = (label, aim, windup, shots, followup) => ({ id: label.toLowerCase().replaceAll(' ', '-'), label, aim, windup, shots, followup, recovery: .46, cooldown: 1.17 });
const phase = (maxHealth, speed, ...attacks) => ({ maxHealth, speed, attacks });
function guardian(name, hp, radius, silver, extra, ...phases) {
    return { name, short: name.toUpperCase(), hp, radius, reward: { silver, extra }, phases };
}
export const ELITE_BOSSES = {
    'flint-marshal': guardian('Flint Marshal', 38, 18, 17, 'bomb', phase(1, 20, strike('FLINT RAIN', 'lead', 1.09, fan(131, -.6, -.24, .24, .6))), phase(.46, 31, strike('MARCH CROSS', 'room', .94, ring(4, 154), { delay: .38, shots: ring(6, 107, .52) }))),
    'mound-mother': guardian('Mound Mother', 42, 18, 18, 'spirit', phase(1, 13, strike('GRAVE SEEDS', 'room', 1.22, ring(7, 94, .24))), phase(.48, 25, strike('GRAVE SPINDLE', 'lead', .97, fan(145, -.35, .05, .44), { delay: .42, shots: fan(175, -.18, .18) }))),
    'forge-acolyte': guardian('Forge Acolyte', 51, 20, 23, 'bomb', phase(1, 20, strike('OPEN BELLOWS', 'player', 1.15, fan(115, -.8, -.39, .39, .8))), phase(.53, 29, strike('BOLT HAMMER', 'lead', .95, heavy(fan(172, -.13, .13))), strike('ASHEN WHEEL', 'room', 1.08, ring(9, 113, .35)))),
    'chimney-crown': guardian('Chimney Crown', 54, 20, 24, 'bomb', phase(1, 18, strike('SPIRAL SOOT', 'room', 1.15, ring(6, 97), { delay: .43, shots: ring(6, 136, .52) })), phase(.47, 31, strike('SMOKE RANK', 'player', .99, fan(137, -.64, -.35, 0, .35, .64)))),
    'ice-vesper': guardian('Ice Vesper', 49, 19, 21, 'spirit', phase(1, 17, strike('WHITE BELLS', 'room', 1.22, ring(5, 114), { delay: .4, shots: ring(5, 142, .63) })), phase(.44, 28, strike('FROZEN CHIME', 'lead', 1.0, fan(156, -.46, -.11, .1, .49)))),
    'north-lantern': guardian('North Lantern', 55, 20, 24, 'spirit', phase(1, 18, strike('LAMP FROST', 'player', 1.15, fan(121, -.61, -.22, .22, .61))), phase(.5, 30, strike('WINTER GATE', 'room', 1.04, ring(8, 112, .39)), strike('SNOW SPEAR', 'lead', .91, heavy(fan(175, 0))))),
    'river-confessor': guardian('River Confessor', 62, 21, 26, 'spirit', phase(1, 16, strike('DEBTS DUE', 'player', 1.19, fan(93, -.66, 0, .66), { delay: .55, shots: fan(151, -.39, .39) })), phase(.65, 21, strike('MORTAL TIDE', 'room', 1.06, ring(9, 112, .3))), phase(.31, 31, strike('LAST PAYMENT', 'lead', .93, heavy(fan(162, -.28, 0, .28))))),
    'wake-prior': guardian('Wake Prior', 65, 21, 29, 'spirit', phase(1, 17, strike('BLACK CENSER', 'room', 1.19, ring(6, 94))), phase(.59, 22, strike('CENSER VEIL', 'lead', 1.08, fan(154, -.55, -.22, .15, .53))), phase(.28, 31, strike('WAKE DUST', 'room', .94, ring(4, 156, .78), { delay: .37, shots: ring(8, 118) }))),
    'spear-luminant': guardian('Spear Luminant', 64, 20, 27, 'spirit', phase(1, 21, strike('LUMEN SPEAR', 'lead', 1.08, fan(179, -.27, 0, .27))), phase(.62, 25, strike('FIRST REFRACTION', 'room', 1.04, ring(7, 105, .22))), phase(.29, 32, strike('SPEAR COMPANY', 'player', .88, heavy(fan(157, -.65, -.31, .31, .65))))),
    'golden-liegeman': guardian('Golden Liegeman', 69, 21, 30, 'bomb', phase(1, 15, strike('FALLEN BANNERS', 'room', 1.26, ring(5, 92, .1), { delay: .48, shots: ring(10, 128, .31) })), phase(.49, 29, strike('BANNER TINES', 'lead', .96, fan(158, -.77, -.36, 0, .36, .77)))),
    'judges-celestial': guardian('Celestial Judge', 74, 21, 32, 'spirit', phase(1, 17, strike('HIGH VERDICT', 'room', 1.2, ring(8, 105))), phase(.67, 23, strike('GOLD SEAL', 'lead', 1.02, fan(169, -.27, -.09, .1, .33))), phase(.33, 31, strike('SEALED VERDICT', 'room', .95, heavy(ring(6, 148, .52)), { delay: .36, shots: ring(6, 109) }))),
    'lamp-regent': guardian('Lamp Regent', 76, 22, 34, 'spirit', phase(1, 14, strike('LOW LAMPS', 'player', 1.19, fan(107, -.91, -.5, .5, .91))), phase(.64, 21, strike('LAMP LATTICE', 'room', 1.08, ring(11, 113, .28))), phase(.3, 32, strike('REGENT GLARE', 'lead', .91, heavy(fan(170, -.36, 0, .36)), { delay: .42, shots: fan(124, -.68, .68) }))),
    'harbor-bishop': guardian('Harbor Bishop', 73, 22, 33, 'bomb', phase(1, 15, strike('SKIFF FOG', 'room', 1.22, ring(6, 90), { delay: .48, shots: ring(6, 145, .52) })), phase(.64, 22, strike('SHORE TINES', 'player', 1.06, fan(134, -.7, -.24, .24, .7))), phase(.31, 31, strike('BROKEN HARBOR', 'lead', .98, heavy(fan(168, -.37, .03, .42))))),
    'drowned-bailiff': guardian('Drowned Bailiff', 76, 22, 34, 'spirit', phase(1, 17, strike('TALLY CHAINS', 'player', 1.19, fan(110, -.72, -.53, .53, .72))), phase(.58, 22, strike('PAID PASSAGE', 'room', 1.03, ring(9, 112, .35))), phase(.3, 30, strike('UNPAID CROSS', 'room', .95, heavy(ring(4, 157)), { delay: .37, shots: ring(8, 111, .39) }))),
    'gullet-matron': guardian('Gullet Matron', 70, 21, 30, 'spirit', phase(1, 18, strike('BITTER TIDE', 'room', 1.13, ring(7, 96))), phase(.64, 23, strike('GULLET SPINE', 'lead', 1.01, fan(155, -.46, -.13, .12, .45))), phase(.33, 33, strike('GULLET FANGS', 'player', .91, heavy(fan(141, -.62, -.25, .25, .62))))),
    'venom-bailiff': guardian('Venom Bailiff', 73, 21, 32, 'bomb', phase(1, 17, strike('VENOM CLAIM', 'player', 1.18, fan(97, -.64, .64), { delay: .49, shots: fan(149, -.38, 0, .38) })), phase(.47, 31, strike('BILE WHEEL', 'room', .98, ring(9, 117, .34)), strike('LAST CLAIM', 'lead', .91, heavy(fan(174, -.11, .11))))),
    'heart-surgeon': guardian('Coil Surgeon', 82, 22, 35, 'spirit', phase(1, 17, strike('WOUND THREAD', 'room', 1.2, ring(8, 104, .39))), phase(.67, 23, strike('SEVER LOOP', 'player', 1.08, fan(119, -.8, -.4, -.1, .1, .4, .8))), phase(.31, 32, strike('FINAL SUTURE', 'lead', .92, heavy(fan(172, -.24, .24)), { delay: .36, shots: fan(130, -.64, .09, .66) }))),
    'coiled-margrave': guardian('Coiled Margrave', 88, 22, 36, 'bomb', phase(1, 14, strike('IRON COIL', 'room', 1.26, ring(6, 94))), phase(.63, 23, strike('FOLDING COIL', 'lead', 1.11, fan(151, -.64, -.22, .22, .64))), phase(.29, 34, strike('COIL BURST', 'room', .96, heavy(ring(8, 148)), { delay: .41, shots: ring(8, 111, .39) })))
};
export const ELITE_CHAMPIONS = {
    rootvault: ['flint-marshal', 'mound-mother'],
    'ashen-vault': ['forge-acolyte', 'chimney-crown'],
    'frost-crossing': ['ice-vesper', 'north-lantern'],
    'halls-of-hel': ['river-confessor', 'wake-prior'],
    'shattered-causeway': ['spear-luminant', 'golden-liegeman'],
    valaskjalf: ['judges-celestial', 'lamp-regent'],
    'nastrond-shore': ['harbor-bishop', 'drowned-bailiff'],
    'serpent-gullet': ['gullet-matron', 'venom-bailiff'],
    'serpent-heart': ['heart-surgeon', 'coiled-margrave']
};
