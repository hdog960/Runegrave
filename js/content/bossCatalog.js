import { FINAL_GUARDIANS } from './finalGuardians.js';
import { UNWRITTEN_BOSSES } from './unwrittenGuardians.js';
import { FATEBOUND_BOSSES } from './fateboundBosses.js';
import { THREAD_BOSSES } from './threadGuardians.js';
import { CROWN_BOSSES } from './crownGuardians.js';
import { FAFNIR, FORSAKEN_FAFNIR } from './hoardBosses.js';
import { ELITE_BOSSES } from './eliteBosses.js';
import { DEEP_REALM_BOSSES } from './deepRealmBosses.js';
import { CHECKPOINT_BOSSES } from './checkpointBosses.js';
import { SERPENT_BOSSES } from './serpentBosses.js';
import { CELESTIAL_BOSSES } from './celestialBosses.js';
import { JOTUN_BOSSES } from './jotunBosses.js';
import { MUSPEL_BOSS_DEFINITIONS } from './muspelBosses.js';
const volley = (offsets, speed, damage = 1) => offsets.map(offset => ({ offset, speed, damage }));
const ring = (count, offset, speed, damage = 1) => volley(Array.from({ length: count }, (_, i) => offset + i * 2 * Math.PI / count), speed, damage);
const wardenOffsets = [-.36, -.18, 0, .18, .36];
export const BOSS_CATALOG = {
    ...CROWN_BOSSES,
    ...THREAD_BOSSES,
    ...FATEBOUND_BOSSES,
    ...UNWRITTEN_BOSSES,
    ...FINAL_GUARDIANS,
    ...CHECKPOINT_BOSSES,
    ...DEEP_REALM_BOSSES,
    ...ELITE_BOSSES,
    fafnir: FAFNIR, 'forsaken-fafnir': FORSAKEN_FAFNIR,
    ...MUSPEL_BOSS_DEFINITIONS,
    ...JOTUN_BOSSES,
    ...CELESTIAL_BOSSES,
    ...SERPENT_BOSSES,
    'rootbound-warden': {
        name: 'Rootbound Warden', short: 'WARDEN', hp: 28, radius: 18, reward: { silver: 12 },
        phases: [
            { maxHealth: 1, speed: 22, attacks: [
                    { id: 'warden-fan', label: 'WARDEN STRIKE', aim: 'player', windup: 1.05, recovery: .48, cooldown: 1.3, shots: volley(wardenOffsets, 115) }
                ] },
            { maxHealth: .5, speed: 35, attacks: [
                    { id: 'warden-fork', label: 'WARDEN STRIKE', aim: 'player', windup: .66, recovery: .28, cooldown: .75,
                        shots: [...volley(wardenOffsets, 145, 2), ...volley([Math.PI / 2, -Math.PI / 2], 100)] }
                ] }
        ]
    },
    'cinder-jarl': {
        name: 'Cinder Jarl', short: 'JARL', hp: 34, radius: 19, reward: { silver: 16, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 16, attacks: [
                    { id: 'hearth-ring', label: 'HEARTH RING', aim: 'room', windup: .95, recovery: .47, cooldown: 1.16, shots: ring(8, 0, 102) },
                    { id: 'kindling-fan', label: 'KINDLING FAN', aim: 'player', windup: .85, recovery: .5, cooldown: .96, shots: volley([-.36, 0, .36], 132) }
                ] },
            { maxHealth: .5, speed: 28, attacks: [
                    { id: 'furnace-bloom', label: 'FURNACE BLOOM', aim: 'room', windup: .80, recovery: .36, cooldown: .87, shots: ring(10, Math.PI / 10, 124) },
                    { id: 'cinder-forks', label: 'CINDER FORKS', aim: 'player', windup: .78, recovery: .42, cooldown: .91,
                        shots: [...volley([-.44, .44], 137, 2), ...volley([-.94, 0, .94], 107)] }
                ] }
        ]
    },
    'barrow-bell': {
        name: 'Barrow Bell', short: 'BELL', hp: 32, radius: 18, reward: { silver: 14, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 8, attacks: [
                    { id: 'cross-toll', label: 'CROSS TOLL', aim: 'player', windup: 1.13, recovery: .42, cooldown: .92, shots: ring(4, 0, 146) },
                    { id: 'echo-toll', label: 'ECHO TOLL', aim: 'player', windup: .84, recovery: .5, cooldown: 1.12,
                        shots: [...volley([-.24, .24], 142), ...volley([-.10, .10], 94)] }
                ] },
            { maxHealth: .55, speed: 13, attacks: [
                    { id: 'severed-bells', label: 'SEVERED BELLS', aim: 'player', windup: .85, recovery: .40, cooldown: .79,
                        shots: [...ring(4, Math.PI / 4, 127), ...volley([0], 150, 2)] }
                ] },
            { maxHealth: .24, speed: 20, attacks: [
                    { id: 'final-toll', label: 'FINAL TOLL', aim: 'player', windup: .73, recovery: .38, cooldown: .78,
                        shots: [...volley([-.65, 0, .65], 150, 2), ...volley([-1.28, -.31, .31, 1.28], 112)] },
                    { id: 'ringing-crypt', label: 'RINGING CRYPT', aim: 'room', windup: .79, recovery: .33, cooldown: .83, shots: ring(8, Math.PI / 8, 130) }
                ] }
        ]
    },
    'ash-vowguard': {
        name: 'Ash Vowguard', short: 'VOWGUARD', hp: 41, radius: 20, reward: { silver: 21, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 21, attacks: [
                    { id: 'oath-spear', label: 'OATH SPEAR', aim: 'player', windup: 1.06, recovery: .45, cooldown: .94,
                        shots: [...volley([0], 162, 2), ...volley([-.62, .62], 98)] },
                    { id: 'shield-rebuke', label: 'SHIELD REBUKE', aim: 'player', windup: .89, recovery: .47, cooldown: 1.05,
                        shots: [...volley([-1.04, -.52, .52, 1.04], 130), ...volley([Math.PI], 102)] }
                ] },
            { maxHealth: .48, speed: 33, attacks: [
                    { id: 'broken-oath', label: 'BROKEN OATH', aim: 'player', windup: .78, recovery: .37, cooldown: .78,
                        shots: [...volley([-.18, .18], 166, 2), ...volley([-.95, -.60, 0, .60, .95], 112)] },
                    { id: 'ashen-crown', label: 'ASHEN CROWN', aim: 'room', windup: .84, recovery: .37, cooldown: .87,
                        shots: [...ring(6, Math.PI / 6, 122), ...volley([0, Math.PI], 152, 2)] }
                ] }
        ]
    },
    'fen-oath': {
        name: 'Fen-Oath Bearer', short: 'FEN-OATH', hp: 36, radius: 18, reward: { silver: 17, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 20, attacks: [
                    { id: 'fen-guided-spear', label: 'FEN SPEAR', aim: 'lead', windup: .94, recovery: .46, cooldown: .94,
                        shots: [...volley([0], 161, 2), ...volley([-.54, .54], 99)] },
                    { id: 'reed-encirclement', label: 'REED RING', aim: 'room', windup: .86, recovery: .52, cooldown: .98, shots: ring(7, .12, 107) }
                ] },
            { maxHealth: .47, speed: 29, attacks: [
                    { id: 'fen-returning-rain', label: 'REED RAIN', aim: 'lead', windup: .82, recovery: .45, cooldown: 1,
                        shots: volley([-.46, 0, .46], 134), followup: { delay: .39, shots: volley([-.23, .23], 151) } }
                ] }
        ]
    },
    'winter-cairn': {
        name: 'Winter Cairn', short: 'WINTER CAIRN', hp: 39, radius: 19, reward: { silver: 18, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 10, attacks: [
                    { id: 'winter-spokes', label: 'RIME SPOKES', aim: 'room', windup: 1.04, recovery: .49, cooldown: 1.15,
                        shots: ring(6, 0, 119), followup: { delay: .45, shots: ring(6, Math.PI / 6, 85) } }
                ] },
            { maxHealth: .52, speed: 15, attacks: [
                    { id: 'cairn-glacier', label: 'GLACIER EDGE', aim: 'player', windup: 1.09, recovery: .4, cooldown: 1,
                        shots: [...volley([-.92, -.46, .46, .92], 90), ...volley([0], 175, 2)] },
                    { id: 'winter-twist', label: 'WINTER TWIST', aim: 'room', windup: .88, recovery: .47, cooldown: .95,
                        shots: ring(8, Math.PI / 8, 114), followup: { delay: .42, shots: ring(4, 0, 145) } }
                ] }
        ]
    },
    'forge-marshal': {
        name: 'Forge Marshal', short: 'MARSHAL', hp: 37, radius: 21, reward: { silver: 19, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 14, attacks: [
                    { id: 'forge-slag', label: 'MOLTEN SLAG', aim: 'player', windup: .92, recovery: .50, cooldown: 1.04,
                        shots: volley([-.72, -.36, 0, .36, .72], 84), followup: { delay: .39, shots: volley([-.34, .34], 158) } },
                    { id: 'forge-hammers', label: 'TWIN HAMMERS', aim: 'room', windup: 1.1, recovery: .56, cooldown: .9,
                        shots: [...ring(4, Math.PI / 4, 109), ...volley([0, Math.PI], 144, 2)] }
                ] },
            { maxHealth: .44, speed: 24, attacks: [
                    { id: 'anvil-blow', label: 'ANVIL BLOW', aim: 'player', windup: .86, recovery: .42, cooldown: .82,
                        shots: volley([-.24, 0, .24], 143, 2), followup: { delay: .44, shots: ring(5, Math.PI / 5, 92) } }
                ] }
        ]
    },
    'cairn-seer': {
        name: 'Cairn Seer', short: 'CAIRN SEER', hp: 36, radius: 17, reward: { silver: 17, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 20, attacks: [
                    { id: 'seer-needle', label: 'FATE NEEDLE', aim: 'lead', windup: 1, recovery: .47, cooldown: 1.04, shots: volley([-.15, .15], 153) }
                ] },
            { maxHealth: .64, speed: 25, attacks: [
                    { id: 'seer-lattice', label: 'FATE LATTICE', aim: 'room', windup: .89, recovery: .48, cooldown: .94, shots: ring(9, Math.PI / 9, 110) }
                ] },
            { maxHealth: .27, speed: 32, attacks: [
                    { id: 'seer-future', label: 'FUTURE THREADS', aim: 'lead', windup: .84, recovery: .39, cooldown: .79,
                        shots: volley([0], 175, 2), followup: { delay: .41, shots: volley([-.63, -.26, .26, .63], 139) } }
                ] }
        ]
    },
    'rime-thegn': {
        name: 'Rime Thegn', short: 'RIME THEGN', hp: 43, radius: 19, reward: { silver: 19, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 20, attacks: [
                    { id: 'thegn-axehead', label: 'ICE AXE', aim: 'lead', windup: 1.08, recovery: .46, cooldown: .9,
                        shots: [...volley([0], 171, 2), ...volley([-.54, .54], 88)] },
                    { id: 'thegn-hook', label: 'RIME HOOK', aim: 'player', windup: .96, recovery: .50, cooldown: 1.03,
                        shots: volley([-.72, -.33, .33, .72], 126) }
                ] },
            { maxHealth: .49, speed: 31, attacks: [
                    { id: 'thegn-splinters', label: 'FROST SPLINTERS', aim: 'player', windup: .87, recovery: .41, cooldown: .83,
                        shots: volley([-.18, 0, .18], 157, 2), followup: { delay: .43, shots: ring(6, Math.PI / 6, 97) } }
                ] }
        ]
    },
    'mist-idol': {
        name: 'Mist Idol', short: 'MIST IDOL', hp: 38, radius: 19, reward: { silver: 18, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 9, attacks: [
                    { id: 'idol-halo', label: 'ICE HALO', aim: 'room', windup: 1.12, recovery: .49, cooldown: 1.02,
                        shots: ring(7, Math.PI / 7, 103), followup: { delay: .41, shots: ring(7, 0, 84) } }
                ] },
            { maxHealth: .58, speed: 15, attacks: [
                    { id: 'idol-eye', label: 'IDOL’S EYE', aim: 'lead', windup: .96, recovery: .51, cooldown: .85,
                        shots: [...volley([0], 184, 2), ...volley([-.25, .25], 108)] }
                ] },
            { maxHealth: .28, speed: 21, attacks: [
                    { id: 'idol-parting-mist', label: 'PARTING MIST', aim: 'player', windup: .84, recovery: .37, cooldown: .86,
                        shots: volley([-.9, -.6, -.3, 0, .3, .6, .9], 123), followup: { delay: .37, shots: volley([-.18, .18], 169) } }
                ] }
        ]
    },
    'foundry-engine': {
        name: 'Foundry Engine', short: 'FOUNDRY', hp: 48, radius: 21, reward: { silver: 23, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 9, attacks: [
                    { id: 'engine-pistons', label: 'PISTON BURST', aim: 'room', windup: 1.07, recovery: .57, cooldown: 1.02,
                        shots: volley([-.65, 0, .65, Math.PI], 146), followup: { delay: .40, shots: ring(4, Math.PI / 4, 78) } }
                ] },
            { maxHealth: .48, speed: 18, attacks: [
                    { id: 'engine-overpressure', label: 'OVERPRESSURE', aim: 'player', windup: .91, recovery: .45, cooldown: .86,
                        shots: [...volley([-.25, .25], 168, 2), ...volley([-.92, 0, .92], 76)] },
                    { id: 'engine-beat', label: 'ENGINE BEAT', aim: 'room', windup: .87, recovery: .5, cooldown: .90, shots: ring(10, .21, 113) }
                ] }
        ]
    },
    'ore-reeve': {
        name: 'Ore Reeve', short: 'ORE REEVE', hp: 41, radius: 18, reward: { silver: 21, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 21, attacks: [
                    { id: 'reeve-hammer', label: 'HAMMER THROW', aim: 'lead', windup: 1.1, recovery: .46, cooldown: .93,
                        shots: [...volley([0], 162, 2), ...volley([-.48, .48], 101)] },
                    { id: 'reeve-slag', label: 'SLAG SWEEP', aim: 'player', windup: .95, recovery: .52, cooldown: .93,
                        shots: volley([-.95, -.57, -.19, .19, .57, .95], 109) }
                ] },
            { maxHealth: .43, speed: 32, attacks: [
                    { id: 'reeve-rivet-storm', label: 'RIVET STORM', aim: 'lead', windup: .98, recovery: .49, cooldown: .79,
                        shots: volley([-.24, .24], 152), followup: { delay: .45, shots: [...volley([0], 174, 2), ...ring(5, .36, 103)] } }
                ] }
        ]
    },
    'golden-hart': {
        name: 'Golden Hart', short: 'GOLDEN HART', hp: 45, radius: 18, reward: { silver: 22, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 25, attacks: [
                    { id: 'hart-prism', label: 'CROWN OF LIGHT', aim: 'room', windup: .99, recovery: .46, cooldown: .88,
                        shots: ring(8, Math.PI / 8, 119), followup: { delay: .43, shots: ring(4, 0, 158) } },
                    { id: 'hart-spear', label: 'SUN SPEAR', aim: 'lead', windup: 1.04, recovery: .53, cooldown: .89, shots: volley([-.11, 0, .11], 167) }
                ] },
            { maxHealth: .46, speed: 36, attacks: [
                    { id: 'hart-aftersun', label: 'AFTERSUN', aim: 'player', windup: .79, recovery: .42, cooldown: .84,
                        shots: [...volley([-.29, .29], 147, 2), ...volley([-.77, 0, .77], 100)], followup: { delay: .4, shots: volley([-.56, .56], 160) } }
                ] }
        ]
    },
    'briar-matron': {
        name: 'Briar Matron', short: 'BRIAR MATRON', hp: 49, radius: 22, reward: { silver: 22, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 14, attacks: [
                    { id: 'matron-thickets', label: 'THICKETS', aim: 'room', windup: 1.11, recovery: .53, cooldown: 1.11, shots: ring(10, Math.PI / 10, 76) },
                    { id: 'matron-briar', label: 'BRIAR SPEARS', aim: 'player', windup: .96, recovery: .47, cooldown: 1.07,
                        shots: [...volley([-.48, .48], 150, 2), ...volley([-.95, 0, .95], 98)] }
                ] },
            { maxHealth: .51, speed: 22, attacks: [
                    { id: 'matron-rootfall', label: 'ROOTFALL', aim: 'player', windup: .89, recovery: .42, cooldown: .91,
                        shots: volley([-.87, -.45, 0, .45, .87], 112), followup: { delay: .48, shots: [...volley([-.21, .21], 159, 2), ...volley([Math.PI], 110)] } }
                ] }
        ]
    },
    'hel': {
        name: 'Hel', short: 'HEL', hp: 92, radius: 22, reward: { silver: 36, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 12, attacks: [
                    { id: 'gjoll-crossing', label: 'GJÖLL CROSSING', aim: 'room', windup: 1.15, recovery: .59, cooldown: 1.2,
                        shots: [...volley([0, Math.PI], 146, 2), ...volley([Math.PI / 2, Math.PI * 1.5], 96)], followup: { delay: .55, shots: ring(6, Math.PI / 6, 91) } },
                    { id: 'hel-reaping', label: 'REAP THE THREAD', aim: 'lead', windup: 1.02, recovery: .51, cooldown: 1.06,
                        shots: [...volley([0], 153, 2), ...volley([-.39, .39], 115)] }
                ] },
            { maxHealth: .66, speed: 24, attacks: [
                    { id: 'hel-lanterns', label: 'DEAD LIGHTS', aim: 'room', windup: 1.04, recovery: .52, cooldown: 1,
                        shots: ring(8, 0, 108), followup: { delay: .48, shots: ring(8, Math.PI / 8, 95) } },
                    { id: 'hel-sundering', label: 'TEAR THE SEAM', aim: 'lead', windup: .9, recovery: .44, cooldown: 1.07,
                        shots: [...volley([-.22, .22], 167, 2), ...volley([-.73, 0, .73], 109)] }
                ] },
            { maxHealth: .29, speed: 34, attacks: [
                    { id: 'hel-last-knot', label: 'THE LAST KNOT', aim: 'player', windup: .82, recovery: .44, cooldown: .9,
                        shots: [...volley([-.61, -.24, .24, .61], 151), ...volley([Math.PI], 127, 2)], followup: { delay: .4, shots: volley([-.13, .13], 168, 2) } },
                    { id: 'hel-loose-end', label: 'THE LOOSE END', aim: 'room', windup: 1.03, recovery: .49, cooldown: .87,
                        shots: ring(10, Math.PI / 10, 110), followup: { delay: .5, shots: ring(5, Math.PI / 5, 134) } }
                ] }
        ]
    },
    'sky-stair-keeper': {
        name: 'Sky Stair Keeper', short: 'SKY KEEPER', hp: 70, radius: 20, reward: { silver: 30, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 18, attacks: [
                    { id: 'sky-keeper-bars', label: 'GATE BARS', aim: 'room', windup: 1.1, recovery: .57, cooldown: 1.06,
                        shots: volley([-.28, .28, Math.PI - .28, Math.PI + .28], 142),
                        followup: { delay: .42, shots: volley([Math.PI / 2, -Math.PI / 2], 154, 2) } },
                    { id: 'sky-keeper-latch', label: 'DRAW THE LATCH', aim: 'lead', windup: 1.02, recovery: .53, cooldown: 1.12,
                        shots: [...volley([0], 178, 2), ...volley([-.92, -.62, .62, .92], 100)] }
                ] },
            { maxHealth: .49, speed: 32, attacks: [
                    { id: 'sky-keeper-shear', label: 'BREAK THE STAIR', aim: 'player', windup: .89, recovery: .52, cooldown: .94,
                        shots: volley([-.79, -.17, .22, .83], 118), followup: { delay: .34, shots: volley([-.47, 0, .52], 151, 2) } },
                    { id: 'sky-keeper-lock', label: 'SKY LOCK', aim: 'room', windup: 1.05, recovery: .49, cooldown: .91,
                        shots: [...volley([.22, 1.35, 3.36, 4.49], 127), ...volley([2.36, 5.50], 163, 2)],
                        followup: { delay: .44, shots: ring(4, 0, 102) } }
                ] }
        ]
    },
    'odins-echo': {
        name: 'Odin’s Echo', short: 'ODIN’S ECHO', hp: 102, radius: 21, reward: { silver: 44, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 12, attacks: [
                    { id: 'odin-eye', label: 'THE EMPTY EYE', aim: 'lead', windup: 1.19, recovery: .61, cooldown: 1.16,
                        shots: [...volley([-.29, .29], 162, 2), ...volley([-1.15, 1.15], 94)],
                        followup: { delay: .5, shots: volley([0], 179, 2) } },
                    { id: 'odin-ravens', label: 'RAVENS RETURN', aim: 'player', windup: 1.05, recovery: .56, cooldown: 1.07,
                        shots: volley([-1.3, -.81, .81, 1.3], 126), followup: { delay: .48, shots: volley([-.43, .43, Math.PI], 144) } }
                ] },
            { maxHealth: .63, speed: 25, attacks: [
                    { id: 'odin-well', label: 'THE WELL BELOW', aim: 'room', windup: 1.11, recovery: .54, cooldown: .99,
                        shots: ring(9, 0, 108), followup: { delay: .44, shots: ring(6, Math.PI / 6, 152, 2) } },
                    { id: 'odin-spear', label: 'GUNGNIR', aim: 'lead', windup: 1.06, recovery: .48, cooldown: .92,
                        shots: [...volley([0], 189, 2), ...volley([-.77, -.42, .42, .77], 111)],
                        followup: { delay: .41, shots: volley([-.2, .2], 161) } }
                ] },
            { maxHealth: .27, speed: 36, attacks: [
                    { id: 'odin-sever', label: 'THE SEVERED ROOT', aim: 'room', windup: .98, recovery: .48, cooldown: .90,
                        shots: [...ring(8, Math.PI / 8, 142), ...volley([0, Math.PI], 173, 2)],
                        followup: { delay: .42, shots: ring(8, 0, 117) } },
                    { id: 'odin-echoes', label: 'THE THRONE ECHOES', aim: 'lead', windup: .95, recovery: .43, cooldown: .87,
                        shots: volley([-.96, -.44, 0, .44, .96], 145), followup: { delay: .37, shots: volley([-.18, .18], 183, 2) } }
                ] }
        ]
    },
    'oath-eater': {
        name: 'The Oath-Eater', short: 'OATH-EATER', hp: 106, radius: 22, reward: { silver: 46, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 15, attacks: [
                    { id: 'oath-eater-fare', label: 'PAY THE FARE', aim: 'player', windup: 1.13, recovery: .55, cooldown: 1.07,
                        shots: volley([-.96, -.52, .52, .96], 114), followup: { delay: .5, shots: volley([-.18, .18], 161, 2) } },
                    { id: 'oath-eater-wreck', label: 'SPLINTERED OAR', aim: 'room', windup: 1.03, recovery: .51, cooldown: 1.05,
                        shots: [...volley([0, Math.PI], 170, 2), ...volley([-.94, .94, Math.PI - .94, Math.PI + .94], 103)] }
                ] },
            { maxHealth: .62, speed: 24, attacks: [
                    { id: 'oath-eater-current', label: 'CROSSCURRENT', aim: 'lead', windup: 1.05, recovery: .51, cooldown: .98,
                        shots: volley([-.88, -.44, 0, .44, .88], 126), followup: { delay: .44, shots: volley([-.66, -.22, .22, .66], 163, 2) } },
                    { id: 'oath-eater-eddy', label: 'THE DEAD EDDY', aim: 'room', windup: .97, recovery: .48, cooldown: .92,
                        shots: [...ring(9, Math.PI / 9, 102), ...ring(3, 0, 156, 2)] }
                ] },
            { maxHealth: .29, speed: 35, attacks: [
                    { id: 'oath-eater-tally', label: 'UNPAID TALLY', aim: 'lead', windup: .94, recovery: .48, cooldown: .91,
                        shots: [...volley([-.67, .67], 120), ...volley([0], 185, 2)],
                        followup: { delay: .36, shots: volley([-.45, -.22, .22, .45, Math.PI], 153) } },
                    { id: 'oath-eater-return', label: 'THE LAST CROSSING', aim: 'room', windup: 1.01, recovery: .43, cooldown: .88,
                        shots: ring(7, 0, 133), followup: { delay: .42, shots: ring(7, Math.PI / 7, 152, 2) } }
                ] }
        ]
    },
    'stone-witness': {
        name: 'Stone Witness', short: 'STONE WITNESS', hp: 45, radius: 19, reward: { silver: 24, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 14, attacks: [
                    { id: 'witness-bonds', label: 'BIND THE OATH', aim: 'room', windup: 1.09, recovery: .51, cooldown: 1.11,
                        shots: volley([.4, -.4, Math.PI + .4, Math.PI - .4], 124), followup: { delay: .44, shots: volley([Math.PI / 2, -Math.PI / 2], 158, 2) } },
                    { id: 'witness-verdict', label: 'STONE VERDICT', aim: 'lead', windup: 1.01, recovery: .52, cooldown: .96,
                        shots: [...volley([0], 170, 2), ...volley([-.67, .67], 102)] }
                ] },
            { maxHealth: .46, speed: 31, attacks: [
                    { id: 'witness-shards', label: 'SHATTER THE BONDS', aim: 'player', windup: .88, recovery: .46, cooldown: .94,
                        shots: volley([-1.1, -.58, .58, 1.1], 135), followup: { delay: .39, shots: volley([-.24, 0, .24], 156, 2) } },
                    { id: 'witness-echo', label: 'THE OATH ECHOES', aim: 'room', windup: .99, recovery: .46, cooldown: .99,
                        shots: ring(8, Math.PI / 8, 102), followup: { delay: .45, shots: ring(4, 0, 167, 2) } }
                ] }
        ]
    },
    'tithe-keeper': {
        name: 'Tithe Keeper', short: 'TITHE KEEPER', hp: 26, radius: 16, reward: { silver: 17, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 19, attacks: [
                    { id: 'tithe-scales', label: 'BRONZE SCALES', aim: 'player', windup: .93, recovery: .44, cooldown: 1.15, shots: volley([-.7, -.24, .24, .7], 114) },
                    { id: 'tithe-due', label: 'TITHE DUE', aim: 'lead', windup: .87, recovery: .4, cooldown: 1.05, shots: [...volley([0], 158, 2), ...volley([-.81, .81], 81)] }
                ] },
            { maxHealth: .46, speed: 33, attacks: [
                    { id: 'tithe-collector', label: 'COLLECT THE DEBT', aim: 'room', windup: .85, recovery: .44, cooldown: .95,
                        shots: ring(6, 0, 113), followup: { delay: .48, shots: ring(6, Math.PI / 6, 104) } }
                ] }
        ]
    },
    'hearth-pursuer': {
        name: 'Hearth Pursuer', short: 'HEARTH PURSUER', hp: 37, radius: 18, reward: { silver: 22, extra: 'bomb' },
        phases: [
            { maxHealth: 1, speed: 33, attacks: [
                    { id: 'hearth-hounds', label: 'HEARTH HOUNDS', aim: 'lead', windup: .87, recovery: .47, cooldown: 1.02,
                        shots: volley([-.57, 0, .57], 112), followup: { delay: .38, shots: volley([-.27, .27], 148) } }
                ] },
            { maxHealth: .53, speed: 38, attacks: [
                    { id: 'hearth-rupture', label: 'RUPTURE', aim: 'room', windup: .92, recovery: .48, cooldown: .91,
                        shots: [...ring(5, Math.PI / 5, 100), ...volley([0, Math.PI], 141, 2)] },
                    { id: 'hearth-fork', label: 'EMBER FORK', aim: 'player', windup: .8, recovery: .49, cooldown: 1.02,
                        shots: [...volley([-.16, .16], 157, 2), ...volley([-.88, .88], 110)] }
                ] }
        ]
    },
    'grave-bailiff': {
        name: 'Grave Bailiff', short: 'GRAVE BAILIFF', hp: 53, radius: 18, reward: { silver: 26, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 19, attacks: [
                    { id: 'bailiff-weights', label: 'WEIGH THE SOUL', aim: 'room', windup: 1, recovery: .54, cooldown: 1.03,
                        shots: [...ring(8, Math.PI / 8, 111), ...volley([0, Math.PI], 135, 2)] }
                ] },
            { maxHealth: .59, speed: 27, attacks: [
                    { id: 'bailiff-judgment', label: 'PASS JUDGMENT', aim: 'lead', windup: .86, recovery: .48, cooldown: .93,
                        shots: volley([-.25, 0, .25], 157, 2), followup: { delay: .4, shots: volley([-.63, .63], 115) } }
                ] },
            { maxHealth: .25, speed: 34, attacks: [
                    { id: 'bailiff-ransom', label: 'LAST RANSOM', aim: 'player', windup: .84, recovery: .46, cooldown: .91,
                        shots: [...ring(7, 0, 119), ...volley([0], 170, 2)] }
                ] }
        ]
    },
    'runebound-jarless': {
        name: 'Runebound Jarless', short: 'RUNEBOUND JARLESS', hp: 68, radius: 19, reward: { silver: 35, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 23, attacks: [
                    { id: 'jarless-talon', label: 'RUNE TALONS', aim: 'player', windup: 1.06, recovery: .55, cooldown: 1.08,
                        shots: volley([-.93, -.53, -.17, .17, .53, .93], 123), followup: { delay: .44, shots: volley([-.33, .33], 142, 2) } }
                ] },
            { maxHealth: .65, speed: 32, attacks: [
                    { id: 'jarless-crown', label: 'RUNE CROWN', aim: 'room', windup: 1.03, recovery: .48, cooldown: 1,
                        shots: ring(10, 0, 117), followup: { delay: .46, shots: ring(5, Math.PI / 10, 144) } }
                ] },
            { maxHealth: .3, speed: 39, attacks: [
                    { id: 'jarless-levy', label: 'FINAL LEVY', aim: 'lead', windup: .91, recovery: .48, cooldown: .9,
                        shots: [...volley([-.23, .23], 174, 2), ...volley([-.85, 0, .85], 117)], followup: { delay: .39, shots: volley([-.45, .45], 159, 2) } }
                ] }
        ]
    },
    garmr: {
        name: 'Garmr', short: 'GATE HOUND', hp: 57, radius: 20, reward: { silver: 29, extra: 'spirit' },
        phases: [
            { maxHealth: 1, speed: 32, attacks: [
                    { id: 'garmr-gate-bark', label: 'GATE BARK', aim: 'lead', windup: 1.02, recovery: .5, cooldown: 1.15,
                        shots: volley([-.44, 0, .44], 129), followup: { delay: .38, shots: volley([-.23, .23], 157, 2) } },
                    { id: 'garmr-chain', label: 'CHAIN SWEEP', aim: 'room', windup: .97, recovery: .52, cooldown: 1.1,
                        shots: [...ring(8, 0, 102), ...volley([0, Math.PI], 138, 2)] }
                ] },
            { maxHealth: .59, speed: 42, attacks: [
                    { id: 'garmr-pursuit', label: 'GATE PURSUIT', aim: 'lead', windup: .87, recovery: .43, cooldown: .93,
                        shots: [...volley([-.16, .16], 166, 2), ...volley([-.74, .78], 108)] }
                ] },
            { maxHealth: .25, speed: 46, attacks: [
                    { id: 'garmr-last-howl', label: 'LAST HOWL', aim: 'room', windup: .9, recovery: .47, cooldown: .9,
                        shots: ring(9, Math.PI / 9, 114), followup: { delay: .41, shots: ring(7, Math.PI / 7, 133) } }
                ] }
        ]
    }
};
export const BOSS_IDS = Object.keys(BOSS_CATALOG);
export const DEFAULT_BOSS = 'rootbound-warden';
export const ROOTVAULT_BASE_BOSSES = ['rootbound-warden', 'cinder-jarl', 'barrow-bell'];
export const ROOTVAULT_ALTERNATE_BOSSES = ['fen-oath', 'winter-cairn', 'forge-marshal', 'cairn-seer'];
export const ROOTVAULT_BOSSES = [...ROOTVAULT_BASE_BOSSES, ...ROOTVAULT_ALTERNATE_BOSSES];
export const NIFLHEIM_BOSSES = ['rime-thegn', 'mist-idol'];
export const SVARTALFHEIM_BOSSES = ['foundry-engine', 'ore-reeve'];
export const ALFHEIM_BOSSES = ['golden-hart'];
export const VANAHEIM_BOSSES = ['briar-matron'];
export const bossVolley = (attack, followup = false) => followup && attack.followup ? attack.followup.shots : attack.shots;
export function bossPhaseAt(healthRatio, definition) {
    return definition.phases.reduce((current, phase, index) => healthRatio <= phase.maxHealth ? index + 1 : current, 1);
}
