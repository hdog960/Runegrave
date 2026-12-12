export const FINAL_ENEMY_GENERATION = 41;
const wave = (id, title, waves, artBaseId, accent) => ({ id, title, waves, artBaseId, accent, family: 'FATE', rune: 'ᚾ', strength: 1 });
export const FINAL_CHAMBERS = {
    midgard: [
        wave('rust-bound-doors', 'Rust-Bound Doors', [['hinge-sentinel'], ['gatebeetle', 'sawtooth-revenant']], 'fs-03', '#c8ab85'),
        wave('darkening-road', 'The Darkening Road', [['sawtooth-revenant'], ['hinge-sentinel']], 'fs-13', '#b7a27b')
    ],
    niflheim: [
        wave('thawing-causeway', 'The Thawing Causeway', [['ice-latch-knight', 'hoarfrost-tatter'], ['snow-blinded-jarl']], 'fs-16', '#c7e0df'),
        wave('thin-ice-doors', 'Doors upon Thin Ice', [['hoarfrost-tatter'], ['ice-latch-knight']], 'fs-17', '#9fc4cd')
    ],
    svartalfheim: [
        wave('flue-in-the-deep', 'A Flue in the Deep', [['hammer-lamp', 'temper-knife'], ['bronze-flue-dwarf']], 'fs-02', '#cabb9c'),
        wave('shuttered-vent', 'The Shuttered Vent', [['bronze-flue-dwarf'], ['temper-knife']], 'fs-04', '#dfac9a')
    ],
    alfheim: [
        wave('noon-at-the-shutters', 'Noon at the Shutters', [['sunfeather-recluse', 'burnished-doe'], ['window-of-midday']], 'fs-17', '#edd89f'),
        wave('copper-in-the-lawn', 'Copper in the Lawn', [['burnished-doe'], ['sunfeather-recluse']], 'fs-19', '#cdbc98')
    ],
    vanaheim: [
        wave('rings-of-the-miller', 'The Miller’s Rings', [['briar-necklace', 'thornhide-mallow'], ['elder-sap-miller']], 'fs-13', '#a9c291'),
        wave('moss-and-marrow', 'Moss and Marrow', [['thornhide-mallow'], ['briar-necklace']], 'fs-16', '#b0c591')
    ],
    muspelheim: [
        wave('pits-of-hot-shavings', 'Pits of Hot Shavings', [['magma-whittler', 'ash-wheel'], ['coalmouth-lamprey']], 'fs-03', '#dd8b63'),
        wave('wide-cinder-rings', 'Wide Cinder Rings', [['ash-wheel'], ['magma-whittler']], 'fs-05', '#e3a97e')
    ],
    jotunheim: [
        wave('call-on-the-ridge', 'A Call on the Ridge', [['runefang-foal', 'loose-cairn-singer'], ['ridges-fallow-keeper']], 'fs-08', '#cdb79e'),
        wave('loose-across-stone', 'Loose across Stone', [['loose-cairn-singer'], ['ridges-fallow-keeper']], 'fs-09', '#bfa997')
    ],
    helheim: [
        wave('hire-the-oarless', 'Hire the Oarless', [['skein-tugger', 'oarless-fare'], ['dead-sail-steward']], 'fs-25', '#aebcbf'),
        wave('unstrung-by-the-water', 'Unstrung by the Water', [['oarless-fare'], ['skein-tugger']], 'fs-23', '#a3b2d5')
    ],
    asgard: [
        wave('cantor-under-bronze', 'Cantor under Bronze', [['sky-tithe-jerfalcon', 'valhall-runner'], ['gate-bronze-cantor']], 'fs-12', '#ddd0ac'),
        wave('across-the-iron-eaves', 'Across the Iron Eaves', [['valhall-runner'], ['sky-tithe-jerfalcon']], 'fs-16', '#cfc5de')
    ],
    serpent: [
        wave('mouth-of-the-backwash', 'Mouth of the Backwash', [['venom-winnower', 'sideways-jaw'], ['unfinished-scale']], 'fs-25', '#a6bc92'),
        wave('slipped-plates', 'The Slipped Plates', [['unfinished-scale'], ['venom-winnower']], 'fs-24', '#b1cc9b')
    ]
};
