const arc = (speed, ...offsets) => offsets.map(offset => ({ offset, speed, damage: 1 }));
const lance = (speed, ...offsets) => offsets.map(offset => ({ offset, speed, damage: 2 }));
const ring = (count, speed, tilt = 0) => arc(speed, ...Array.from({ length: count }, (_, index) => tilt + Math.PI * 2 * index / count));
const cast = (id, label, aim, windup, shots, followup, cooldown = 1.05) => ({ id, label, aim, windup, shots, followup, cooldown, recovery: .46 });
const phase = (maxHealth, speed, attacks, movement) => ({ maxHealth, speed, attacks, movement });
const guardian = (name, hp, radius, silver, extra, phases) => ({ name, short: name.toUpperCase(), hp, radius, reward: { silver, extra }, phases });
export const FINAL_GUARDIAN_GENERATION = 42;
export const FINAL_GUARDIANS = {
    'cedar-hinge': guardian('Cedar Hinge', 58, 18, 24, 'spirit', [
        phase(1, 18, [cast('cedar-slats', 'CEDAR SLATS', 'player', 1.08, arc(104, -.78, -.45, .25, .57)),
            cast('unlatched', 'UNLATCHED', 'room', 1.19, ring(5, 111, .18))], 'orbit'),
        phase(.58, 29, [cast('hinge-returns', 'HINGE RETURNS', 'lead', 1.05, lance(151, -.28, .28), { delay: .49, shots: arc(112, -.70, -.31, .31, .70), reaim: true })], 'retreat')
    ]),
    'furnace-widow': guardian('Furnace Widow', 76, 19, 30, 'bomb', [
        phase(1, 18, [cast('clinker-stitch', 'CLINKER STITCH', 'player', 1.22, arc(105, -.96, -.62, -.28), { delay: .41, shots: arc(131, .17, .46, .79) })], 'retreat'),
        phase(.69, 23, [cast('widows-veil', 'WIDOW’S VEIL', 'room', 1.08, ring(7, 122, .12)),
            cast('mourning-fan', 'MOURNING FAN', 'lead', 1.16, arc(160, -.55, -.14, .25, .57))], 'orbit'),
        phase(.32, 34, [cast('clinker-storm', 'CLINKER STORM', 'room', 1.01, ring(5, 162, .52), { delay: .37, shots: ring(11, 94, .15) })])
    ]),
    'shrouded-iceherd': guardian('Shrouded Iceherd', 74, 20, 29, 'spirit', [
        phase(1, 17, [cast('rime-graze', 'RIME GRAZE', 'room', 1.25, ring(6, 89, .43)),
            cast('herders-road', 'HERDER’S ROAD', 'lead', 1.12, lance(173, 0))], 'orbit'),
        phase(.56, 29, [cast('snow-herd', 'SNOW HERD', 'player', 1.07, arc(125, -.87, -.53, 0, .53, .87), { delay: .43, shots: lance(162, -.12, .12), reaim: true })]),
        phase(.25, 37, [cast('lost-herd', 'LOST HERD', 'room', .87, ring(7, 142, .32))], 'retreat')
    ]),
    'hall-warden-of-wax': guardian('Hall Warden of Wax', 96, 21, 36, 'spirit', [
        phase(1, 16, [cast('candle-ends', 'CANDLE ENDS', 'player', 1.27, arc(95, -.75, -.41, -.08, .25, .58))], 'retreat'),
        phase(.72, 26, [cast('lantern-ward', 'LANTERN WARD', 'room', 1.11, ring(8, 130, .40)),
            cast('grave-dip', 'GRAVE DIP', 'lead', .99, lance(170, -.19, .19))], 'orbit'),
        phase(.42, 31, [cast('melting-line', 'MELTING LINE', 'lead', 1.09, arc(116, -.77, -.39, 0, .39, .77), { delay: .45, shots: lance(167, 0), reaim: true })]),
        phase(.20, 37, [cast('final-melt', 'FINAL MELT', 'room', .91, ring(10, 128, .10), { delay: .37, shots: ring(5, 155, .54) })], 'retreat')
    ]),
    'sky-altar-witness': guardian('Sky Altar Witness', 96, 21, 35, 'bomb', [
        phase(1, 18, [cast('azure-test', 'AZURE TEST', 'lead', 1.19, arc(146, -.70, -.23, .23, .70)),
            cast('vaulted-sky', 'VAULTED SKY', 'room', 1.26, ring(10, 93, .28))], 'orbit'),
        phase(.63, 27, [cast('altar-draw', 'ALTAR DRAW', 'player', 1.13, lance(159, -.17, .17), { delay: .39, shots: arc(119, -.85, -.41, .41, .85) })], 'retreat'),
        phase(.29, 40, [cast('azure-verdict', 'AZURE VERDICT', 'lead', .95, arc(194, 0), { delay: .48, shots: lance(154, -.60, 0, .60), reaim: true })])
    ]),
    'silver-eye-valkyrie': guardian('Silver-Eye Valkyrie', 105, 21, 39, 'spirit', [
        phase(1, 21, [cast('silver-dive', 'SILVER DIVE', 'lead', 1.07, lance(183, 0)),
            cast('wing-marks', 'WING MARKS', 'player', 1.18, arc(131, -.74, -.27, .27, .74))], 'orbit'),
        phase(.71, 27, [cast('pinion-wall', 'PINION WALL', 'room', 1.15, ring(9, 135, .13))], 'retreat'),
        phase(.44, 34, [cast('downfall-muster', 'DOWNFALL MUSTER', 'lead', 1.04, arc(118, -.90, -.40, .40, .90), { delay: .46, shots: lance(179, 0), reaim: true })], 'orbit'),
        phase(.19, 44, [cast('second-descent', 'SECOND DESCENT', 'room', .93, ring(5, 147, .72), { delay: .36, shots: ring(8, 124, .44) })])
    ]),
    'gullet-glassback': guardian('Gullet Glassback', 98, 22, 38, 'bomb', [
        phase(1, 15, [cast('rib-rattle', 'RIB RATTLE', 'room', 1.28, ring(7, 111, .39)),
            cast('funnel-tooth', 'FUNNEL TOOTH', 'player', 1.13, arc(144, -.92, -.52, -.20, .20, .52, .92))], 'retreat'),
        phase(.67, 24, [cast('glass-teeth', 'GLASS TEETH', 'player', 1.09, lance(155, -.53, .53), { delay: .49, shots: arc(177, -.24, .24), reaim: true })], 'orbit'),
        phase(.33, 33, [cast('split-glass', 'SPLIT GLASS', 'room', .98, ring(11, 123, .10))])
    ]),
    'crown-of-a-thousand-scales': guardian('Thousand-Scale Crown', 114, 22, 44, 'spirit', [
        phase(1, 19, [cast('crown-splay', 'CROWN SPLAY', 'room', 1.20, ring(10, 116, .40))], 'orbit'),
        phase(.74, 27, [cast('crown-eddy', 'CROWN EDDY', 'player', 1.09, arc(127, -1.15, -.57, 0, .57, 1.15), { delay: .44, shots: arc(154, -.21, .21), reaim: true })], 'retreat'),
        phase(.45, 34, [cast('crown-tides', 'CROWN TIDES', 'room', 1.02, ring(6, 170, .26), { delay: .37, shots: ring(8, 105, .31) })]),
        phase(.21, 42, [cast('heart-scallop', 'HEART SCALLOP', 'lead', .94, lance(174, -.37, 0, .37)),
            cast('crown-rebound', 'CROWN REBOUND', 'player', .99, arc(148, -.82, -.51, -.16, .16, .51, .82))], 'orbit')
    ]),
    'lantern-at-the-ferry': guardian('Lantern at the Ferry', 101, 20, 38, 'spirit', [
        phase(1, 15, [cast('ferry-beacon', 'FERRY BEACON', 'room', 1.28, ring(6, 90, .80), { delay: .41, shots: ring(6, 138, .28) })], 'retreat'),
        phase(.65, 24, [cast('lantern-in-reed', 'LANTERN IN REED', 'lead', 1.05, arc(149, -.59, -.17, .17, .59)),
            cast('tug-of-the-oar', 'TUG OF THE OAR', 'room', 1.15, ring(8, 113, .16))], 'orbit'),
        phase(.31, 35, [cast('last-crossing-light', 'LAST CROSSING LIGHT', 'player', 1.01, lance(160, -.55, .55), { delay: .48, shots: lance(187, 0), reaim: true })])
    ]),
    'white-river-jarl': guardian('White River Jarl', 80, 20, 31, 'spirit', [
        phase(1, 14, [cast('winter-on-water', 'WINTER ON WATER', 'room', 1.26, ring(8, 112, .14))], 'retreat'),
        phase(.66, 24, [cast('frozen-shoal', 'FROZEN SHOAL', 'player', 1.06, arc(117, -.81, -.42, 0, .42, .81), { delay: .43, shots: arc(152, -.47, .47), reaim: true })], 'orbit'),
        phase(.30, 33, [cast('jarl-last-floe', 'JARL’S LAST FLOE', 'lead', .98, lance(167, -.24, .24))])
    ]),
    'hammer-of-the-deep': guardian('Hammer of the Deep', 88, 21, 33, 'bomb', [
        phase(1, 18, [cast('anvils-in-rain', 'ANVILS IN RAIN', 'room', 1.19, ring(4, 165, 0)),
            cast('strike-the-forge', 'STRIKE THE FORGE', 'player', 1.22, arc(123, -.81, -.31, .31, .81))]),
        phase(.62, 26, [cast('shattered-anvil', 'SHATTERED ANVIL', 'lead', 1.04, lance(173, -.30, .30), { delay: .44, shots: ring(7, 98, .20) })], 'orbit'),
        phase(.27, 37, [cast('slagbreak', 'SLAGBREAK', 'room', .93, ring(8, 145, .42))], 'retreat')
    ]),
    'midsummer-queen': guardian('Midsummer Queen', 85, 20, 33, 'spirit', [
        phase(1, 16, [cast('rays-of-fealty', 'RAYS OF FEALTY', 'lead', 1.26, arc(137, -.79, -.39, 0, .39, .79))], 'orbit'),
        phase(.68, 22, [cast('summer-parhelia', 'SUMMER PARHELIA', 'room', 1.09, ring(9, 132, .22)),
            cast('hot-whisper', 'HOT WHISPER', 'player', 1.11, lance(157, -.31, .31))], 'retreat'),
        phase(.34, 32, [cast('noon-oath', 'NOON OATH', 'lead', 1.08, arc(127, -.58, -.21, .21, .58), { delay: .37, shots: lance(189, 0), reaim: true })], 'orbit')
    ]),
    'antlers-in-the-weir': guardian('Antlers in the Weir', 91, 21, 34, 'spirit', [
        phase(1, 18, [cast('willow-tangles', 'WILLOW TANGLES', 'player', 1.20, arc(99, -.88, -.49, -.13, .13, .49, .88))], 'retreat'),
        phase(.62, 26, [cast('reed-ring', 'REED RING', 'room', 1.09, ring(7, 122, .51), { delay: .42, shots: ring(5, 153, .20) })], 'orbit'),
        phase(.28, 38, [cast('antler-cross', 'ANTLER CROSS', 'lead', .98, lance(168, -.71, .71)),
            cast('weir-spill', 'WEIR SPILL', 'player', 1.07, arc(119, -.51, 0, .51), { delay: .46, shots: lance(168, 0), reaim: true })])
    ]),
    'surturs-kindling-rite': guardian('Surtr’s Kindling Rite', 104, 22, 41, 'bomb', [
        phase(1, 16, [cast('kindling-crossing', 'KINDLING CROSSING', 'room', 1.27, ring(7, 119, .35))], 'orbit'),
        phase(.76, 22, [cast('kindling-drift', 'KINDLING DRIFT', 'player', 1.12, arc(97, -.77, -.41, -.10, .21, .52, .83), { delay: .48, shots: arc(149, -.25, .25) })], 'retreat'),
        phase(.46, 29, [cast('furnace-door', 'FURNACE DOOR', 'lead', .99, lance(178, -.14, .14))], 'orbit'),
        phase(.22, 39, [cast('warm-embers', 'WARM EMBERS', 'room', .91, ring(10, 106, .55), { delay: .33, shots: ring(6, 164, .39) })])
    ]),
    'stone-hewn-jotunn': guardian('Stone-Hewn Jötunn', 113, 22, 42, 'spirit', [
        phase(1, 17, [cast('hewn-tablets', 'HEWN TABLETS', 'room', 1.23, ring(6, 105, .17)),
            cast('thrown-menhir', 'THROWN MENHIR', 'lead', 1.17, lance(180, 0))]),
        phase(.68, 25, [cast('shard-name', 'SHARD NAME', 'player', 1.13, arc(131, -.72, -.33, 0, .33, .72), { delay: .44, shots: lance(164, -.34, .34), reaim: true })], 'orbit'),
        phase(.37, 32, [cast('scree-hymn', 'SCREE HYMN', 'room', 1.04, ring(10, 133, .25))], 'retreat'),
        phase(.16, 40, [cast('jotunn-dawn', 'JÖTUNN DAWN', 'lead', .94, arc(111, -1.05, -.53, .53, 1.05), { delay: .38, shots: lance(177, 0), reaim: true })])
    ])
};
