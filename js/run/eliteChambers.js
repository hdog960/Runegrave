export const ELITE_GENERATION = 26;
function hunts(family, artBaseId, accent, entries) {
    return entries.map(([id, title, waves]) => ({ id, title, waves, artBaseId, family, accent, rune: 'ᛃ', strength: 1 }));
}
export const ELITE_CHAMBERS = {
    midgard: hunts('ROOT', 'fs-03', '#d3c29d', [
        ['riders-barrow', 'Rider’s Barrow', [['barrow-rider']]],
        ['lantern-pier', 'Lantern Pier', [['root-lantern', 'grave-jenny']]],
        ['burial-chant', 'Burial Chant', [['burial-singer', 'root-lantern'], ['barrow-rider']]],
        ['hammer-wake', 'Hammer Wake', [['vault-hammer', 'husk-shard'], ['root-lantern', 'mound-sapper']]]
    ]),
    niflheim: hunts('SPIRIT', 'fs-16', '#cde7ed', [
        ['white-gallop', 'White Gallop', [['rime-rider', 'rime-moth']]],
        ['vesper-hollow', 'Vesper Hollow', [['winter-vesper', 'white-shear'], ['hail-miser']]],
        ['white-sarcophagus', 'White Sarcophagus', [['rime-sarcophagus', 'frost-wolf'], ['white-shear', 'rime-moth']]]
    ]),
    svartalfheim: hunts('IRON', 'fs-02', '#dec3a3', [
        ['hammer-yoke', 'Hammer Yoke', [['hammer-dog', 'forge-midge']]],
        ['smoke-ledger', 'Smoke Ledger', [['smoke-clerk', 'copper-forgeman'], ['slag-sprite']]],
        ['slag-cradle', 'Slag Cradle', [['slag-rack']]],
        ['slag-truss', 'Slag Truss', [['slag-rack', 'iron-cricket'], ['hammer-dog', 'tongs-construct']]]
    ]),
    alfheim: hunts('FATE', 'fs-17', '#efdfb0', [
        ['daybreak-hunt', 'Daybreak Hunt', [['daybreak-elk', 'glint-wasp']]],
        ['lost-brightness', 'Lost Brightness', [['light-thief', 'solar-finch'], ['glint-wasp', 'sun-moth']]],
        ['sun-loom-close', 'Sun Loom Close', [['sun-loom']]],
        ['sun-loom-room', 'Sun Loom', [['sun-loom', 'prism-spirit'], ['light-thief', 'glass-echo']]]
    ]),
    vanaheim: hunts('ROOT', 'fs-13', '#bfd8ac', [
        ['brake-wood', 'Brake Wood', [['brake-hart', 'teasel-hound']]],
        ['nettle-sanctum', 'Nettle Sanctum', [['nettle-caller', 'thorn-matron'], ['fennel-witch']]],
        ['seed-bowl', 'Seed Bowl', [['seed-tortoise']]],
        ['burr-shelters', 'Burr Shelters', [['seed-tortoise', 'nettle-caller'], ['brake-hart', 'sap-asp']]]
    ]),
    muspelheim: hunts('ASH', 'fs-12', '#edb393', [
        ['coal-parade', 'Coal Parade', [['coal-galloper', 'ember-spitter']]],
        ['the-red-flue', 'The Red Flue', [['red-flue', 'grate-confessor'], ['sparkscribe']]],
        ['spark-liturgy', 'Spark Liturgy', [['sparkscribe', 'firebrand-archer'], ['grate-confessor', 'cinder-parson']]]
    ]),
    jotunheim: hunts('IRON', 'fs-02', '#d8c7b6', [
        ['stone-tracks', 'Stone Tracks', [['stone-hunter', 'scree-hound']]],
        ['cairn-yard', 'Cairn Yard', [['cairn-keeper', 'ravine-skald'], ['ridge-tosser']]],
        ['scree-lane', 'Scree Lane', [['scree-courser']]],
        ['scree-walk', 'Scree Walk', [['scree-courser', 'ravine-skald'], ['stone-hunter', 'slope-wraith']]]
    ]),
    helheim: hunts('SPIRIT', 'fs-25', '#d1c4e0', [
        ['charnel-march', 'Charnel March', [['charnel-lancer', 'river-wight']]],
        ['debtor-weir', 'Debtor Weir', [['ferry-debtor', 'suture-clerk'], ['dead-censer']]],
        ['wake-braziers', 'Wake Braziers', [['wake-brazier', 'suture-clerk'], ['charnel-lancer', 'toll-skein']]]
    ]),
    asgard: hunts('FATE', 'fs-21', '#eddfb6', [
        ['gilded-hunt', 'Gilded Hunt', [['gilded-stag', 'gilded-orb']]],
        ['spear-choir', 'Spear Choir', [['choir-spear', 'vault-mirror'], ['gilt-javelin']]],
        ['oracles-threshold', 'Oracle’s Threshold', [['door-oracle', 'gate-luminant'], ['vault-mirror', 'spearlight']]]
    ]),
    serpent: hunts('SPIRIT', 'fs-25', '#cbd6b2', [
        ['silt-gullet', 'Silt Gullet', [['silt-serpent', 'brine-scale']]],
        ['weir-of-fangs', 'Weir of Fangs', [['venom-weir', 'gut-piper'], ['venom-tongue']]],
        ['marrow-turbine', 'Marrow Turbine', [['jaw-turbine', 'venom-weir'], ['silt-serpent', 'marrow-eel']]]
    ])
};
