/** Distinct enemy behaviors armed in the Ashen Vault. */
import { FINAL_ENEMIES } from './finalEnemies.js';
import { UNWRITTEN_ENEMIES } from './unwrittenGuardians.js';
import { THREAD_ENEMIES } from './threadGuardians.js';
import { CROWN_ENEMIES } from './crownGuardians.js';
import { ELITE_ENEMIES } from './eliteEnemies.js';
import { DEEP_REALM_ENEMIES } from './deepRealmEnemies.js';
import { CHECKPOINT_ENEMIES } from './checkpointEnemies.js';
import { SERPENT_ENEMIES } from './serpentEnemies.js';
import { CELESTIAL_ENEMIES } from './celestialEnemies.js';
import { HEL_EXPANSION_ENEMIES } from './helExpansionEnemies.js';
import { JOTUN_ENEMIES } from './jotunEnemies.js';
import { MUSPEL_ENEMIES } from './muspelEnemies.js';
export const DEPTH_ENEMIES = {
    ...MUSPEL_ENEMIES,
    ...JOTUN_ENEMIES,
    ...HEL_EXPANSION_ENEMIES,
    ...CELESTIAL_ENEMIES,
    ...SERPENT_ENEMIES,
    ...CHECKPOINT_ENEMIES,
    ...DEEP_REALM_ENEMIES,
    ...ELITE_ENEMIES,
    ...CROWN_ENEMIES,
    ...THREAD_ENEMIES,
    ...UNWRITTEN_ENEMIES,
    ...FINAL_ENEMIES,
    'ash-hound': { label: 'ASH HOUND', family: 'charger', hp: 6, radius: 9, speed: 40, cost: 2, movement: 'chase', action: 'dash', windup: .64, cooldown: 1.15, shotSpeed: 110, angles: [-.38, .38], ink: '#ecaa79', body: '#524139' },
    'rime-moth': { label: 'RIME MOTH', family: 'wisp', hp: 4, radius: 8, speed: 43, cost: 2, movement: 'orbit', action: 'volley', windup: .75, cooldown: 1.35, shotSpeed: 112, angles: [-.30, .30], ink: '#b5dce9', body: '#445969' },
    'spear-wight': { label: 'SPEAR WIGHT', family: 'archer', hp: 7, radius: 9, speed: 22, cost: 3, movement: 'retreat', action: 'volley', windup: 1.02, cooldown: 1.48, shotSpeed: 166, angles: [-.12, .12], ink: '#d4bd8a', body: '#5c6257' },
    'ember-spitter': { label: 'EMBER SPITTER', family: 'sentinel', hp: 9, radius: 12, speed: 0, cost: 3, movement: 'still', action: 'volley', windup: .97, cooldown: 1.75, shotSpeed: 86, angles: [-.58, -.19, .19, .58], ink: '#f2946f', body: '#5a3d37' },
    'grave-herald': { label: 'GRAVE HERALD', family: 'shade', hp: 5, radius: 8, speed: 28, cost: 2, movement: 'retreat', action: 'heal', windup: 1.06, cooldown: 2.07, shotSpeed: 107, angles: [0], ink: '#c0dcad', body: '#41584c' },
    'knot-weaver': { label: 'KNOT WEAVER', family: 'sentinel', hp: 7, radius: 10, speed: 16, cost: 4, movement: 'retreat', action: 'summon', windup: 1.2, cooldown: 2.2, shotSpeed: 98, angles: [-.27, .27], ink: '#d4abe0', body: '#594760' },
    'rime-bell': { label: 'RIME BELL', family: 'sentinel', hp: 6, radius: 9, speed: 18, cost: 3, movement: 'orbit', action: 'volley', windup: .92, cooldown: 1.63, shotSpeed: 102, angles: [0, Math.PI / 2, Math.PI, Math.PI * 1.5], ink: '#c2c6e7', body: '#3b495e' },
    'bone-stalker': { label: 'BONE STALKER', family: 'shade', hp: 6, radius: 8, speed: 32, cost: 3, movement: 'chase', action: 'blink', windup: .68, cooldown: 1.44, shotSpeed: 132, angles: [0], ink: '#eee0b5', body: '#665d51' },
    'ash-siphon': { label: 'ASH SIPHON', family: 'draugr', hp: 8, radius: 10, speed: 27, cost: 3, movement: 'chase', action: 'drain', windup: .97, cooldown: 1.76, shotSpeed: 95, angles: [-.30, 0, .30], ink: '#d89eb6', body: '#5e4251' },
    'shard-husk': { label: 'SHARD HUSK', family: 'draugr', hp: 7, radius: 11, speed: 24, cost: 4, movement: 'chase', action: 'split', windup: .9, cooldown: 1.8, shotSpeed: 100, angles: [-.32, .32], ink: '#a6d7d4', body: '#41636a' },
    'husk-shard': { label: 'HUSK SHARD', family: 'wisp', hp: 2, radius: 6, speed: 52, cost: 1, movement: 'chase', action: 'contact', windup: 1.05, cooldown: 1.5, shotSpeed: 90, angles: [], ink: '#c1f0e6', body: '#507d7d' },
    'thread-seer': { label: 'THREAD SEER', family: 'archer', hp: 6, radius: 9, speed: 29, cost: 4, movement: 'retreat', action: 'predict', windup: .72, cooldown: 1.48, shotSpeed: 157, angles: [0], ink: '#f0bfb3', body: '#63454c' },
    'mire-slinger': { label: 'MIRE SLINGER', family: 'archer', hp: 7, radius: 9, speed: 25, cost: 3, movement: 'retreat', action: 'echo', windup: .87, cooldown: 1.52, shotSpeed: 116, angles: [-.36, .04, .31], ink: '#bbd69b', body: '#526252' },
    'grave-lancer': { label: 'GRAVE LANCER', family: 'charger', hp: 8, radius: 10, speed: 32, cost: 4, movement: 'chase', action: 'dash', windup: .86, cooldown: 1.42, shotSpeed: 153, angles: [0], dashSpeed: 180, ink: '#dbc49a', body: '#70624d' },
    'troll-knuckler': { label: 'TROLL KNUCKLER', family: 'draugr', hp: 11, radius: 13, speed: 22, cost: 4, movement: 'chase', action: 'contact', windup: 0, cooldown: 0, shotSpeed: 0, angles: [], contactDamage: 2, ink: '#d3ae85', body: '#645a4d' },
    'cold-watcher': { label: 'COLD WATCHER', family: 'sentinel', hp: 7, radius: 9, speed: 0, cost: 3, movement: 'still', action: 'predict', windup: .91, cooldown: 1.46, shotSpeed: 181, angles: [-.06, .06], ink: '#a7d7f2', body: '#3e555f' },
    'mourning-shade': { label: 'MOURNING SHADE', family: 'shade', hp: 6, radius: 8, speed: 32, cost: 3, movement: 'orbit', action: 'blink', windup: .74, cooldown: 1.19, shotSpeed: 133, angles: [-.25, .25], blinkCycle: 3, orbitDirection: -1, ink: '#d2b6e9', body: '#534c69' },
    'cairn-crow': { label: 'CAIRN CROW', family: 'wisp', hp: 4, radius: 8, speed: 53, cost: 2, movement: 'orbit', action: 'volley', windup: .74, cooldown: 1.48, shotSpeed: 147, angles: [0, .58], orbitDirection: -1, ink: '#b7cbe5', body: '#39495b' },
    'rift-crab': { label: 'RIFT CRAB', family: 'sentinel', hp: 9, radius: 11, speed: 25, cost: 3, movement: 'retreat', action: 'volley', windup: 1.12, cooldown: 2.17, shotSpeed: 44, angles: [-.84, -.37, 0, .37, .84], retreatDistance: 108, ink: '#dfad93', body: '#67453e' },
    'coal-wyrm': { label: 'COAL WYRM', family: 'draugr', hp: 8, radius: 10, speed: 28, cost: 4, movement: 'chase', action: 'echo', windup: .88, cooldown: 1.81, shotSpeed: 89, angles: [-.62, .62], ink: '#eea96b', body: '#654737' },
    'tarn-warden': { label: 'TARN WARDEN', family: 'sentinel', hp: 9, radius: 12, speed: 15, cost: 4, movement: 'chase', action: 'ward', windup: 1.12, cooldown: 1.58, shotSpeed: 136, angles: [-.44, 0, .44], ink: '#c6d5ad', body: '#4e5d4f' },
    'sable-loom': { label: 'SABLE LOOM', family: 'shade', hp: 8, radius: 10, speed: 17, cost: 4, movement: 'retreat', action: 'summon', windup: 1.04, cooldown: 2.24, shotSpeed: 100, angles: [0], summon: 'cairn-crow', ink: '#d4b7e2', body: '#5d4b69' },
    'root-mender': { label: 'ROOT MENDER', family: 'wisp', hp: 6, radius: 8, speed: 30, cost: 3, movement: 'orbit', action: 'heal', windup: 1.02, cooldown: 2.35, shotSpeed: 79, angles: [-1.0, 1.0], healing: 4, ink: '#bbdaa0', body: '#49583d' },
    'oath-leech': { label: 'OATH LEECH', family: 'draugr', hp: 7, radius: 8, speed: 44, cost: 3, movement: 'chase', action: 'drain', windup: .85, cooldown: 1.55, shotSpeed: 146, angles: [0], healing: 3, ink: '#dd9cbd', body: '#63465c' },
    'frost-wolf': { label: 'FROST WOLF', family: 'charger', hp: 7, radius: 9, speed: 46, cost: 3, movement: 'chase', action: 'dash', windup: .76, cooldown: 1.3, shotSpeed: 122, angles: [-.64, 0, .64], dashSpeed: 164, ink: '#c3e9ec', body: '#4d6575' },
    'icicle-sower': { label: 'ICICLE SOWER', family: 'archer', hp: 6, radius: 8, speed: 18, cost: 3, movement: 'retreat', action: 'predict', windup: 1.05, cooldown: 1.36, shotSpeed: 173, angles: [-.27, 0, .27], retreatDistance: 100, ink: '#acd8ee', body: '#3d5e73' },
    'mist-binder': { label: 'MIST BINDER', family: 'shade', hp: 8, radius: 10, speed: 20, cost: 4, movement: 'orbit', action: 'echo', windup: 1.07, cooldown: 1.86, shotSpeed: 72, angles: [-.51, 0, .51, Math.PI], ink: '#d5e2f0', body: '#59677e' },
    'tongs-construct': { label: 'TONGS CONSTRUCT', family: 'sentinel', hp: 10, radius: 12, speed: 23, cost: 3, movement: 'chase', action: 'ward', windup: 1.06, cooldown: 1.65, shotSpeed: 124, angles: [-.54, .54], ink: '#e4be88', body: '#6c5b46' },
    'slag-sprite': { label: 'SLAG SPRITE', family: 'wisp', hp: 5, radius: 7, speed: 49, cost: 2, movement: 'orbit', action: 'echo', windup: .89, cooldown: 1.45, shotSpeed: 76, angles: [-.35, 0, .35], orbitDirection: -1, ink: '#eda67d', body: '#715249' },
    'anvil-hauler': { label: 'ANVIL HAULER', family: 'draugr', hp: 12, radius: 12, speed: 27, cost: 4, movement: 'chase', action: 'contact', windup: 0, cooldown: 0, shotSpeed: 0, angles: [], contactDamage: 2, ink: '#cbd6cd', body: '#535d60' },
    'iron-hound': { label: 'IRON HOUND', family: 'charger', hp: 8, radius: 9, speed: 35, cost: 3, movement: 'chase', action: 'dash', windup: .96, cooldown: 1.47, shotSpeed: 127, angles: [-.98, .98, Math.PI], dashSpeed: 193, ink: '#d1d4d6', body: '#505462' },
    'sun-moth': { label: 'SUN MOTH', family: 'wisp', hp: 5, radius: 8, speed: 47, cost: 2, movement: 'orbit', action: 'echo', windup: .82, cooldown: 1.45, shotSpeed: 95, angles: [-.26, .38], ink: '#efdc9a', body: '#806b4e' },
    'prism-spirit': { label: 'PRISM SPIRIT', family: 'shade', hp: 7, radius: 8, speed: 28, cost: 3, movement: 'retreat', action: 'predict', windup: 1.1, cooldown: 1.53, shotSpeed: 156, angles: [-.36, .03, .39], ink: '#dfc9ec', body: '#5a5570' },
    'lantern-deer': { label: 'LANTERN DEER', family: 'charger', hp: 8, radius: 10, speed: 35, cost: 3, movement: 'chase', action: 'dash', windup: .98, cooldown: 1.55, shotSpeed: 112, angles: [-.7, -.21, .21, .7], dashSpeed: 166, ink: '#eee2a5', body: '#696a4e' },
    'spore-satyr': { label: 'SPORE SATYR', family: 'shade', hp: 7, radius: 9, speed: 22, cost: 3, movement: 'retreat', action: 'summon', windup: 1.12, cooldown: 2.3, shotSpeed: 72, angles: [-.55, .12, .58], summon: 'root-mender', ink: '#c1d5a8', body: '#535d49' },
    'root-tangler': { label: 'ROOT TANGLER', family: 'sentinel', hp: 8, radius: 11, speed: 18, cost: 3, movement: 'chase', action: 'ward', windup: 1.04, cooldown: 1.64, shotSpeed: 97, angles: [-.71, -.37, .37, .71], ink: '#b8d1a4', body: '#526748' },
    'briar-boar': { label: 'BRIAR BOAR', family: 'charger', hp: 9, radius: 11, speed: 29, cost: 4, movement: 'chase', action: 'dash', windup: .94, cooldown: 1.72, shotSpeed: 99, angles: [-1.15, 1.15], dashSpeed: 175, contactDamage: 2, ink: '#d5c798', body: '#645848' },
    'oath-collector': { label: 'OATH COLLECTOR', family: 'charger', hp: 11, radius: 11, speed: 31, cost: 5, movement: 'chase', action: 'dash', windup: 1, cooldown: 1.56, shotSpeed: 98, angles: [-.86, .86], dashSpeed: 165, contactDamage: 2, ink: '#d9c5e9', body: '#58476d' },
    'river-wight': { label: 'RIVER WIGHT', family: 'wisp', hp: 6, radius: 8, speed: 25, cost: 3, movement: 'orbit', action: 'volley', windup: .87, cooldown: 1.55, shotSpeed: 113, angles: [-.36, 0, .36], ink: '#c1e9e3', body: '#345d62' },
    'lament-weaver': { label: 'LAMENT WEAVER', family: 'wisp', hp: 8, radius: 9, speed: 21, cost: 4, movement: 'retreat', action: 'heal', windup: 1, cooldown: 1.9, shotSpeed: 101, angles: [], healing: 2, ink: '#d6bddf', body: '#6b4d65' },
    'rime-surveyor': { label: 'RIME SURVEYOR', family: 'archer', hp: 8, radius: 9, speed: 20, cost: 4, movement: 'retreat', action: 'predict',
        windup: 1.08, cooldown: 1.88, shotSpeed: 151, angles: [-.52, .18], ink: '#9bd3ed', body: '#455e77' },
    'white-ram': { label: 'WHITE RAM', family: 'charger', hp: 10, radius: 12, speed: 29, cost: 5, movement: 'chase', action: 'dash',
        windup: 1.13, cooldown: 1.74, shotSpeed: 89, angles: [-.66, 0, .66], dashSpeed: 195, contactDamage: 2, ink: '#d8eef2', body: '#738895' },
    'rime-summoner': { label: 'RIME SUMMONER', family: 'shade', hp: 7, radius: 8, speed: 24, cost: 4, movement: 'orbit', action: 'summon',
        windup: 1.05, cooldown: 2, shotSpeed: 95, angles: [], summon: 'ice-midge', ink: '#bfd4f9', body: '#496383' },
    'ice-midge': { label: 'ICE MIDGE', family: 'wisp', hp: 3, radius: 6, speed: 59, cost: 1, movement: 'orbit', action: 'contact',
        windup: 1.1, cooldown: 1.35, shotSpeed: 92, angles: [], orbitDirection: -1, contactDamage: 1, ink: '#e3f3fa', body: '#6a9bba' },
    'slag-gull': { label: 'SLAG GULL', family: 'wisp', hp: 7, radius: 8, speed: 44, cost: 4, movement: 'orbit', action: 'echo',
        windup: .84, cooldown: 1.42, shotSpeed: 128, angles: [-.61, .22], orbitDirection: -1, ink: '#efb184', body: '#866150' },
    'ore-tally': { label: 'ORE TALLY', family: 'sentinel', hp: 9, radius: 10, speed: 0, cost: 4, movement: 'still', action: 'heal',
        windup: .98, cooldown: 1.64, shotSpeed: 98, angles: [], healing: 3, ink: '#d4ba98', body: '#68545a' },
    'stamp-guard': { label: 'STAMP GUARD', family: 'sentinel', hp: 11, radius: 11, speed: 23, cost: 5, movement: 'chase', action: 'ward',
        windup: 1.16, cooldown: 1.68, shotSpeed: 134, angles: [-.14, .14, Math.PI], shotDamage: 2, ink: '#f4c29f', body: '#715446' },
    'glass-finch': { label: 'GLASS FINCH', family: 'wisp', hp: 5, radius: 7, speed: 55, cost: 3, movement: 'orbit', action: 'volley',
        windup: .77, cooldown: 1.24, shotSpeed: 111, angles: [-.77, -.25, .35], orbitDirection: -1, ink: '#ebdfae', body: '#6e626d' },
    'dawn-spear': { label: 'DAWN SPEAR', family: 'archer', hp: 8, radius: 9, speed: 24, cost: 4, movement: 'retreat', action: 'predict',
        windup: 1.09, cooldown: 1.43, shotSpeed: 163, angles: [0], shotDamage: 2, retreatDistance: 129, ink: '#f1d3a0', body: '#746757' },
    'mirror-satyr': { label: 'MIRROR SATYR', family: 'shade', hp: 8, radius: 9, speed: 35, cost: 4, movement: 'orbit', action: 'blink',
        windup: .9, cooldown: 1.28, shotSpeed: 108, angles: [-.62, 0, .62], blinkCycle: 2.15, ink: '#eacfea', body: '#7c637e' },
    'sap-witch': { label: 'SAP WITCH', family: 'shade', hp: 8, radius: 9, speed: 27, cost: 4, movement: 'orbit', action: 'drain',
        windup: .99, cooldown: 1.57, shotSpeed: 93, angles: [-.36, .36], ink: '#c7d48a', body: '#4e6856' },
    'fern-buck': { label: 'FERN BUCK', family: 'charger', hp: 11, radius: 12, speed: 30, cost: 5, movement: 'chase', action: 'dash',
        windup: .88, cooldown: 1.74, shotSpeed: 111, angles: [-1.04, 1.04, Math.PI], dashSpeed: 154, contactDamage: 2, ink: '#e3d9a0', body: '#5a654c' },
    'gjoll-reaver': { label: 'GJÖLL REAVER', family: 'draugr', hp: 10, radius: 11, speed: 34, cost: 5, movement: 'chase', action: 'drain',
        windup: 1.02, cooldown: 1.49, shotSpeed: 121, angles: [-.18, 0, .18], shotDamage: 2, ink: '#a7cfd5', body: '#526272' },
    'ash-midwife': { label: 'ASH MIDWIFE', family: 'shade', hp: 9, radius: 10, speed: 16, cost: 4, movement: 'retreat', action: 'summon',
        windup: 1.1, cooldown: 1.77, shotSpeed: 96, angles: [], summon: 'cairn-crow', retreatDistance: 114, ink: '#d5bbdb', body: '#665975' },
    'golden-vigil': { label: 'GOLDEN VIGIL', family: 'sentinel', hp: 11, radius: 10, speed: 15, cost: 5, movement: 'orbit', action: 'ward',
        windup: 1.16, cooldown: 1.85, shotSpeed: 134, angles: [-.73, -.28, .28, .73], orbitDirection: -1, ink: '#f3d39d', body: '#756274' },
    'broken-valkyrie': { label: 'BROKEN VALKYRIE', family: 'charger', hp: 9, radius: 9, speed: 37, cost: 5, movement: 'orbit', action: 'dash',
        windup: .94, cooldown: 1.63, shotSpeed: 118, angles: [-1.15, .4, Math.PI], dashSpeed: 184, ink: '#f0e1c4', body: '#665e82' },
    'seat-scribe': { label: 'SEAT SCRIBE', family: 'archer', hp: 7, radius: 8, speed: 21, cost: 4, movement: 'retreat', action: 'echo',
        windup: 1.09, cooldown: 1.68, shotSpeed: 139, angles: [-.55, .12, .55], retreatDistance: 112, ink: '#f5c87d', body: '#796454' },
    'drowned-rower': { label: 'DROWNED ROWER', family: 'charger', hp: 11, radius: 10, speed: 28, cost: 5, movement: 'retreat', action: 'dash',
        windup: 1.07, cooldown: 1.72, shotSpeed: 121, angles: [-.62, .36, Math.PI], dashSpeed: 179, retreatDistance: 74, ink: '#c4dfe4', body: '#536b71' },
    'brine-vesper': { label: 'BRINE VESPER', family: 'wisp', hp: 6, radius: 8, speed: 37, cost: 3, movement: 'orbit', action: 'blink',
        windup: .89, cooldown: 1.37, shotSpeed: 129, angles: [-.48, .48], blinkCycle: 2.9, orbitDirection: -1, ink: '#d4b0e4', body: '#75536a' },
    'tally-keeper': { label: 'TALLY KEEPER', family: 'sentinel', hp: 10, radius: 11, speed: 16, cost: 5, movement: 'retreat', action: 'summon',
        windup: 1.17, cooldown: 1.81, shotSpeed: 107, angles: [-.77, 0, .77], summon: 'brine-vesper', retreatDistance: 91, ink: '#e5c595', body: '#69564c' }
};
export const isDepthEnemy = (value) => typeof value === 'string' && Object.hasOwn(DEPTH_ENEMIES, value);
export const NIFLHEIM_ENEMY_IDS = ['frost-wolf', 'icicle-sower', 'mist-binder'];
export const SVARTALFHEIM_ENEMY_IDS = ['tongs-construct', 'slag-sprite', 'anvil-hauler', 'iron-hound'];
export const FOREST_ENEMY_IDS = ['sun-moth', 'prism-spirit', 'lantern-deer', 'spore-satyr', 'root-tangler', 'briar-boar'];
export const HEL_ENEMY_IDS = ['oath-collector', 'river-wight', 'lament-weaver'];
export const ASGARD_ENEMY_IDS = ['golden-vigil', 'broken-valkyrie', 'seat-scribe'];
export const NASTROND_ENEMY_IDS = ['drowned-rower', 'brine-vesper', 'tally-keeper'];
export const ARENA_ENEMY_IDS = [
    'rime-surveyor', 'white-ram', 'rime-summoner', 'ice-midge', 'slag-gull', 'ore-tally', 'stamp-guard', 'glass-finch',
    'dawn-spear', 'mirror-satyr', 'sap-witch', 'fern-buck', 'gjoll-reaver', 'ash-midwife'
];
export const depthShotOffsets = (definition, cast = 0) => definition.action === 'sweep' ? definition.angles.map(angle => angle + (cast - 1) * (definition.sweepAngle ?? .5)) :
    definition.action === 'echo' && cast > 0 ? definition.angles.map(angle => angle + .29) : definition.angles;
