import { EINHERJAR_ARENAS, EINHERJAR_CHALLENGE, EINHERJAR_PAR, einherjarTime } from '../run/einherjar.js';
import { LAST_TRIALS } from './lastTrials.js';
export const HOARD_TRIAL = 'hoard-trials';
export const FORSAKEN_HOARD = 'forsaken-hoard';
export const isHoardTrial = (id) => id === HOARD_TRIAL || id === FORSAKEN_HOARD;
export const CHALLENGES = {
    [FORSAKEN_HOARD]: { name: 'Forsaken Hoard', risk: 'Faster waves and tighter silver. A more dangerous Fáfnir guards the last chamber.',
        seed: 'forsaken-hoard', geometry: 'ring-of-witnesses', condition: 'calm', waves: [['barrow-rider', 'ember-spitter']], boss: 'forsaken-fafnir',
        art: 'fs-12', starterRelic: 'wyrd-fang', arenaRelic: 'wyrd-bracer', reward: 'Forsaken Claw', bombs: 1 },
    [HOARD_TRIAL]: { name: 'Hoard Trials', risk: 'Three waves of arenas with trading breaks. Defeat Fáfnir.', seed: 'hoard-trials',
        geometry: 'ring-of-witnesses', condition: 'calm', waves: [['draugr', 'ember-spitter']], boss: 'fafnir', art: 'fs-12',
        starterRelic: 'wyrd-fang', arenaRelic: 'wyrd-bracer', reward: 'Fáfnir’s Scale', bombs: 2 },
    'ember-watch': { name: 'Ember Watch', risk: 'Faster ember pads. Begin with two bombs.', seed: 'trial-ember-watch', geometry: 'furnace-span',
        condition: 'restless-embers', waves: [['draugr', 'wisp'], ['archer', 'charger'], ['ash-hound', 'ember-spitter']], boss: 'rootbound-warden',
        art: 'fs-03', starterRelic: 'wyrd-fang', arenaRelic: 'shieldroot', reward: 'Watcher’s Wick', bombs: 2 },
    'rime-hunt': { name: 'Rime Hunt', risk: 'Rime Mist and an Ironclad foe in the final wave.', seed: 'trial-rime-hunt', geometry: 'waystone-crossing',
        condition: 'rime-mist', waves: [['rime-moth', 'rime-moth'], ['spear-wight', 'bone-stalker'], ['rime-bell', 'ash-hound']], boss: 'barrow-bell',
        art: 'fs-16', starterRelic: 'rime-compass', arenaRelic: 'forge-chime', reward: 'Rime Hunter’s Horn', bombs: 2, rank: 'ironclad' },
    'iron-fate': { name: 'Iron Fate', risk: 'Begin with two Mortal Hearts. Face a Quickened champion.', seed: 'trial-iron-fate', geometry: 'broken-shield',
        condition: 'calm', waves: [['charger', 'archer'], ['spear-wight', 'ember-spitter'], ['ash-hound', 'thread-seer']], boss: 'cinder-jarl',
        art: 'fs-07', starterRelic: 'rusted-oath', arenaRelic: 'guardian-torc', reward: 'Iron Victory Knot', bombs: 2, rank: 'quickened', hearts: 2 },
    'woven-dark': { name: 'Woven Dark', risk: 'Blind Runes conceal the arena’s reward.', seed: 'trial-woven-dark', geometry: 'split-vault',
        condition: 'blind-runes', waves: [['shade', 'grave-herald'], ['knot-weaver', 'rime-moth'], ['shard-husk', 'ash-siphon']], boss: 'barrow-bell',
        art: 'fs-23', starterRelic: 'glimmer-horn', arenaRelic: 'hel-glass', reward: 'Weaver’s Lantern', bombs: 1 },
    'last-vow': { name: 'The Last Vow', risk: 'The landing shrine cannot heal you. Defeat the Ash Vowguard.', seed: 'trial-last-vow', geometry: 'great-hearth',
        condition: 'veiled-map', waves: [['spear-wight', 'rime-moth'], ['ash-siphon', 'shard-husk'], ['grave-herald', 'thread-seer', 'bone-stalker']],
        boss: 'ash-vowguard', art: 'fs-12', starterRelic: 'mercy-chain', arenaRelic: 'ember-torque', reward: 'Last Vow Seal', bombs: 2, shrineLocked: true },
    'glacier-watch': {
        name: 'Glacier Watch', risk: 'Frost pads slow movement. A Quickened summoner leads the last wave.',
        seed: 'trial-glacier-watch', geometry: 'pillar-passage', condition: 'black-ice', theme: 'niflheim', rank: 'quickened',
        waves: [['rime-surveyor', 'ice-midge'], ['white-ram', 'ice-midge'], ['rime-summoner', 'frost-wolf']], boss: 'rime-thegn',
        art: 'fs-16', starterRelic: 'seam-shears', arenaRelic: 'lament-bone', reward: 'Surveyor’s Rune', bombs: 2
    },
    'forge-debt': {
        name: 'Forge Debt', risk: 'Molten vents and overhead presses. The landing shrine starts closed.',
        seed: 'trial-forge-debt', geometry: 'iron-choir', condition: 'pressure-surge', theme: 'svartalfheim', shrineLocked: true,
        waves: [['slag-gull', 'tongs-construct'], ['ore-tally', 'slag-gull'], ['stamp-guard', 'iron-hound']], boss: 'foundry-engine',
        art: 'fs-02', starterRelic: 'dwarf-forged-edge', arenaRelic: 'trial-brace', reward: 'Paid in Iron', bombs: 3
    },
    'prism-circuit': {
        name: 'Prism Circuit', risk: 'Sun blooms flash and burn. Begin with two Mortal Hearts.',
        seed: 'trial-prism-circuit', geometry: 'cairn-wheel', condition: 'calm', theme: 'alfheim', hearts: 2,
        waves: [['glass-finch', 'sun-moth'], ['dawn-spear', 'glass-finch'], ['mirror-satyr', 'prism-spirit']], boss: 'golden-hart',
        art: 'fs-17', starterRelic: 'heartwood-acorn', arenaRelic: 'seam-shears', reward: 'Prism Banner', bombs: 2
    },
    'bramble-oath': {
        name: 'Bramble Oath', risk: 'Root snares awaken more often. An Ironclad foe guards the third wave.',
        seed: 'trial-bramble-oath', geometry: 'ring-of-witnesses', condition: 'root-surge', theme: 'vanaheim', rank: 'ironclad',
        waves: [['sap-witch', 'root-tangler'], ['fern-buck', 'spore-satyr'], ['briar-boar', 'sap-witch', 'fern-buck']], boss: 'briar-matron',
        art: 'fs-13', starterRelic: 'lantern-brim', arenaRelic: 'jarless-crown', reward: 'Fern Harness', bombs: 2
    },
    'last-lantern': {
        name: 'The Last Lantern', risk: 'Dead lights reach up from Gjöll. Defeat Garmr at the gate.',
        seed: 'trial-last-lantern', geometry: 'chain-crossing', condition: 'gjoll-lights', theme: 'helheim',
        waves: [['gjoll-reaver', 'river-wight'], ['ash-midwife', 'mourning-shade'], ['oath-collector', 'gjoll-reaver', 'ash-midwife']], boss: 'garmr',
        art: 'fs-25', starterRelic: 'grave-leash', arenaRelic: 'seam-shears', reward: 'Garmr’s Chain', bombs: 3
    },
    [EINHERJAR_CHALLENGE]: {
        name: 'Einherjar Gauntlet', risk: `Clear Ember Watch to enter. Face three guardians against the clock and aim for ${einherjarTime(EINHERJAR_PAR)}.`,
        seed: 'trial-einherjar-gauntlet', geometry: EINHERJAR_ARENAS[0].geometry, condition: 'calm', waves: [],
        boss: EINHERJAR_ARENAS[2].boss, art: 'fs-12', starterRelic: 'wyrd-fang', arenaRelic: EINHERJAR_ARENAS[0].relic,
        reward: 'Einherjar Brooch', bombs: 2, hearts: 5, shrineLocked: true
    },
    'toll-road': {
        name: 'The Toll Road', risk: 'Three waves of hornets, sappers and rooted sentinels guard the Cairn Horn.',
        seed: 'trial-toll-road', geometry: 'moss-vault', condition: 'blind-runes', waves: [['skull-hornet', 'grit-runner'], ['mound-sapper', 'root-clapper'], ['moss-sentinel', 'grit-runner']],
        boss: 'cairn-horn', art: 'fs-03', starterRelic: 'ash-anchor', arenaRelic: 'burrow-iron', reward: 'Toll Signet', bombs: 2
    },
    'iron-draft': {
        name: 'Iron Draft', risk: 'Molten strikes and a Quickened Crank Vessel. The landing shrine is closed.',
        seed: 'trial-iron-draft', geometry: 'under-iron-arches', condition: 'pressure-surge', theme: 'svartalfheim', rank: 'quickened', shrineLocked: true,
        waves: [['copper-shade', 'slag-sprite'], ['mine-chorister', 'anvil-knuckle'], ['crank-vessel', 'slag-borrower']],
        boss: 'forge-captain', art: 'fs-02', starterRelic: 'dwarf-forged-edge', arenaRelic: 'night-shears', reward: 'Draft Hammer', bombs: 2
    },
    'thorn-law': {
        name: 'Thorn Law', risk: 'Root snares thicken. Begin with two Mortal Hearts and fight the Thorn Magistrate.',
        seed: 'trial-thorn-law', geometry: 'loam-hollows', condition: 'root-surge', theme: 'vanaheim', hearts: 2,
        waves: [['bramble-crab', 'sap-asp'], ['fennel-witch', 'briar-boar'], ['loam-guard', 'fennel-witch', 'sap-asp']],
        boss: 'thorn-magistrate', art: 'fs-13', starterRelic: 'heartwood-acorn', arenaRelic: 'elm-tendon', reward: 'Thorn Charter', bombs: 2
    },
    'pale-ledger': {
        name: 'The Pale Ledger', risk: 'Dead lights rise around the crossing. Survive the Ironclad Shore Crusher.',
        seed: 'trial-pale-ledger', geometry: 'echoing-crypt', condition: 'gjoll-lights', theme: 'helheim', rank: 'ironclad',
        waves: [['dead-censer', 'mourning-shade'], ['mire-reclaimer', 'river-wight'], ['shore-crusher', 'dead-censer']],
        boss: 'ghost-tallyman', art: 'fs-25', starterRelic: 'deadwoven-sash', arenaRelic: 'salt-sword', reward: 'Pale Reckoning', bombs: 3
    },
    'hearth-shift': {
        name: 'Hearth Shift', hero: 'eira', risk: 'Eira starts with the Balm Pin and a red draught. Thrive through long frost waves.',
        seed: 'trial-hearth-shift', geometry: 'winter-barrows', condition: 'black-ice', theme: 'niflheim', hearts: 4,
        waves: [['ice-midge', 'rime-surveyor'], ['white-ram', 'rime-bell'], ['frost-wolf', 'rime-summoner']],
        boss: 'winter-cairn', art: 'fs-16', starterRelic: 'cedar-wick', arenaRelic: 'rime-silhouette', reward: 'Hearth Ribbon', bombs: 1,
        gear: [{ slot: 'talisman', id: 'balm-pin' }, { slot: 'consumable', id: 'red-draught' }]
    },
    'counterwatch': {
        name: 'Counterwatch', hero: 'brynja', risk: 'Brynja takes on machinery with a charged Ward Knot and a locked landing shrine.',
        seed: 'trial-counterwatch', geometry: 'under-iron-arches', condition: 'pressure-surge', theme: 'svartalfheim', shrineLocked: true,
        waves: [['mine-chorister', 'slag-sprite'], ['crank-vessel', 'iron-hound'], ['stamp-guard', 'anvil-knuckle']],
        boss: 'forge-marshal', art: 'fs-02', starterRelic: 'basalt-pommel', arenaRelic: 'quenched-rivet', reward: 'Counter Seal', bombs: 2,
        gear: [{ slot: 'active', id: 'ward-knot' }]
    },
    'still-winter': {
        name: 'Still Winter', hero: 'skadi', risk: 'Skadi has time to focus between rime waves and one Shelter Rune for a mistake.',
        seed: 'trial-still-winter', geometry: 'door-of-rime', condition: 'rime-mist', theme: 'niflheim', hearts: 2,
        waves: [['rime-moth', 'ice-midge'], ['white-lancer', 'frost-wolf'], ['white-ram', 'rime-surveyor']],
        boss: 'white-reaver', art: 'fs-16', starterRelic: 'rime-compass', arenaRelic: 'gleaming-toll', reward: 'Stilled Spiral', bombs: 2,
        gear: [{ slot: 'consumable', id: 'shelter-rune' }]
    },
    'last-breath': {
        name: 'Last Breath', hero: 'runa', risk: 'Runa starts with one Mortal Heart and an unlit shrine. A violet brew is your reserve.',
        seed: 'trial-last-breath', geometry: 'drowned-archive', condition: 'hollow-choir', theme: 'helheim', shrineLocked: true, hearts: 1,
        waves: [['wake-moth', 'grave-stitcher'], ['oarless-dead', 'hollow-skald'], ['seam-rider', 'unseated-judge']],
        boss: 'censer-keeper', art: 'fs-25', starterRelic: 'deadwoven-sash', arenaRelic: 'hel-glass', reward: 'Wake Covenant', bombs: 2,
        gear: [{ slot: 'consumable', id: 'violet-brew' }]
    },
    'bell-and-thunder': {
        name: 'Bell and Thunder', hero: 'hroth', risk: 'Hroth’s Thunder Stone needs the wave clear for its final charge.',
        seed: 'trial-bell-and-thunder', geometry: 'glass-meridian', condition: 'sky-seals', theme: 'asgard', hearts: 3,
        waves: [['sun-disc', 'gilt-javelin'], ['bridge-engine', 'meridian-steed'], ['sky-fetch', 'constellation-keeper']],
        boss: 'meridian-sentinel', art: 'fs-12', starterRelic: 'sunward-skein', arenaRelic: 'tax-of-the-span', reward: 'Storm Braid', bombs: 2,
        gear: [{ slot: 'active', id: 'thunder-stone', charge: 2 }]
    },
    'ash-tribute': {
        name: 'Ash Tribute', risk: 'Lava vents punish a slow retreat. The landing shrine is closed.',
        seed: 'trial-ash-tribute', geometry: 'furnace-crossing', condition: 'furnace-heat', theme: 'muspelheim',
        waves: [['red-flue', 'sparkscribe'], ['coal-galloper', 'ash-hound'], ['grate-confessor', 'coal-galloper']],
        boss: 'flint-marshal', art: 'fs-03', starterRelic: 'ash-anchor', arenaRelic: 'kiln-fork', reward: 'Toller’s Pin',
        bombs: 3, shrineLocked: true, gear: [{ slot: 'consumable', id: 'shelter-rune' }]
    },
    'sunfall-gambit': {
        name: 'Sunfall Gambit', risk: 'Asta has two Mortal Hearts. Alfheim light mends half a Heart after battle.',
        seed: 'trial-sunfall-gambit', geometry: 'cairn-wheel', condition: 'dawn-mending', theme: 'alfheim', hero: 'asta', hearts: 2,
        waves: [['glint-wasp', 'glass-finch'], ['sun-loom', 'light-thief'], ['daybreak-elk', 'glint-wasp', 'sun-loom']],
        boss: 'golden-hart', art: 'fs-17', starterRelic: 'dawn-votive', arenaRelic: 'heartwood-acorn', reward: 'Sunfall Weave',
        bombs: 1, gear: [{ slot: 'consumable', id: 'red-draught' }]
    },
    'icebound-hunt': {
        name: 'Icebound Hunt', risk: 'Whiteout hides the edges. A Quickened Rime Rider guards the final wave.',
        seed: 'trial-icebound-hunt', geometry: 'door-of-rime', condition: 'whiteout', theme: 'niflheim', rank: 'quickened',
        waves: [['white-shear', 'ice-midge'], ['rime-sarcophagus', 'winter-vesper'], ['rime-rider', 'white-shear']],
        boss: 'winter-cairn', art: 'fs-16', starterRelic: 'rime-compass', arenaRelic: 'rime-silhouette', reward: 'Icebound Spindle', bombs: 2
    },
    'wyrd-ledger': {
        name: 'Wyrd Ledger', risk: 'The arena relic stays hidden until bound. Start with the Ward Knot and five Mortal Hearts.',
        seed: 'trial-wyrd-ledger', geometry: 'wyrd-knot', condition: 'blind-runes', hearts: 5,
        waves: [['root-lantern', 'draugr'], ['burial-singer', 'archer'], ['vault-hammer', 'barrow-rider', 'root-lantern']],
        boss: 'lintel-wight', art: 'fs-23', starterRelic: 'ember-dice', arenaRelic: 'drowned-spangle', reward: 'Ledger’s Shuttle',
        bombs: 1, gear: [{ slot: 'active', id: 'ward-knot' }]
    },
    'coil-canticle': {
        name: 'Coil Canticle', risk: 'Changing currents sweep the chamber. The last wave includes an Ironclad Silt Serpent.',
        seed: 'trial-coil-canticle', geometry: 'chain-crossing', condition: 'serpent-current', theme: 'serpent',
        waves: [['gut-piper', 'venom-weir'], ['jaw-turbine', 'gut-piper'], ['silt-serpent', 'jaw-turbine', 'venom-weir']],
        boss: 'jaws-warden', art: 'fs-25', starterRelic: 'ferry-signet', arenaRelic: 'passage-knot', reward: 'Coil Canticle Ring',
        bombs: 2, rank: 'ironclad'
    },
    'twin-censers': {
        name: 'Twin Censers', risk: 'Pale circles echo twice. Begin with two Mortal Hearts and a Violet Brew.',
        seed: 'trial-twin-censers', geometry: 'drowned-archive', condition: 'hollow-choir', theme: 'helheim', hearts: 2,
        waves: [['keel-scribe', 'wake-moth'], ['afterlight-wight', 'hollow-skald'], ['wake-brazier', 'afterlight-wight', 'keel-scribe']],
        boss: 'cinder-ferrier', art: 'fs-25', starterRelic: 'deadwoven-sash', arenaRelic: 'quiet-dredge', reward: 'Paired Censer',
        bombs: 2, gear: [{ slot: 'consumable', id: 'violet-brew' }]
    },
    'thunder-road': {
        name: 'Thunder Road', risk: 'Watch for rockfall and the Quickened Guardian. The shrine starts closed.',
        seed: 'trial-thunder-road', geometry: 'giants-hall', condition: 'rockfall', theme: 'jotunheim', rank: 'quickened', shrineLocked: true,
        waves: [['cairn-flutist', 'scree-hound'], ['scree-guardian', 'stone-hunter'], ['scree-courser', 'scree-guardian', 'cairn-flutist']],
        boss: 'ridge-father', art: 'fs-08', starterRelic: 'basalt-pommel', arenaRelic: 'bell-iron', reward: 'Scored Lightning', bombs: 3
    },
    'silt-and-snow': {
        name: 'Silt and Snow', risk: 'Pale lights rise between piles of cold stone. The last foe wears Ironclad protection.',
        seed: 'trial-silt-and-snow', geometry: 'echoing-crypt', condition: 'gjoll-lights', theme: 'helheim', rank: 'ironclad',
        waves: [['frozen-scrapper', 'river-wight'], ['pale-glass-witch', 'keel-scribe'], ['shore-crusher', 'frozen-scrapper', 'river-wight']],
        boss: 'harbor-bishop', art: 'fs-23', starterRelic: 'rime-compass', arenaRelic: 'buried-compass', reward: 'Salt Ferrule', bombs: 2
    },
    'ash-provision': {
        name: 'Ash Provision', risk: 'Lava builds heat. Start with three bombs and no landing shrine.',
        seed: 'trial-ash-provision', geometry: 'furnace-crossing', condition: 'furnace-heat', theme: 'muspelheim', shrineLocked: true,
        waves: [['lava-reefer', 'ember-spitter'], ['scorch-rider', 'coal-galloper'], ['grate-confessor', 'lava-reefer', 'scorch-rider']],
        boss: 'brazen-jailer', art: 'fs-05', starterRelic: 'ember-torque', arenaRelic: 'heat-hinge', reward: 'Ashen Tin', bombs: 3
    },
    'banked-sun': {
        name: 'Banked Sun', risk: 'Alfheim mends half a Heart after each fight. Begin with one Mortal Heart and Spirit protection.',
        seed: 'trial-banked-sun', geometry: 'glass-meridian', condition: 'dawn-mending', theme: 'alfheim', hearts: 1,
        waves: [['golden-gull', 'sun-moth'], ['sun-spindle-foe', 'daybreak-elk'], ['light-thief', 'golden-gull', 'sun-spindle-foe']],
        boss: 'prism-duchess', art: 'fs-17', starterRelic: 'sunrise-basin', arenaRelic: 'light-gauge', reward: 'Sun Spindle', bombs: 2
    },
    'crown-round': {
        name: 'Crown Round', risk: 'Watch both strikes of the sky seals. Begin with a full Ward Knot.',
        seed: 'trial-crown-round', geometry: 'glass-meridian', condition: 'sky-seals', theme: 'asgard', hearts: 4,
        waves: [['white-banners', 'sky-fetch'], ['spire-steward', 'gilt-javelin'], ['vault-mirror', 'white-banners', 'spire-steward']],
        boss: 'spear-of-the-gate', art: 'fs-12', starterRelic: 'sunward-skein', arenaRelic: 'morning-net', reward: 'Circle of Ash', bombs: 2,
        gear: [{ slot: 'active', id: 'ward-knot' }]
    },
    'first-winter': {
        name: 'First Winter', risk: 'Whiteout covers the chamber. The landing shrine stays closed.',
        seed: 'trial-first-winter', geometry: 'winter-barrows', condition: 'whiteout', theme: 'niflheim', shrineLocked: true,
        waves: [['pale-glass-witch', 'rime-moth'], ['frozen-scrapper', 'rime-surveyor'], ['rime-rider', 'pale-glass-witch', 'frozen-scrapper']],
        boss: 'white-cairn-mother', art: 'fs-16', starterRelic: 'seam-shears', arenaRelic: 'chill-rivet', reward: 'Winter Receipt', bombs: 2
    },
    ...LAST_TRIALS
};
export const CHALLENGE_IDS = Object.keys(CHALLENGES).filter(id => !isHoardTrial(id));
export const isChallenge = (value) => typeof value === 'string' && Object.hasOwn(CHALLENGES, value);
export const challengeDefinition = (id) => CHALLENGES[id];
