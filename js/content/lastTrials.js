export const LAST_TRIAL_GENERATION = 44;
export const LAST_TRIALS = {
    'cedar-reckoning': {
        name: 'Cedar Reckoning', risk: 'Two Mortal Hearts, no bombs and a close cleave. Defeat Cedar Hinge.',
        requires: 'crown-round', restriction: 'bombs', seed: 'trial-cedar-reckoning', geometry: 'three-burial-arches', condition: 'restless-embers',
        waves: [['hinge-sentinel'], ['sawtooth-revenant', 'archer'], ['gatebeetle', 'hinge-sentinel']], boss: 'cedar-hinge',
        art: 'fs-03', starterRelic: 'folded-beard-axe', arenaRelic: 'root-backplate', reward: 'Unstruck Accord', rewardRelic: 'unstruck-accord',
        hearts: 2, bombs: 0, shrineLocked: true
    },
    'white-river-oath': {
        name: 'White River Oath', risk: 'Eira starts with the Balm Pin and a red draught in a whiteout. Defeat the White River Jarl.',
        requires: 'icebound-hunt', hero: 'eira', seed: 'trial-white-river-oath', geometry: 'split-floe-hall', condition: 'whiteout', theme: 'niflheim',
        waves: [['hoarfrost-tatter', 'rime-moth'], ['ice-latch-knight', 'white-shear'], ['snow-blinded-jarl', 'ice-latch-knight']],
        boss: 'white-river-jarl', art: 'fs-16', starterRelic: 'moths-frost-votive', arenaRelic: 'frost-hobble',
        reward: 'White Untorn Ribbon', rewardRelic: 'white-untorn-ribbon', hearts: 4, bombs: 1,
        gear: [{ slot: 'talisman', id: 'balm-pin' }, { slot: 'consumable', id: 'red-draught' }]
    },
    'anvil-quittance': {
        name: 'Anvil Quittance', risk: 'The Iron Boar guards you in the forge. Clear the waves to charge the Boreal Pack.',
        requires: 'forge-debt', seed: 'trial-anvil-quittance', geometry: 'empty-striking-bed', condition: 'pressure-surge', theme: 'svartalfheim',
        waves: [['hammer-lamp', 'anvil-knuckle'], ['temper-knife', 'iron-hound'], ['bronze-flue-dwarf', 'hammer-lamp']],
        boss: 'hammer-of-the-deep', art: 'fs-02', starterRelic: 'drum-of-the-boar', arenaRelic: 'quenched-rivet',
        reward: 'Still Hand Iron', rewardRelic: 'still-hand-iron', hearts: 4, bombs: 1, gear: [{ slot: 'active', id: 'boreal-pack', charge: 3 }]
    },
    'noon-without-shade': {
        name: 'Noon without Shade', risk: 'Two Mortal Hearts and a closed shrine. Use Charm to turn the sunlit foes against each other.',
        requires: 'prism-circuit', seed: 'trial-noon-without-shade', geometry: 'gloss-of-noon', condition: 'calm', theme: 'alfheim',
        waves: [['sunfeather-recluse', 'lantern-deer'], ['burnished-doe', 'prism-spirit'], ['window-of-midday', 'golden-gull']],
        boss: 'midsummer-queen', art: 'fs-17', starterRelic: 'sundial-under-water', arenaRelic: 'burnt-beak-fetish',
        reward: 'Quiet before Dawn', rewardRelic: 'quiet-before-dawn', hearts: 2, bombs: 1, shrineLocked: true
    },
    'weirkeeper': {
        name: 'Weirkeeper', risk: 'No consumables. Carry the Ash Signet through the root snares and into the weir.',
        requires: 'thorn-law', restriction: 'consumables', seed: 'trial-weirkeeper', geometry: 'loam-under-moss', condition: 'root-surge', theme: 'vanaheim',
        waves: [['thornhide-mallow', 'root-tangler'], ['briar-necklace', 'fern-buck'], ['elder-sap-miller', 'briar-necklace']],
        boss: 'antlers-in-the-weir', art: 'fs-13', starterRelic: 'ring-of-stirring-ashes', arenaRelic: 'frosted-whetstone',
        reward: 'Greenwood Vigil', rewardRelic: 'greenwood-vigil', hearts: 5, bombs: 2, gear: [{ slot: 'talisman', id: 'ash-signet' }]
    },
    'sealed-kindling': {
        name: 'Sealed Kindling', risk: 'Charged relics are sealed. Bring three bombs to the Kindling Rite.',
        requires: 'ash-tribute', restriction: 'actives', seed: 'trial-sealed-kindling', geometry: 'double-vent-prow', condition: 'furnace-heat', theme: 'muspelheim',
        waves: [['magma-whittler', 'ash-hound'], ['ash-wheel', 'coal-galloper'], ['coalmouth-lamprey', 'grate-confessor']],
        boss: 'surturs-kindling-rite', art: 'fs-03', starterRelic: 'rose-of-quiet-metal', arenaRelic: 'heartwood-acorn',
        reward: 'Stone of Broken Suns', rewardRelic: 'stone-of-broken-suns', hearts: 4, bombs: 3, shrineLocked: true
    },
    'giants-last-bell': {
        name: 'Giant’s Last Bell', risk: 'Hroth brings a partly charged Thunder Stone into the rockfall. The landing shrine is closed.',
        requires: 'first-winter', hero: 'hroth', seed: 'trial-giants-last-bell', geometry: 'the-tilted-ledge', condition: 'rockfall', theme: 'jotunheim', rank: 'quickened',
        waves: [['runefang-foal', 'scree-hound'], ['loose-cairn-singer', 'troll-knuckler'], ['ridges-fallow-keeper', 'cairn-flutist']],
        boss: 'stone-hewn-jotunn', art: 'fs-08', starterRelic: 'hill-ox-jaw', arenaRelic: 'rime-needle',
        reward: 'Thunder’s Secret Geometry', rewardRelic: 'thunders-secret-geometry', hearts: 4, bombs: 2, shrineLocked: true,
        gear: [{ slot: 'active', id: 'thunder-stone', charge: 2 }]
    },
    'coil-of-silver': {
        name: 'Coil of Silver', risk: 'The current shifts beneath you. Carry the Long Spring into the fight against the Thousand-Scale Crown.',
        requires: 'crown-round', seed: 'trial-coil-of-silver', geometry: 'grooves-in-the-scallop', condition: 'calm', theme: 'serpent', rank: 'ironclad',
        waves: [['venom-winnower', 'toxin-tiller'], ['sideways-jaw', 'scale-keeper'], ['unfinished-scale', 'spine-minder']],
        boss: 'crown-of-a-thousand-scales', art: 'fs-25', starterRelic: 'serpent-razor', arenaRelic: 'well-ring',
        reward: 'Returning Ember Seal', rewardRelic: 'returning-ember-seal', hearts: 5, bombs: 2, gear: [{ slot: 'talisman', id: 'long-spring' }]
    }
};
