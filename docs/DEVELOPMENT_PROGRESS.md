# Runegrave development progress

Continue development on `v040-campaign-route-graph`. The `v010-seeded-floor-graphs` worktree serves the v0.39 player review build. Both descend from GitHub `main` at `9a7ec72`. The public Pages release was verified at v0.09.48 when work began.

| Milestone | State | Evidence |
| --- | --- | --- |
| v0.01–v0.09 First Soul | Playable technical baseline | v0.09.48 source, Pages artifacts, 319 historical tests, and Chromium input and offline qualification. Gate A owner acceptance is open. |
| v0.10 Seeded floor graphs | Implemented and locally verified | `07d0b43`, a 5,000-seed graph sweep, 323 passing tests, a Chromium run through the Warden, and offline seed replay. |
| v0.11 Room geometry and encounter variety | Implemented and locally verified | `4ba35ed`, ten authored variants, weighted encounters across four shape classes, a 1,000-seed budget check, 328 passing tests, and Chromium entry and resize checks across all four shapes. |
| v0.12 Pickups and inventory resources | Implemented and locally verified | `7cb7564`, three chest types, keys, bombs, hoard locks, 332 passing tests, and a complete Chromium resource playthrough. |
| v0.13 Multiple health types | Implemented and locally verified | `21a9ec3`, layered Spirit, Cursed, and Bone Hearts, capped healing conversion, 337 passing tests, and an input-driven Chromium run. |
| v0.14 Data-driven relic registry | Implemented and locally verified | `2889f19`, data-driven modifiers and events, rarity-weighted hoard rewards, 341 passing tests, and a Chromium completion run. |
| v0.15 Active relics, charges, and talisman slot | Implemented and locally verified | `4850f5d`, two active relics, two talismans, two held consumables, 345 passing tests, and a Chromium completion run. |
| v0.16 Boss phase architecture | Implemented and locally verified | `edc113b`, three distinct bosses, scheduled telegraphed volleys, 350 passing tests, and completed Chromium runs against both new bosses. |
| v0.17 Destructibles and hidden chambers | Implemented and locally verified | `ada84d8`, a seeded concealed cache, two breakable prop types, 354 passing tests, and a Chromium secret route clear. |
| v0.18 Robust save and resume | Implemented and locally verified | `f08106b`, versioned IndexedDB snapshots, previous-save recovery, validated JSON backups, permanent victory records, and 358 passing tests. |
| v0.19 First complete miniature game | Implemented and locally verified | Two floors, 40 relics, 15 enemies, four bosses, 100 validated Ashen Vault configurations, permanent Brynja unlock, and input-driven Chromium completion. |
| v0.20 Enemy behavior families | Implemented and locally verified | Two new enemy types and a spawned shard, predictive warnings, ranked encounters, 371 passing tests, and a complete Chromium run through the new encounters. |
| v0.21 Four playable characters | Implemented and locally verified | Vargr, Eira, Skadi’s Disciple, and Brynja have distinct starting health, combat profiles, tactics, and save slots. Chromium verified campaign unlocks and switching, and 376 Node tests passed. |
| v0.22 Weighted independent item pools | Implemented and locally verified | Seven source-specific pools, 16 new relics, seeded merchant and shrine branches, 381 passing tests, and a Chromium campaign with paid relics and preserved stock. |
| v0.23 Merchant and gambling economy | Implemented and locally verified | Variable shop prices, restocks, donations, barter, beggars, and two seeded rune draws. The campaign exercised the transactions in Chromium, and 385 Node tests passed. |
| v0.24 Floor curses and blessings | Implemented and locally verified | Four curses, two blessings, a pause-menu chart, and an exterior floor-condition label. Chromium checked the veiled chart and completed the campaign. 389 Node tests passed. |
| v0.25 Elemental status framework | Implemented and locally verified | Seven elemental relics, timed statuses, enemy resistances, combustion and frost shatter, 394 passing tests, and a complete Chromium run with live Lightning and Spectral effects. |
| v0.26 Combinatorial combat event engine | Implemented and locally verified | Eight projectile rules and eight authored relics. 401 Node tests passed. Two complete Chromium runs exercised distinct combinations of live projectile rules. |
| v0.27 Transformations | Implemented and locally verified | Child of Muspelheim and Valkyrie’s Ascension each require three matching relics. A full Chromium run showed both forms, and all 406 Node tests passed. |
| v0.28 Challenge arenas | Implemented and locally verified | Five three-wave trials with separate saves and permanent rewards. All five were won in Chromium, and 410 Node tests passed. |
| v0.29 Build diversity | Implemented and locally verified | 100 relics, 30 regular enemies, eight bosses, 300 room configurations, four heroes, and two transformations. Two builds won in Chromium and two fixed-step synergy simulations cleared ranked waves. |
| v0.30 Midgard art overhaul | Implemented and locally verified | Three new environments share physical collision geometry with combat. Chromium captured burial halls, grove ruins, and forges. 418 Node tests passed. |
| v0.31 Niflheim | Implemented and locally verified | Playable glacial realm with frost traps, three enemies, two guardians, and separate progression. Both guardians fell in Chromium, and 422 Node tests passed. |
| v0.32 Svartalfheim | Implemented and locally verified | Mines, molten vents, overhead presses, four constructs, two guardians, and two forge upgrades. Both guardians fell in Chromium, and 426 Node tests passed. |
| v0.33 Alfheim and Vanaheim | Implemented and locally verified | Two eight-chamber forest routes, six new enemies, two guardians, timed sun blooms and root snares, and two shrine events. Both realm victories were recorded in Chromium, and 430 Node tests passed. |
| v0.34 Chests, runes, brews, and scrolls | Implemented and locally verified | Three new chest types, two runes, three identifiable brews, three Saga Scrolls, and seeded rarity weights. Chromium used a scroll and a key to claim secret treasure and used a second scroll to open an Iron Chest. 433 Node tests passed. |
| v0.35 First full story ending | Implemented and locally verified | Helheim connects to the Midgard campaign with eight chambers, three local enemies, a three-phase guardian, and a permanent reward. Chromium cleared all 24 combat chambers and three guardians, recorded the ending, and verified the unlocked relic in a new run. 436 Node tests passed. |
| v0.36 Saga Codex and completion records | Implemented and locally verified | Persistent item and foe discoveries, guardian and ending records, per-hero marks, and a 40-run history. Chromium verified the Codex offline and the full story clear in the history and marks. 439 Node tests passed. |
| v0.37 Bosses and special rooms | Implemented and locally verified | Optional champion and gauntlet branches on each campaign floor, four new bosses, nine gauntlet lineups, six layouts, and six relics. Chromium cleared Tithe Keeper, the Runebound Jarless, and two gauntlets. 442 Node tests passed. |
| v0.38 Relics and characters | Implemented and locally verified | 180 relics, seven heroes, five transformations, and two familiars. Chromium unlocked all three new characters and exercised Hrafn’s free shop replacement. 446 Node tests passed. |
| v0.39 World and visual checkpoint | Technical candidate verified | 185 relics, seven heroes, 60 regular enemies, 20 bosses, 1,124 validated combat configurations, five transformations, ten cleared challenges, and one ending. Player visual review is pending. |
| v0.40 Route graph | Implemented and locally verified on the route branch | The Niflheim prerequisite opens a separate door after Rootvault. Both routes to Helheim cleared in Chromium. The alternate route survived reload and recorded its own mark. 452 Node tests passed. |
| v0.40.1 Campaign exits and endings | Locally verified on the route branch | A single door assignment drives labels and transitions. The ending catalog drives victory marks and new-run rewards. Both routes to Helheim still clear, and 453 Node tests passed. |
| v0.40.2 Campaign chapter progression | Locally verified on the route branch | The campaign graph now determines chapter order, save validation, and Ashen Vault credit. 455 Node tests passed, and 1,200 generated floors matched v0.40.1 across all five generations. |
| v0.40.3 Campaign route unlocks | Locally verified on the route branch | Midgard picks up realm clears made in another tab. The Frost Crossing hint and guardian door use the same prerequisite. 455 Node tests passed. |
| v0.40.4 Realm selection | Locally verified on the route branch | Campaign chapters, side descents, and challenges all declare the realm that drives their art, hazards, and save validation. 455 Node tests passed, and 2,860 floors matched the previous candidate's generated content. |
| v0.40.5 PWA update approval | Locally verified on the route branch | A second tab now saves and reloads when its player approves an update that is already active. The two-tab browser audit preserves both saved runs through an offline restart. 455 Node tests passed. |
| v0.40.6 Realm offering pools | Locally verified on the route branch | A realm can choose its own relic pool for a venue. The generated room supplies that pool for the draw, purchase, and save restore. 456 Node tests passed, and 11,700 seeded offers matched v0.40.5. |
| v0.40.7 Chapter guardians | Locally verified on the route branch | Chapters choose their guardians and optional arenas. 458 Node tests passed, and 3,810 complete floor graphs matched v0.40.6. A four-chapter fixture confirmed guardian saves and ending credit on a longer route. |
| v0.40.8 Frame scheduling | Locally verified on the route branch | The game stops requesting frames during menus and terminal states. The HUD uses state from the current browser frame, and combat keeps its 120 Hz simulation. 458 Node tests passed. |
| v0.40.9 Route prerequisites | Locally verified on the route branch | Campaign gates and their pause-menu hints use the same saved realm, challenge, and ending records. A browser fixture verified a gate with three requirements and reloaded the chosen branch. 459 Node tests passed. |
| v0.40.10 Route names and completion records | Locally verified on the route branch | Routes have their own names for their Saga Codex marks and run history. A test route entered a differently named chapter and kept its own save ID and mark. 460 Node tests passed. |
| v0.40.11 Campaign junctions | Locally verified on the route branch | Alternative doors keep their compass directions when other routes unlock. In a Chromium test with two optional gates, both labels appeared and the selected route survived reload. 461 Node tests passed. |
| v0.40.12 Route unlocks in open guardian rooms | Locally verified on the route branch | A Niflheim victory in a second tab reveals Frost Pass in the paused Rootvault guardian room. The hero can choose the route after resuming play. 461 Node tests passed. |
| v0.40.13 Successive campaign forks | Locally verified on the route branch | A second fork can require an earlier route choice. A browser test took a second fork after Frost Crossing and restored the saved chapter. 462 Node tests passed. |
| v0.40.14 Ending doors and onward routes | Locally verified on the route branch | A guardian room reserves the ending doorway even when an optional route opens. Ending credit follows the door the player takes. 463 Node tests passed. |

## Open qualification

- Gate A owner judgment of artwork, physical-iPhone controls, and native installed PWA behavior.
- Gate B player review of realm artwork, control spacing, boss readability, and runic menus.
- The full 1.0 baseline audit and formal phase closeout are still open beyond the verified build and test evidence above. The original design and [release roadmap](ROADMAP.md) govern the remaining milestone sequence.
- The campaign still needs physical mobile play and a live Pages update for release qualification.

## Resume development

The next content milestone is v0.41, The Throne of Asgard. Gate B player acceptance governs downstream content production. The development branch can give a route its own chapter order, realm, guardians, gate labels, offering pools, and ending reward. v0.41 still needs the divine halls, guardian fights, authored treasure and shrine rewards, and a playable ending for the story of Odin's absence.

Use `npm ci` and `npm test` in the attached worktree. For browser qualification, use the versions and commands in `.github/workflows/ci.yml`. The published static mirror in `js/` and the two service-worker manifests are part of each candidate. Update the [release status](RELEASE_STATUS.md), [testing evidence](TESTING.md), and this ledger at each qualified milestone.
