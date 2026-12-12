import { availableCampaignExitDoors, campaignEdges, campaignExitDoors, CAMPAIGN_CHAPTERS } from '../run/routeGraph.js';
import { FamiliarSquad } from '../run/familiarSquad.js';
import { paintFamiliars, paintWolfPack } from './familiarArt.js';
/** v0.08: two-wave hostile crypt, Rootbound Warden, and locked-door transitions.
 * All actual game content stays strictly inside the measured gameplay canvas.
 */
import { installEnemyCues } from '../platform/enemyCues.js';
import { rngStream } from '../core/rng.js';
import { paintSanctuary, drawWayfarer } from './sanctuaryArt.js';
import { ZERO } from '../input/vector.js';
import { FixedStepClock } from '../physics/fixedStep.js';
import { makeRootvaultWorld, safeSpawn, isPositionFree, HERO_RADIUS } from '../physics/world.js';
import { SoulboltCombat } from '../combat/soulbolts.js';
import { RuneSalvage, canSalvage } from '../run/runeSalvage.js';
import { applyForetelling, drawForetelling, nextForetellingRoom } from '../run/foretelling.js';
import { createHeroSystems } from '../run/heroSystems.js';
import { paintDescentGate, paintDescentRoom } from './descentArt.js';
import { paintCrownRoots } from './crownArt.js';
import { threadMemory } from '../run/firstThread.js';
import { crownMemory } from '../run/crownChambers.js';
import { GiantHammer, sweepHammer } from '../run/giantHammer.js';
import { ASH_RITE_SECONDS, AshRite } from '../run/ashRite.js';
import { IronCovenant, WolfPack } from '../run/fracturedCovenants.js';
import { lokkMask, runeProfile, RuneSpells } from '../run/fracturedRunes.js';
import { availableFusion, availableHearthOffering, FRACTURED_HEROES, isFracturedHero } from '../run/fracturedHeroes.js';
import { drawPracticeTargets, drawSoulbolts, drawBeamTraces, drawCombatSparks } from '../combat/combatArt.js';
import { CHARGE_MIN } from '../combat/projectileRules.js';
import { heartSlots } from '../health/mortalHearts.js';
import { MAX_OATH } from '../health/protection.js';
import { HEART_PICKUP_NAMES, chamberHeart, isHeartPickup } from '../health/heartPickups.js';
import { EmberTrial, emberPadFlags, touchesActiveEmber } from '../health/emberTrial.js';
import { drawEmberPads, drawEmberTrial, paintHazardMarkers } from '../health/healthArt.js';
import { CURSE_PULSE_RADIUS, HostileEncounter, placeDirectedExit, reachableFloor, walkableRoute } from '../enemies/encounters.js';
import { drawEncounter } from '../enemies/enemyArt.js';
import { grantCharacterProtection } from '../content/characters.js';
import { paintFracturedShield } from './fracturedShieldArt.js';
import { paintBrynja } from './brynjaArt.js';
import { paintCharacter, paintGiantHammer } from './characterArt.js';
import { DEPTH_ENEMIES } from '../content/deepEnemies.js';
import { BOSS_CATALOG, DEFAULT_BOSS } from '../content/bossCatalog.js';
import { FORGED_ACTIVES, FORGED_RELIC_GENERATION } from '../content/forgedActives.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { FIRST_SOUL_CHAMBERS, FIRST_SOUL_RELICS, createFirstSoulRoute, encounterPlan } from '../run/firstSoul.js';
import { drawRoomDrops, paintRelicVenue, paintRoomSigil, nearDrop } from '../run/lootArt.js';
import { drawRelicFromPool, eligibleRelics, forgeStock, relicOfferPrice, RELIC_SOURCE_LABELS } from '../run/relicPools.js';
import { shopPrice, quoteStation, roomStations, STATION_TERMS } from '../run/economy.js';
import { isPatronAction, patronCost, patronProgress, patronTerms, PATRON_GOAL, quotePatron } from '../run/patrons.js';
import { altarCost, altarTerms, quoteSacrifice, SACRIFICE_LIMIT } from '../run/sacrificeAltar.js';
import { artifactClue, artifactRequirement, hasArtifact, isArtifactStep } from '../run/artifactQuest.js';
import { WYRD_LIMIT, WYRD_MILESTONES, WYRD_OFFERING } from '../run/wyrdWell.js';
import { HOARD_START_DELAY } from '../run/hoardTrials.js';
import { EINHERJAR_CHALLENGE, EINHERJAR_PAR, einherjarTime } from '../run/einherjar.js';
import { isSimpleRelic } from '../run/relicEffects.js';
import { applyRealityRewrite, isRealityAction, recastRelic, REALITY_STATIONS, rewriteableRooms } from '../run/realityLoom.js';
import { deeperHeart, DEEPER_OATHS_GENERATION, FEATHER_SECONDS, LAST_FEATHER, OATH_GIFT, OATH_PRICE } from '../run/deeperOaths.js';
import { CELESTIAL_SOURCES, CELESTIAL_STATIONS, isCelestialOffering } from '../run/celestialSanctuary.js';
import { paintRealityLoom } from './realityArt.js';
import { paintSerpent, paintSerpentCurrent, paintSerpentPools } from './serpentArt.js';
import { serpentFlow, placeSerpentPools, serpentPoolFlags } from '../run/serpentFlow.js';
import { HEL_REVIVAL_TERMS, HEL_SURETY_STATIONS, isHelSurety } from '../run/helSurety.js';
import { CAIRN_STATIONS, isJotunLever, JOTUN_GATE_REWARD } from '../run/jotunGate.js';
import { isReversalPlate, RARE_ROOMS, runeOrder } from '../run/rareRooms.js';
import { floorCondition } from '../run/floorConditions.js';
import { floorChartNodes, paintFloorChart } from '../platform/floorChart.js';
import { TRANSFORMATIONS } from '../content/transformations.js';
import { airborneWorld, EmberWake } from '../run/transformations.js';
import { paintEmberWake, paintTransformation } from './transformationArt.js';
import { challengeDefinition, FORSAKEN_HOARD, isHoardTrial } from '../content/challenges.js';
import { REALM_NAMES } from '../content/realmCatalog.js';
import { frostPadFlags, frostSpeed, FROST_DURATION, placeFrostPads } from '../health/frost.js';
import { paintFrostPads, paintNiflheim } from './niflheimArt.js';
import { forgeContact, forgeHazardFlags, isPress, placeForgeHazards } from '../health/forgeHazards.js';
import { paintForgeHazards, paintSvartalfheim } from './svartalfheimArt.js';
import { paintCairnGate, paintJotunheim, paintRockfalls } from './jotunheimArt.js';
import { placeRockfalls, rockfallFlags } from '../health/jotunHazards.js';
import { paintLavaVents, paintMuspelheim } from './muspelheimArt.js';
import { HEAT_AFTER_SCALD, lavaVentFlags, MAX_MUSPEL_HEAT, MUSPEL_SCALD, placeLavaVents, stepMuspelHeat } from '../health/muspelHeat.js';
import { hollowChoirFlags, deadLightFlags, placeDeadLights, placeUndertow, undertowFlags } from '../health/helHazards.js';
import { paintDeadLights, paintGjollLoom, paintSuretyCrypt, paintHelHall, paintNastrond, paintUndertow } from './helArt.js';
import { placeSkySeals, skySealFlags } from '../health/asgardHazards.js';
import { paintAsgardHall, paintSkySeals, paintCelestialSanctuary } from './asgardArt.js';
import { forestHazardFlags, placeForestHazards, rootSlow, ROOT_SNARE_SECONDS } from '../health/forestHazards.js';
import { paintForest, paintForestHazards } from './forestArt.js';
import { descentObjective, objectiveText } from '../platform/firstRunGuide.js';
import { directionForChamber, EXIT_DIRECTIONS, EXIT_LABELS } from '../run/wayfinding.js';
import { RunDiscoveries } from '../run/codex.js';
import { CAMPAIGN_ENDINGS, CAMPAIGN_ENDING_IDS, campaignEndingFor, campaignEndingIn, campaignFloorCount } from '../run/campaign.js';
import { createFloorGraph, isBattleRoom, isCrackedChamber, FLOOR_GENERATION, OPPOSITE_DOOR } from '../run/floorGraph.js';
import { FLOOR_DOOR_RADIUS, placeFloorDoors } from '../run/floorDoors.js';
import { CHAMBER_PAD_RADIUS, ROOM_VARIANTS, fitRoomFrame, makeChamberWorld, placeChamberPads } from '../run/roomGeometry.js';
import { gauntletPadFlags } from '../run/specialChambers.js';
import { paintGauntletPads, paintRareChamber, paintTrialMarks } from './specialChamberArt.js';
import { midgardSite, paintMidgard } from './midgardArt.js';
import { CHESTS, RunSupplies, SUPPLY_CAPACITY, chamberSupplies, chestConsumable, treasureChest } from '../run/supplies.js';
import { TALISMAN_GENERATION } from '../content/talismans.js';
import { applyTalismanReward, drawTalisman, talismanEffects, talismanPrice, talismanProfile } from '../run/talismanEffects.js';
import { TALISMANS, RunLoadout, chamberEquipment } from '../run/loadout.js';
import { brewIdentity, consumablePresentation, isBrew } from '../run/consumables.js';
import { BLAST_VISIBLE_SECONDS, RUNE_BOMB_FUSE, withinRuneBlast } from '../combat/runeBomb.js';
import { paintRuneBomb } from './supplyArt.js';
import { bombChamberProp, hitChamberProp, placeChamberProp, propKindAt, worldWithProp } from '../run/chamberProps.js';
import { paintChamberProp, paintCrackedPassage } from './destructibleArt.js';
import { drawRuneDoor } from './doorArt.js';
import { paintRoomFamily } from './familyArt.js';
import { carvedWaystones, paintWaystones } from './routeArt.js';
import { describeRelicImpact } from '../run/relicImpact.js';
import { CombatFeedback, paintSoulboltHeading } from './combatFeedback.js';
import { WoundInk } from './woundSigilInk.js';
import { MotionTrails } from './motionTrails.js';
import { threatStatus } from './threatReadout.js';
import { paintChamberAmbience } from './chamberAmbience.js';
import { paintVaultDepth } from './vaultDepthArt.js';
import { paintEddicCornice } from './eddicCornice.js';
import { paintChronicleFloor } from './chronicleFloor.js';
import { paintVaultCanopies } from './sagaVaultCanopies.js';
import { paintSagaPillars } from './sagaPillarRelief.js';
import { paintSagaFloorFrieze } from './sagaFloorFrieze.js';
import { paintThresholdReliefs } from './sagaThresholdReliefs.js';
import { paintChamberSagaStones } from './ageStoneArt.js';
import { paintSagaStandards } from './sagaArtwork.js';
import { paintEarnedSoulboltArt, paintBoundRuneHalo } from '../run/relicBattleArt.js';
const WIDTH = 420;
const MIN_CAMERA_HEIGHT = 148;
/** The camera never renders behind either controller rail or any persistent HUD. */
export function stageMetrics(cssWidth, cssHeight, devicePixelRatio = 1) {
    if (!(cssWidth > 0 && cssHeight > 0) || !Number.isFinite(cssWidth + cssHeight))
        throw new RangeError('Stage requires a nonzero measurable center canvas');
    const dpr = Math.min(2.5, Math.max(1, devicePixelRatio));
    return { cssWidth, cssHeight, pixelWidth: Math.max(1, Math.round(cssWidth * dpr)), pixelHeight: Math.max(1, Math.round(cssHeight * dpr)), cameraWidth: WIDTH, cameraHeight: WIDTH * cssHeight / cssWidth };
}
function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
const newAttempt = () => `run-${crypto.getRandomValues(new Uint32Array(4)).join('-')}`;
export function mountStage(canvas, readInput = () => ({ move: ZERO, aim: ZERO, firing: false, paused: false }), onDeath = () => { }, seeds, onViewportLost = () => { }) {
    const parent = canvas.parentElement, g = canvas.getContext('2d', { alpha: false });
    if (!parent || !g)
        throw new Error('Runegrave requires a dedicated center-only canvas');
    const random = rngStream('runegrave-v0.04', 'visual-floor');
    const embers = Array.from({ length: 22 }, () => ({ x: random.next() * WIDTH, y: random.next() * 320, s: 1 + random.next() * 2, pace: .6 + random.next() * .8 }));
    const clock = new FixedStepClock();
    let raf = 0, lastTime = 0, lastFrameMs = -Infinity, paused = false, initialized = false, stopped = false;
    let hasViewport = false;
    let walking = ZERO, firing = false, world, combat, trial;
    let character = seeds?.character ?? 'wayfarer';
    const challengeId = seeds?.challenge;
    const realmId = seeds?.realm;
    const challenge = challengeId ? challengeDefinition(challengeId) : undefined;
    const einherjar = challengeId === EINHERJAR_CHALLENGE;
    const hoard = isHoardTrial(challengeId);
    const forsaken = challengeId === FORSAKEN_HOARD;
    let wyrdWellPaid = false;
    let hoardDelay = 0;
    let einherjarTicks = 0;
    const biome = () => floor?.biome ?? 'midgard';
    const inNiflheim = () => biome() === 'niflheim';
    const inSvartalfheim = () => biome() === 'svartalfheim';
    const inJotunheim = () => biome() === 'jotunheim';
    const inMuspelheim = () => biome() === 'muspelheim';
    const forestSite = () => { const value = biome(); return value === 'alfheim' || value === 'vanaheim' ? value : undefined; };
    const scenario = challengeId ?? realmId;
    let generation = FLOOR_GENERATION;
    let branch;
    let exitDoors = [];
    let availableExits = [];
    const floorTotal = () => scenario ? 1 : campaignFloorCount(generation, branch);
    const inHel = () => biome() === 'helheim';
    const inNastrond = () => floor?.chapter === 'nastrond-shore';
    const inAsgard = () => biome() === 'asgard';
    const inSerpent = () => biome() === 'serpent';
    const inHeartCoil = () => floor?.chapter === 'serpent-heart';
    const completedEndings = new Set();
    let challengeUnlocks = seeds?.completedChallenges?.() ?? [];
    let veteran = seeds?.hasCampaignVictory?.() ?? false;
    let donated = 0;
    let patronOath;
    let oathDebt = false;
    let artifactProgress;
    let revivalPact;
    let featherSpent = false;
    let realityRewrite;
    let foretelling;
    let shadowIntegrity = 2;
    const salvage = new RuneSalvage();
    let spectralSeconds = 0;
    let frost = 0;
    let rooted = 0;
    let heat = 0;
    const visited = new Set();
    let chartSignature = '';
    let hero = createHeroSystems(character, !!seeds, challenge?.hearts);
    let { definition: archetype, health, tactics, inventory } = hero;
    inventory.setGeneration(generation);
    let dead = false, complete = false, restarts = 0;
    let mode = 'practice';
    let forms = [];
    const airborne = () => hero.movement.airborne || forms.includes('valkyrie');
    const runeSpells = new RuneSpells();
    const pack = new WolfPack();
    const covenant = new IronCovenant();
    const ashRite = new AshRite();
    const hammer = new GiantHammer();
    const duskAwake = () => character === 'fractured-dagr' && hero.movement.activeBody === 'echo';
    let mask;
    const activeRunePower = () => character === 'fractured-asta' ? runeSpells.active : mask;
    const shotInfusions = () => {
        const infusions = [...inventory.infusions()];
        const power = activeRunePower();
        if (power)
            infusions.push(power.infusion);
        for (const effect of equippedTalismanEffects())
            if (effect.kind === 'infusion')
                infusions.push({ element: effect.element, stacks: 1 });
        if (character === 'fractured-mimir' && hero.movement.activeBody === 'echo')
            infusions.push({ element: 'charm', stacks: 1 });
        if (character === 'fractured-dagr')
            infusions.push({ element: duskAwake() ? 'spectral' : 'fire', stacks: 1 });
        if (character === 'sigrun' || character === 'fractured-sigrun' || character === 'fractured-nott' && hero.movement.activeBody === 'echo' || spectralSeconds > 0)
            infusions.push({ element: 'spectral', stacks: 1 });
        const twilight = tactics.twilightElement;
        if (twilight)
            infusions.push({ element: twilight, stacks: 1 });
        return infusions;
    };
    const wake = new EmberWake();
    const burnWake = (point) => encounter?.scorchWake(point) ?? 0;
    const supplies = new RunSupplies();
    const loadout = new RunLoadout();
    const discoveries = new RunDiscoveries();
    const equippedTalismanEffects = () => talismanEffects(loadout.state.talisman);
    const rewardTalisman = (trigger) => applyTalismanReward(equippedTalismanEffects(), trigger, health, inventory, supplies);
    const squad = new FamiliarSquad();
    const knownBrews = new Set();
    const describeConsumable = (id) => consumablePresentation(id, floor?.seed ?? '', knownBrews);
    const relicEligibility = () => ({ floor: floor.number, character, veteran, owned: inventory.state.relics, challenges: challengeUnlocks, generation, wyrdDonated: seeds?.wyrdDonated?.() ?? 0, fortune: inventory.economy('fortune') });
    function activateTransformations() {
        const current = inventory.transformations();
        const activated = current.filter(form => !forms.includes(form));
        forms = current;
        if (activated.includes('helbound'))
            health.grantProtection('cursed', 2);
        return activated;
    }
    function grantStartingKit(includeEndingRewards = true) {
        if ('starterRelic' in archetype)
            inventory.acquire(archetype.starterRelic, health);
        if (character === 'hroth')
            loadout.equip({ slot: 'active', id: 'thunder-stone' });
        if (challenge) {
            const starter = RELIC_REGISTRY.require(challenge.starterRelic);
            if (character === 'fractured-brokkr' && canSalvage(starter))
                salvage.dismantle(starter);
            else
                inventory.acquire(starter.id, health);
            if (challenge.bombs > 0)
                supplies.collect('bomb', challenge.bombs);
            for (const item of challenge.gear ?? [])
                loadout.equip(item);
        }
        else if (includeEndingRewards && seeds && !realmId) {
            if (isFracturedHero(character)) {
                if (seeds.hasHeroEnding?.(character, 'hels-dominion'))
                    inventory.acquire(FRACTURED_HEROES[character].endingReward, health);
                return;
            }
            for (const id of CAMPAIGN_ENDING_IDS) {
                const ending = CAMPAIGN_ENDINGS[id];
                if (generation >= ending.minGeneration && (completedEndings.has(id) || seeds.hasEndingVictory?.(id)))
                    inventory.acquire(ending.reward, health);
            }
        }
        activateTransformations();
    }
    grantStartingKit(!seeds?.saved);
    let hoardUnsealed = false;
    const revealedSecrets = new Set();
    const roomProps = new Map();
    const restoredPropHp = new Map();
    let chamberProp, propWorld;
    let bomb;
    let magicPulse;
    let hammerFlash;
    let route = createFirstSoulRoute('first-soul-0001'), roomIndex = -1, currentRoom;
    let attempt = seeds ? newAttempt() : '';
    let pendingRestore = seeds?.saved;
    let restoringRun = false;
    const difficulty = seeds?.difficulty;
    let floor = seeds && createFloorGraph(seeds.initial, 1, scenario, FLOOR_GENERATION, undefined, difficulty);
    let floorRoom = floor?.rooms[floor.start];
    const currentMidgardSite = () => floorRoom && biome() === 'midgard' ?
        midgardSite(floor.number, currentRoom?.family, floorRoom.relicSource ?? floorRoom.kind) : undefined;
    if (floor)
        visited.add(floor.start);
    const floorRules = () => floorCondition(floor?.condition);
    let floorDoors = [];
    let chamberEmbers = [], chamberSeconds = 0, chamberContacts = 0;
    let chamberWounded = false;
    let clearedRooms = new Map();
    let drops = [], roomRewardPlaced = false;
    const silverCounter = document.querySelector('[data-silver]');
    const relicReadout = document.querySelector('[data-relic-readout]');
    const relicLine = document.querySelector('[data-relic-line]');
    const relicEffect = document.querySelector('[data-relic-effect]');
    const pickupInfo = document.querySelector('[data-pickup-info]');
    const doorHint = document.querySelector('[data-door-hint]');
    const seedLabel = document.querySelector('[data-floor-seed]');
    const floorNumberLabel = document.querySelector('#run-mode-label');
    const characterName = document.querySelector('[data-character-name]');
    const characterAbility = document.querySelector('[data-character-ability]');
    const relicHeading = document.querySelector('[data-relic-heading]');
    const conditionLabel = document.querySelector('[data-floor-condition]');
    const conditionDescription = document.querySelector('[data-floor-condition-description]');
    const chart = document.querySelector('[data-floor-chart]');
    const chartPanel = document.querySelector('#floor-chart-panel');
    if (chartPanel && floor)
        chartPanel.hidden = false;
    chartPanel?.addEventListener('toggle', refreshChart);
    const keyCounter = document.querySelector('[data-key-count]');
    const bombCounter = document.querySelector('[data-bomb-count]');
    const bombButton = document.querySelector('#rune-bomb-btn');
    const useButton = document.querySelector('#use-supply-btn');
    const activeButton = document.querySelector('#active-relic-btn');
    const activeLabel = document.querySelector('[data-active-charge]');
    const consumableButton = document.querySelector('#consume-item-btn');
    const gearActive = document.querySelector('[data-gear-active]');
    const gearTalisman = document.querySelector('[data-gear-talisman]');
    const gearHeld = document.querySelector('[data-gear-held]');
    const patronReadout = document.querySelector('[data-patron-status]');
    const altarReadout = document.querySelector('[data-altar-status]');
    const artifactReadout = document.querySelector('[data-artifact-clue]');
    const heatReadout = document.querySelector('[data-muspel-heat]');
    const pactReadout = document.querySelector('[data-hel-pact]');
    if (useButton)
        useButton.disabled = !floor;
    const ledgerList = document.querySelector('#ledger-relics');
    const ledgerCurrency = document.querySelector('[data-ledger-currency]');
    const ledgerCount = document.querySelector('[data-ledger-count]');
    let displayedRelicLedger = '';
    let encounter;
    let practiceExit;
    let exitTrail = [];
    let routeRefresh = 0;
    let lastHeartSignature = "";
    const statusFooter = document.querySelector('[data-run-status]');
    const pauseObjective = document.querySelector('[data-pause-objective]');
    const nearbyLabel = document.querySelector('[data-nearby-label]');
    const nearbyCue = document.querySelector('[data-nearby-cue]');
    let equipmentNotice;
    const threatLabel = document.querySelector('[data-threat-label]');
    const threatDetail = document.querySelector('[data-threat-detail]');
    const threatGauge = document.querySelector('[data-threat-gauge]');
    const threatStrip = document.querySelector('.threat-strip');
    const updateText = (el, value) => { if (el && el.textContent !== value)
        el.textContent = value; };
    // Avoid thousands of redundant DOM attribute writes every second on iPhone.
    // Debug/test dataset values remain up to date when the underlying state changes.
    const setCanvasData = (key, value) => { if (canvas.dataset[key] !== value)
        canvas.dataset[key] = value; };
    const setRootData = (key, value) => { if (document.documentElement.dataset[key] !== value)
        document.documentElement.dataset[key] = value; };
    let gateDirection = 'east';
    const completeOverlay = document.querySelector('#trial-clear-overlay');
    const floorLabel = document.querySelector('.status-middle');
    const deathOverlay = document.querySelector('#death-overlay');
    const heartLine = document.querySelector('[data-heart-icons]');
    const heartReadout = document.querySelector('[data-heart-readout]');
    const protectionReadout = document.querySelector('[data-protection-readout]');
    const deathCount = document.querySelector('[data-death-summary]');
    let actor = { x: WIDTH / 2, y: 120 };
    let lastAim = { x: 0, y: 1 };
    const sparks = [];
    const feedback = new CombatFeedback();
    const woundInk = new WoundInk();
    const motionTrails = new MotionTrails();
    const score = document.querySelector('[data-combat-score]');
    if (score)
        score.hidden = !einherjar;
    const createTrial = (roomWorld) => realmId ? undefined :
        new EmberTrial(roomWorld, actor, combat?.targets ?? [], !challenge?.shrineLocked);
    function syncFamiliars() {
        const companions = inventory.familiars();
        if (character === 'hrafn')
            companions.push('raven');
        if (forms.includes('storm'))
            companions.push('raven');
        squad.sync(companions, actor);
    }
    const playEnemyCues = installEnemyCues(document.querySelector('#enemy-sound-cues'));
    function bindCombatRunes() {
        if (!combat)
            return;
        const power = activeRunePower();
        const profile = runeProfile(talismanProfile(inventory.profile(), equippedTalismanEffects()), power);
        const damage = character === 'fractured-ivar' ? covenant.damage : character === 'fractured-dagr' && !duskAwake() ? .5 : 0;
        combat.setProfile({ ...profile, damage: profile.damage + damage });
        combat.setInfusions(shotInfusions());
        const extra = power?.projectile ? [power.projectile] : [];
        for (const effect of equippedTalismanEffects())
            if (effect.kind === 'projectile')
                extra.push({ kind: effect.rule, amount: 1 });
        combat.setProjectileRules(inventory.projectileRules(extra));
    }
    function attachCombat(nextWorld) {
        syncFamiliars();
        combat = new SoulboltCombat(nextWorld, actor, mode === 'practice');
        hero.configureCombat(combat);
        bindCombatRunes();
        if (chamberProp)
            combat.setSceneryHitHandler((point, radius, damage) => {
                const prop = chamberProp;
                const hit = hitChamberProp(prop, point, radius, damage);
                if (hit?.broken)
                    rewardProp(prop);
                return hit;
            });
        if (encounter)
            combat.setHostileHitHandler((p, radius, damage, dir, infusions, ignored) => encounter?.hitAt(p, radius, damage, dir, infusions, ignored) || null, () => encounter?.enemies ?? []);
        combat.setBlastHandler((origin, radius, damage) => {
            encounter?.shockwave(origin, radius, damage);
            magicPulse = { origin: { ...origin }, remaining: .21, radius, color: '#e7aa74' };
        });
        combat.on('shot', () => tactics.fired());
        sparks.length = 0;
        combat.on('impact', e => {
            if (e.targetId && e.damage > 0)
                feedback.add({ x: e.x, y: e.y }, 'hit', e.damage);
            if (sparks.length >= 24)
                sparks.shift();
            sparks.push({ x: e.x, y: e.y, life: .3, maxLife: .3, kind: e.targetId ? 'impact' : 'wall' });
        });
        combat.on('break', e => {
            feedback.add({ x: e.x, y: e.y }, 'shatter');
            if (sparks.length >= 24)
                sparks.shift();
            sparks.push({ x: e.x, y: e.y, life: .65, maxLife: .65, kind: 'break' });
        });
    }
    let metrics;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function refreshChart() {
        if (!chart || !chartPanel?.open || !floor || !floorRoom)
            return;
        const archiveOpen = hasArtifact(artifactProgress, 'etched-spindle');
        const foresight = character === 'hrafn' || character === 'fractured-hrafn' && !foretelling || forms.includes('allseeing');
        const signature = JSON.stringify([floor.seed, floor.number, floorRoom.id, floor.condition, [...visited], [...revealedSecrets], archiveOpen, foresight]);
        if (signature === chartSignature)
            return;
        chartSignature = signature;
        paintFloorChart(chart, floorChartNodes(floor, floorRoom.id, visited, revealedSecrets, foresight, archiveOpen));
    }
    const memoryPanel = document.querySelector('[data-crown-memory]');
    function emitState() {
        const forest = forestSite();
        const memory = crownMemory(floor?.chapter, character) ?? threadMemory(floor?.chapter);
        if (memoryPanel) {
            memoryPanel.hidden = !memory;
            updateText(memoryPanel, memory ?? '');
        }
        setCanvasData('character', character);
        setCanvasData('difficulty', difficulty ?? '');
        updateText(characterName, seeds ? archetype.short.toUpperCase() : 'WAYFARER');
        const charge = combat?.charging ?? 0;
        const fracturedAction = availableFracturedAction();
        const forecastRoom = character === 'fractured-hrafn' && floor && !foretelling ? nextForetellingRoom(floor, visited, realityRewrite?.room) : undefined;
        const fateStatus = character === 'fractured-hrafn' ? (foretelling ? 'FORESIGHT SPENT' : 'FORESIGHT') :
            character === 'fractured-nott' ? shadowIntegrity === 0 ? 'SHADOW DISPERSED' : hero.movement.activeBody === 'echo' ? `SHADOW · ${shadowIntegrity}/2` : 'SHADOW READY' :
                character === 'fractured-mimir' ? hero.movement.activeBody === 'echo' ? 'BODY EXPOSED' : 'PROJECTION READY' :
                    character === 'fractured-brokkr' ? `RUNE SCRAP ${salvage.amount}` :
                        character === 'fractured-lokk' ? mask?.name.toUpperCase() ?? 'MASK ON ENTRY' :
                            character === 'fractured-asta' ? runeSpells.readout :
                                character === 'fractured-fen' ? pack.readout :
                                    character === 'fractured-ivar' ? covenant.readout :
                                        character === 'fractured-dagr' ? duskAwake() ? 'DAGR EXPOSED' : 'DUSK EXPOSED' :
                                            character === 'fractured-runa' ? ashRite.readout :
                                                character === 'fractured-hroth' ? hammer.readout : undefined;
        updateText(characterAbility, fracturedAction?.label ?? fateStatus ?? hero.movement.spectralReadout ?? combat?.precisionReadout ?? (charge >= CHARGE_MIN ? 'CHARGE READY' : charge > 0 ? 'CHARGING' : tactics.readout));
        if (isFracturedHero(character))
            updateText(useButton?.querySelector('small') ?? null, character === 'fractured-brynja' && encounter?.snapshot.phase === 'locked' ? (tactics.shieldRaised ? 'LOWER' : 'RAISE') :
                character === 'fractured-asta' && encounter?.snapshot.phase === 'locked' ? 'CAST' :
                    character === 'fractured-fen' && encounter?.snapshot.phase === 'locked' ? (pack.attacking ? 'RECALL' : 'HUNT') :
                        character === 'fractured-hroth' && encounter?.snapshot.phase === 'locked' ? 'SWING' :
                            canSwitchShadow() ? character === 'fractured-dagr' ? 'SHIFT' : hero.movement.activeBody === 'echo' ? 'RETURN' :
                                character === 'fractured-mimir' ? 'PROJECT' : 'SHIFT' : fracturedAction?.button ?? 'USE');
        const form = forms[0];
        updateText(relicHeading, !form ? 'FATEBOUND RELICS' : forms.length > 1 ? `${forms.length} FORMS BOUND` : TRANSFORMATIONS[form].short);
        const rules = floorRules();
        updateText(conditionLabel, frost > 0 ? 'FROST SLOWED' : rooted > 0 ? 'ROOT SNARE' : rules.label);
        const tone = frost > 0 || rooted > 0 ? 'curse' : rules.kind;
        if (conditionLabel && conditionLabel.dataset.tone !== tone)
            conditionLabel.dataset.tone = tone;
        if (floor && floorRoom) {
            setCanvasData('floorCondition', floor.condition);
            updateText(conditionDescription, rules.description);
            refreshChart();
        }
        setCanvasData('actorX', actor.x.toFixed(2));
        setCanvasData('actorY', actor.y.toFixed(2));
        const state = combat?.state;
        setCanvasData('boltCount', String(state?.activeBolts || 0));
        setCanvasData('physicsTick', String(clock.ticks));
        setCanvasData('hitboxRadius', String(HERO_RADIUS));
        setCanvasData('safeSpawn', String(Boolean(world && isPositionFree(world, actor))));
        setCanvasData('shots', String(state?.shots || 0));
        setCanvasData('hits', String(state?.hits || 0));
        setCanvasData('shattered', String(state?.shattered || 0));
        setCanvasData('liveTargets', String(state?.liveTargets || 0));
        if (einherjar)
            updateText(score, `TIME ${einherjarTime(einherjarTicks)}`);
        const missingRelic = drops.some(d => d.kind === 'relic' && !d.offer && !d.collected);
        const offerAvailable = drops.some(d => (d.offer || d.station) && !d.collected);
        const service = floorRoom?.kind === 'shop' || floorRoom?.kind === 'shrine' || floorRoom?.kind === 'forge' || floorRoom?.kind === 'altar';
        const rare = floorRoom?.rare;
        const reversal = rare === 'reversal' ? reversalHint() : undefined;
        const cairn = floorRoom?.kind === 'cairn-gate' ? cairnHint() : undefined;
        const surety = floorRoom?.kind === 'surety-crypt' ? (revivalPact ? 'PACT CHOSEN · RETURN' : 'CHOOSE SILVER OR A MORTAL CONTAINER · USE') : undefined;
        const celestial = floorRoom?.kind === 'celestial-sanctuary' ? floorRoom.celestial : undefined;
        const loom = floorRoom?.kind === 'reality-loom';
        const th = rare ? { label: RARE_ROOMS[rare].name.toUpperCase(), detail: reversal ?? (missingRelic ? 'CLAIM · RETURN' : offerAvailable ? 'APPROACH THE OFFERING · USE' : 'GO TO THE DOOR'), tone: 'calm', fraction: 0 }
            : loom ? { label: 'REALITY LOOM', detail: offerAvailable ? 'CHOOSE A STATION · USE' : 'RETURN TO THE DESCENT', tone: 'calm', fraction: 0 }
                : celestial ? { label: celestial === 'meridian-sanctuary' ? 'MERIDIAN SANCTUARY' : 'VAULT SANCTUARY',
                    detail: inventory.state.relics.includes(CELESTIAL_SOURCES[celestial].key) ? 'LENS ALIGNED · ENTER THE GUARDIAN’S HALL' :
                        CELESTIAL_STATIONS[celestial].hint, tone: 'calm', fraction: 0 }
                    : surety ? { label: 'SURETY CRYPT', detail: surety, tone: 'calm', fraction: 0 }
                        : cairn ? { label: 'CAIRN GATE', detail: cairn, tone: 'calm', fraction: 0 }
                            : floorRoom?.kind === 'artifact-archive' ? { label: 'GJÖLL ARCHIVE', detail: offerAvailable ? 'APPROACH THE LOOM · USE' : 'RETURN TO THE HALLS', tone: 'calm', fraction: 0 }
                                : floorRoom?.kind === 'secret' ? { label: 'HIDDEN CACHE', detail: floorRoom.artifact ? 'SEARCH THE CACHE · USE' : 'USE CHEST', tone: 'calm', fraction: 0 }
                                    : service ? { label: floorRoom.kind === 'altar' ? 'SACRIFICE ALTAR' : RELIC_SOURCE_LABELS[floorRoom.relicSource],
                                        detail: offerAvailable ? (floorRoom.kind === 'altar' ? 'APPROACH THE ALTAR · USE' : 'APPROACH THE OFFERING · USE') : 'GO TO THE DOOR', tone: 'calm', fraction: 0 }
                                        : mode === 'treasure' ? { label: 'TREASURE', detail: missingRelic ? 'CLAIM • RETURN' : 'GO TO THE DOOR', tone: 'calm', fraction: 0 }
                                            : floorRoom && mode === 'crypt' && !encounter ? { label: 'ROOM CLEARED', detail: 'FIND A DOOR', tone: 'cleared', fraction: 1 }
                                                : threatStatus(mode, encounter?.snapshot);
        updateText(seedLabel, floor?.seed ?? '');
        updateText(threatLabel, th.label);
        updateText(threatDetail, th.detail);
        if (threatStrip && threatStrip.dataset.tone !== th.tone)
            threatStrip.dataset.tone = th.tone;
        if (threatGauge) {
            const percent = `${Math.round(th.fraction * 100)}%`;
            if (threatGauge.style.width !== percent)
                threatGauge.style.width = percent;
        }
        const hs = health.state;
        setCanvasData('revivalPact', revivalPact ?? '');
        setCanvasData('spectralSeconds', String(Math.ceil(spectralSeconds)));
        if (pactReadout) {
            pactReadout.hidden = revivalPact === undefined && spectralSeconds === 0;
            updateText(pactReadout, spectralSeconds > 0 ? `SPECTRAL ${Math.ceil(spectralSeconds)}S` :
                revivalPact === 'spent' ? 'SURETY SPENT' : revivalPact ? 'SURETY READY' : '');
        }
        const serpentCurrent = inSerpent() && encounter?.snapshot.phase === 'locked' ? serpentFlow(chamberSeconds, inHeartCoil()).current.x : 0;
        setCanvasData('serpentCurrent', String(serpentCurrent));
        setCanvasData('heartUnits', String(hs.units));
        setCanvasData('heartMax', String(hs.maxUnits));
        if (inMuspelheim()) {
            const percent = Math.floor(100 * heat / MAX_MUSPEL_HEAT);
            setCanvasData('heat', String(percent));
            if (heatReadout) {
                heatReadout.hidden = false;
                updateText(heatReadout, `HEAT ${percent}%`);
            }
        }
        if (floorRoom) {
            const protection = health.protection;
            setCanvasData('spiritUnits', String(protection.spirit));
            setCanvasData('cursedUnits', String(protection.cursed));
            setCanvasData('boneCount', String(protection.bone.length));
            const special = [
                { label: 'Eternal', glyph: '✧', units: protection.eternal ?? 0 },
                { label: 'Golden', glyph: '¤', units: protection.golden ?? 0 },
                { label: 'Rot', glyph: '✹', units: protection.rot ?? 0 },
                { label: 'Oath', glyph: 'ᚺ', units: protection.oath ?? 0 }
            ];
            for (const { label, units } of special)
                setCanvasData(`${label.toLowerCase()}Units`, String(units));
            const filledBone = protection.bone.reduce((total, units) => total + units, 0);
            const badges = [protection.spirit ? `◇ ${protection.spirit / 2}` : '', protection.cursed ? `◆ ${protection.cursed / 2}` : '',
                ...special.filter(heart => heart.units > 0).map(heart => `${heart.glyph} ${heart.units / 2}`),
                protection.bone.length ? `♧ ${filledBone}/${protection.bone.length * 2}` : ''].filter(Boolean).join(' · ');
            if (protectionReadout) {
                if (protectionReadout.hidden === Boolean(badges))
                    protectionReadout.hidden = !badges;
                updateText(protectionReadout, badges);
                const accessible = [`Spirit Hearts ${protection.spirit / 2}`, `Cursed Hearts ${protection.cursed / 2}`,
                    ...special.filter(heart => heart.units > 0).map(heart => `${heart.label} Hearts ${heart.units / 2}`),
                    `Bone Hearts ${protection.bone.length}${protection.bone.length ? `, filled ${protection.bone.map(units => units / 2).join(' and ')}` : ''}`].join(', ');
                if (protectionReadout.getAttribute('aria-label') !== accessible)
                    protectionReadout.setAttribute('aria-label', accessible);
            }
        }
        setCanvasData('invulnerability', hs.grace.toFixed(4));
        setCanvasData('dead', String(hs.dead));
        setCanvasData('healthHits', String(hs.hits));
        setCanvasData('healthHealed', String(hs.healed));
        setCanvasData('hazardHits', String(trial?.state.contacts ?? chamberContacts));
        setCanvasData('shrineReady', String(trial?.shrine.ready ?? false));
        setCanvasData('restarts', String(restarts));
        const activeExit = floorRoom ? floorDoors.find(door => door.direction === gateDirection)?.point : encounter?.exit || practiceExit;
        setCanvasData('exitX', activeExit ? activeExit.x.toFixed(2) : '');
        setCanvasData('exitY', activeExit ? activeExit.y.toFixed(2) : '');
        setCanvasData('room', mode);
        setCanvasData('exitDirection', gateDirection);
        setCanvasData('roomId', currentRoom?.id || '');
        setCanvasData('roomIndex', String(roomIndex + 1));
        setCanvasData('roomTotal', String(FIRST_SOUL_CHAMBERS));
        setCanvasData('catalogCount', String(25));
        setCanvasData('relicCount', String(inventory.state.relics.length));
        setCanvasData('silver', String(inventory.state.silver));
        setCanvasData('remainingDrops', String(drops.filter(d => !d.collected).length));
        setCanvasData('relicGateReady', String(!drops.some(d => d.kind === 'relic' && !d.collected)));
        const exitOpen = floorRoom ? floorDoorsOpen() : mode === 'practice' || encounter?.snapshot.phase === 'gate' && !drops.some(d => d.kind === 'relic' && !d.collected);
        if (floorRoom) {
            setCanvasData('floorSeed', floor.seed);
            setCanvasData('floorRoom', floorRoom.id);
            setCanvasData('chapter', floor.chapter ?? '');
            setCanvasData('alternateGates', availableExits.flatMap(door => door.edge?.branch ? [door.direction] : []).join(','));
            setCanvasData('floorNumber', String(floor.number));
            setCanvasData('challenge', challengeId ?? '');
            setCanvasData('realm', biome());
            setCanvasData('frosted', String(frost > 0));
            setCanvasData('airborne', String(airborne()));
            setCanvasData('familiars', squad.visible.map(familiar => familiar.id).join(','));
            updateText(floorNumberLabel, hoard ? (hoardDelay > 0 ? `WAVE IN ${Math.ceil(hoardDelay)}` :
                floorRoom.hoardWave ? `WAVE ${floorRoom.hoardWave}/3` : forsaken ? 'FORSAKEN HOARD' : 'HOARD TRIALS') : challenge ? 'CHALLENGE' : `FLOOR ${floor.number}/${floorTotal()}`);
            setCanvasData('bossId', floorRoom.boss ?? '');
            setCanvasData('secretRevealed', String(revealedSecrets.size));
            setCanvasData('propHp', String(chamberProp?.hp ?? 0));
            setCanvasData('geometry', floorRoom.geometry ?? '');
            setCanvasData('roomShape', floorRoom.geometry ? ROOM_VARIANTS[floorRoom.geometry].shape : 'standard');
            setCanvasData('midgardSite', currentMidgardSite() ?? '');
            setCanvasData('roomWidth', world?.width.toFixed(2) ?? '');
            setCanvasData('roomHeight', world?.height.toFixed(2) ?? '');
            const { keys, bombs } = supplies.state;
            setCanvasData('keys', String(keys));
            setCanvasData('bombs', String(bombs));
            setCanvasData('hoardUnlocked', String(hoardUnsealed));
            const bombState = bomb ? (bomb.remaining > 0 ? 'fuse' : 'blast') : '';
            setCanvasData('bombState', bombState);
            updateText(keyCounter, `KEY ${keys}`);
            updateText(bombCounter, `BOMB ${bombs}`);
            const canBomb = challenge?.restriction !== 'bombs' && !!bombs && !bomb && canPlaceBombHere() && !dead && !complete;
            if (bombButton && bombButton.disabled === canBomb)
                bombButton.disabled = !canBomb;
            const { active, talisman, consumable } = loadout.state;
            const item = active ? RELIC_REGISTRY.requireActive(active.id) : undefined;
            const held = consumable ? describeConsumable(consumable.id) : undefined;
            setCanvasData('activeId', active?.id ?? '');
            setCanvasData('activeCharge', String(active?.charge ?? 0));
            setCanvasData('talisman', talisman?.id ?? '');
            setCanvasData('consumable', consumable?.id ?? '');
            updateText(activeLabel, item ? `${active.charge}/${item.cost}` : 'RELIC');
            if (activeButton) {
                const enabled = challenge?.restriction !== 'actives' && loadout.activeReady && !dead && !complete;
                if (activeButton.disabled === enabled)
                    activeButton.disabled = !enabled;
                const label = item ? `${item.name}, ${active.charge} of ${item.cost} charges · Q` : 'Active relic · Q';
                if (activeButton.getAttribute('aria-label') !== label)
                    activeButton.setAttribute('aria-label', label);
            }
            if (consumableButton) {
                const enabled = challenge?.restriction !== 'consumables' && !!consumable && !dead && !complete;
                if (consumableButton.disabled === enabled)
                    consumableButton.disabled = !enabled;
                const label = held ? `Use ${held.name} · F` : 'Use held consumable · F';
                const hint = held ? `${held.name} · ${held.title}` : 'Use held consumable · F';
                if (consumableButton.title !== hint)
                    consumableButton.title = hint;
                updateText(consumableButton.querySelector('small'), held?.category === 'scroll' ? 'SAGA' : held?.category === 'brew' ? 'BREW' : held?.category === 'rune' ? 'RUNE' : 'ITEM');
                if (consumableButton.getAttribute('aria-label') !== label)
                    consumableButton.setAttribute('aria-label', label);
            }
            updateText(gearActive, item ? `${item.name} · ${item.description} · RELIC uses a full charge (${active.charge}/${item.cost}). Clear a room to regain one charge.` : 'Empty. Equip an active relic with USE.');
            updateText(gearTalisman, talisman ? equipmentSummary(talisman) : 'Empty. Talismans work while worn.');
            updateText(gearHeld, held ? `${held.name} · ${held.category === 'brew' ? held.title : held.description} Press ITEM to use it once.` : 'Empty. Equip a consumable with USE.');
        }
        setRootData('doorReady', String(Boolean(exitOpen)));
        setRootData('routeChoice', String(exitOpen && floorRoom?.kind === 'boss' && availableExits.length > 1));
        setCanvasData('roomPhase', encounter?.snapshot.phase || (complete ? 'finished' : 'gate'));
        setCanvasData('roomWave', String(encounter?.snapshot.wave || 0));
        setCanvasData('hostilesAlive', String(encounter?.snapshot.enemies.filter(e => e.alive).length || 0));
        setCanvasData('hostileKills', String(encounter?.snapshot.kills || 0));
        setCanvasData('bossPhase', String(encounter?.snapshot.bossPhase || 0));
        setCanvasData('bossDefeated', String(encounter?.snapshot.bossDefeated || false));
        setCanvasData('enemyProjectiles', String(encounter?.snapshot.projectiles.length || 0));
        setRootData('roomName', complete ? 'COMPLETE' : mode.toUpperCase());
        const visibleDoors = floorRoom ? floorDoors.filter(({ direction }) => floorDoorAvailable(direction) && !concealedPassage(direction)) : [];
        const archiveChoice = exitOpen && visibleDoors.some(({ direction }) => {
            const next = floorRoom?.doors[direction];
            return next !== undefined && floor?.rooms[next]?.kind === 'artifact-archive';
        });
        setRootData('archiveChoice', String(archiveChoice));
        const objectiveContext = {
            mode: mode === 'treasure' ? 'crypt' : mode, phase: encounter?.snapshot.phase || 'gate',
            alive: encounter?.snapshot.enemies.filter(e => e.alive).length || 0,
            missingRelic: !floorRoom && missingRelic,
            roomNumber: roomIndex + 1, roomTotal: FIRST_SOUL_CHAMBERS, exitDirection: gateDirection
        };
        const doorChoices = floorRoom && exitOpen && visibleDoors.length > 1
            ? visibleDoors.map(({ direction }) => `${EXIT_LABELS[direction].arrow} ${floorDoorLabel(direction)}${needsHoardKey(direction) ? ' (key)' : ''}`).join(' · ')
            : '';
        const routeChoice = Boolean(doorChoices && (mode === 'warden' || archiveChoice || service));
        const hasReward = drops.some(drop => !drop.collected && !drop.offer && !drop.station);
        const objective = hoardDelay > 0 ? `Get ready. Next wave in ${Math.ceil(hoardDelay)}s.` :
            reversal ?? cairn ?? surety ?? (routeChoice ? `Choose a door · ${doorChoices}` :
                service && offerAvailable ? 'Approach the offering and press USE.' :
                    challenge && mode === 'crypt' && !exitOpen ? 'CLEAR THREE WAVES · DEFEAT THE GUARDIAN' :
                        floorRoom?.kind === 'secret' && hasReward ? 'Search this cache, then return through the door.' :
                            floorRoom ? descentObjective(objectiveContext, floorDoorLabel(gateDirection), hasReward, !state?.shattered) : objectiveText(objectiveContext));
        setRootData('roomPhase', objective);
        updateText(statusFooter, objective);
        updateText(pauseObjective, objective);
        const cue = nearbyInstruction(Boolean(exitOpen), Boolean(rules.hideRelics));
        const listedDoors = routeChoice ? '' : doorChoices;
        updateText(nearbyLabel, cue ? 'Nearby' : listedDoors ? 'Doors' : 'Room');
        const practiceNote = trial ? 'No enemies here. Amber circles burn when lit. The green cross heals.' : 'No enemies here. The marked figures are practice targets.';
        updateText(nearbyCue, cue || listedDoors || (mode === 'practice' ? practiceNote :
            th.tone === 'urgent' ? 'Move away from the marked attack.' : exitOpen ? (hasReward ? 'Approach a reward for instructions.' : 'Open doors are marked in green.') :
                'Aim at enemies to fire. Sidestep enemy shots and marked floor attacks.'));
        updateText(doorHint, `${EXIT_LABELS[gateDirection].arrow} ${EXIT_LABELS[gateDirection].label} DOOR`);
        updateText(silverCounter, `SILVER ${inventory.state.silver}`);
        updateText(ledgerCurrency, floorRoom ? `${inventory.state.silver} silver for shops · ${supplies.state.keys} keys for locks · ${supplies.state.bombs} bombs to break obstacles or hit foes` : `${inventory.state.silver} silver`);
        const ids = inventory.state.relics;
        const relicCount = floor ? String(ids.length) : `${ids.length}/${FIRST_SOUL_RELICS.length}`;
        updateText(ledgerCount, `· ${ids.length} bound`);
        if (displayedRelicLedger !== ids.join(',')) {
            displayedRelicLedger = ids.join(',');
            if (ledgerList) {
                ledgerList.replaceChildren();
                if (!ids.length) {
                    const li = document.createElement('li');
                    li.textContent = 'Walk over a gold relic to gain its power for this run.';
                    ledgerList.append(li);
                }
                for (const id of ids) {
                    const item = RELIC_REGISTRY.require(id);
                    const li = document.createElement('li'), name = document.createElement('strong');
                    name.textContent = `${item.rune} ${item.name} — `;
                    li.append(name, item.description);
                    ledgerList.append(li);
                }
            }
        }
        const nearbyOffer = closestDrop(40, drop => Boolean(drop.offer || drop.station));
        const nearbyTalisman = closestDrop(27, drop => drop.equipment?.slot === 'talisman')?.equipment;
        const shownTalisman = nearbyTalisman?.slot === 'talisman' ? TALISMANS[nearbyTalisman.id] : undefined;
        const stationAction = nearbyOffer?.station?.action;
        const realityTarget = stationAction === 'recast-relic' || stationAction === 'reflect-relic' ? nextRealityRelic() : undefined;
        const realityHint = isRealityAction(stationAction) && stationAction !== 'rewrite-chamber' ?
            realityTarget ? `${REALITY_STATIONS[stationAction].price} SILVER · ${realityTarget.name}` : 'NO SIMPLE RELIC TO OFFER' : undefined;
        const last = ids.at(-1);
        const displayRelic = nearbyOffer?.relic ?? (last ? RELIC_REGISTRY.get(last) : undefined);
        const station = nearbyOffer?.station ? STATION_TERMS[nearbyOffer.station.action] : undefined;
        const concealedRelic = nearbyOffer?.offer && rules.hideRelics;
        if (relicReadout)
            updateText(relicReadout, station?.label ?? (shownTalisman?.name.toUpperCase() ?? (concealedRelic ? 'UNKNOWN RELIC' : displayRelic ? displayRelic.name.toUpperCase() : 'UNBOUND')));
        if (relicEffect) {
            const price = nearbyOffer?.offer ? quotedOfferPrice(nearbyOffer.offer) : 0;
            const description = shownTalisman?.description ?? (concealedRelic ? 'REVEALED WHEN BOUND' : displayRelic?.description || 'GOLD PICKUP = NEW POWER');
            const patronHint = stationAction && isPatronAction(stationAction) ? patronCost(stationAction, donated, patronOath) : undefined;
            const sacrificeHint = stationAction === 'sacrifice' ? altarCost(nearbyOffer.station.uses, oathDebt) : undefined;
            const forecastHint = forecastRoom?.relic ? `CHAMBER ${forecastRoom.depth} · ${forecastRoom.relic.name.toUpperCase()}` : undefined;
            updateText(relicEffect, fracturedAction?.hint ?? forecastHint ?? realityHint ?? patronHint ?? sacrificeHint ?? (character === 'hrafn' && stationAction === 'restock' ? 'FREE · REPLACE CURRENT STOCK' : station?.hint ?? (price ? `${price} SILVER · ${description}` : description)));
        }
        updateText(relicLine, `${relicCount} RELICS`);
        if (patronReadout) {
            const patronStatus = patronOath ? patronProgress(patronOath) :
                stationAction && isPatronAction(stationAction) ? patronTerms(stationAction, donated) : '';
            patronReadout.hidden = !patronStatus;
            updateText(patronReadout, patronStatus);
        }
        if (altarReadout) {
            const altarHint = stationAction === 'sacrifice' ? altarTerms(nearbyOffer.station.uses, oathDebt) :
                oathDebt ? 'OATH DUE · HALF A MORTAL HEART IN THE NEXT BATTLE WITH SPARE HEALTH' : '';
            altarReadout.hidden = !altarHint;
            updateText(altarReadout, altarHint);
        }
        if (artifactReadout) {
            artifactReadout.hidden = !artifactProgress;
            updateText(artifactReadout, artifactProgress ? artifactClue(artifactProgress) : '');
        }
        const heading = mode === 'practice' ? (inNiflheim() ? 'FROZEN LANDING' : inSvartalfheim() ? 'MINE LANDING' : inMuspelheim() ? 'CINDER LANDING' : inJotunheim() ? 'SCREE LANDING' :
            forest === 'alfheim' ? 'SUNLIT GATE' : forest ? 'ROOTED GATE' : inNastrond() ? 'LOWER FERRY LANDING' : inHel() ? 'GJÖLL LANDING' :
                inAsgard() && floor?.chapter ? CAMPAIGN_CHAPTERS[floor.chapter].title : 'ROOTVAULT ANTECHAMBER') :
            mode === 'crypt' ? ((biome() !== 'midgard' || floorRoom?.kind === 'gauntlet') && currentRoom ? currentRoom.title :
                floorRoom?.geometry ? ROOM_VARIANTS[floorRoom.geometry].title : currentRoom?.title || 'FIRST SOUL CHAMBER') :
                mode === 'treasure' ? (floorRoom?.relicSource ? RELIC_SOURCE_LABELS[floorRoom.relicSource] : 'TREASURE CHAMBER') :
                    mode === 'warden' ? BOSS_CATALOG[floorRoom?.boss ?? DEFAULT_BOSS].name : 'DESCENT CLEARED';
        const area = biome();
        updateText(floorLabel, `${area === 'serpent' ? 'World Serpent' : REALM_NAMES[area]} · ${heading}`.toUpperCase());
        // Health may tick at 120 Hz, but the external heart DOM is only rebuilt when
        // a heart is actually damaged, healed, gained or reset.
        const heartSignature = `${hs.units}/${hs.maxUnits}`;
        if (heartLine && lastHeartSignature !== heartSignature) {
            lastHeartSignature = heartSignature;
            heartLine.replaceChildren();
            for (const [i, slot] of heartSlots(hs.units, hs.maxUnits).entries()) {
                const el = document.createElement('span');
                el.className = `heart-icon mortal-${slot}`;
                el.textContent = slot === 'full' ? '♥' : slot === 'half' ? '◐' : '♡';
                el.setAttribute('aria-hidden', 'true');
                el.dataset.slot = String(i);
                heartLine.append(el);
            }
        }
        const description = `${(hs.units / 2).toFixed(hs.units % 2 ? 1 : 0)} / ${hs.containers} HEARTS`;
        updateText(heartReadout, hs.dead ? 'THREAD SEVERED' : description);
        if (heartLine) {
            const label = `Mortal Hearts ${description}`;
            if (heartLine.getAttribute('aria-label') !== label)
                heartLine.setAttribute('aria-label', label);
        }
    }
    function resize() {
        const root = document.documentElement;
        // Reserve enough height for the same camera even when the side grips get narrower.
        const screenLimit = `${Math.floor(parent.clientHeight * WIDTH / MIN_CAMERA_HEIGHT)}px`;
        if (root.style.getPropertyValue('--gamepad-screen-limit') !== screenLimit) {
            root.style.setProperty('--gamepad-screen-limit', screenLimit);
        }
        const bounds = parent.getBoundingClientRect();
        const next = bounds.width >= 1 && bounds.height >= 1
            ? stageMetrics(bounds.width, bounds.height, window.devicePixelRatio || 1)
            : undefined;
        const cameraLimited = bounds.width >= 1 && (!next || next.cameraHeight < MIN_CAMERA_HEIGHT);
        root.toggleAttribute('data-camera-limited', cameraLimited);
        if (!next || cameraLimited) {
            if (hasViewport) {
                hasViewport = false;
                resetFrameClock();
                syncFrameSchedule();
                onViewportLost();
            }
            return;
        }
        const previousMetrics = metrics;
        metrics = next;
        hasViewport = true;
        syncFrameSchedule();
        if (previousMetrics?.pixelWidth === next.pixelWidth && previousMetrics.pixelHeight === next.pixelHeight &&
            previousMetrics.cameraHeight === next.cameraHeight)
            return;
        canvas.width = next.pixelWidth;
        canvas.height = next.pixelHeight;
        setCanvasData('cameraWidth', next.cameraWidth.toFixed(2));
        setCanvasData('cameraHeight', next.cameraHeight.toFixed(2));
        // Authored chambers keep their collision and combat state when the display is resized.
        if (floorRoom?.geometry && world) {
            render();
            return;
        }
        world = makeRootvaultWorld(next.cameraWidth, next.cameraHeight);
        if (!initialized) {
            actor = safeSpawn(world);
            initialized = true;
        }
        else if (!isPositionFree(world, actor))
            actor = safeSpawn(world, actor);
        // Reframe hostile positions while retaining their health/wave/progress on orientation change.
        const previous = trial?.exportState();
        if (floorRoom) {
            layoutFloorDoors();
            if (drops.some(drop => !drop.collected))
                positionFloorDrops();
        }
        else
            practiceExit = placeDirectedExit(world, actor, 'east');
        if (encounter) {
            encounter.reframe(world);
            if (!floorRoom)
                gateDirection = encounter.exitDirection;
        }
        exitTrail = [];
        routeRefresh = 0;
        feedback.reset();
        woundInk.reset();
        motionTrails.reset();
        attachCombat(world);
        const movement = combat?.getMovementWorld() || world;
        if (!isPositionFree(movement, actor))
            actor = safeSpawn(movement, actor);
        if (hasSecondBody()) {
            const bodies = hero.movement.save();
            if (bodies)
                hero.movement.restore(movement, { ...bodies, resting: safeSpawn(movement, bodies.resting) });
            else
                startShadow(movement);
        }
        trial = mode === 'practice' ? createTrial(world) : undefined;
        if (previous && trial)
            trial.restoreState(previous);
        if (pendingRestore) {
            const saved = pendingRestore;
            pendingRestore = undefined;
            if (!restoreRun(saved))
                seeds?.onRestoreFailure?.();
        }
        emitState();
        render();
    }
    function render() {
        const time = reduced.matches ? 0 : lastTime / 1000;
        const fewerParticles = document.documentElement.hasAttribute('data-fewer-particles');
        const forest = forestSite();
        if (!metrics || !world)
            return;
        const W = world.width, H = world.height;
        const fitted = floorRoom?.geometry ? fitRoomFrame(metrics.pixelWidth, metrics.pixelHeight, W, H) : undefined;
        if (fitted) {
            g.resetTransform();
            rect(g, 0, 0, metrics.pixelWidth, metrics.pixelHeight, '#0b0c14');
            g.save();
            g.setTransform(fitted.scale, 0, 0, fitted.scale, fitted.x, fitted.y);
            g.beginPath();
            g.rect(0, 0, W, H);
            g.clip();
        }
        else
            g.setTransform(metrics.pixelWidth / W, 0, 0, metrics.pixelHeight / H, 0, 0);
        const site = currentMidgardSite();
        if (floorRoom) {
            const signature = `${floor.seed}:${floor.number}:${floorRoom.id}`;
            if (!paintDescentRoom(g, world, biome(), site, signature)) {
                if (inNiflheim())
                    paintNiflheim(g, world, signature);
                else if (inSvartalfheim())
                    paintSvartalfheim(g, world, signature);
                else if (inJotunheim())
                    paintJotunheim(g, world);
                else if (inMuspelheim())
                    paintMuspelheim(g, world, signature);
                else if (forest)
                    paintForest(g, world, forest, signature);
                else if (inNastrond())
                    paintNastrond(g, world, signature, floorRoom.kind === 'boss');
                else if (inHel())
                    paintHelHall(g, world, signature, floorRoom.kind === 'boss');
                else if (inSerpent())
                    paintSerpent(g, world, inHeartCoil());
                else if (inAsgard())
                    paintAsgardHall(g, world, signature, floor?.chapter === 'valaskjalf' && floorRoom.kind === 'boss');
                else if (site)
                    paintMidgard(g, world, site, signature);
            }
        }
        else
            paintSanctuary(g, W, H, time, currentRoom?.family || 'ROOT', roomIndex);
        const artwork = currentRoom?.artBaseId ? { ...currentRoom, id: currentRoom.artBaseId } : currentRoom;
        const artIndex = currentRoom ? (currentRoom.artBaseId ? Number(currentRoom.artBaseId.slice(-2)) - 1 : Number(currentRoom.id.slice(-2)) - 1) : 0;
        if (!floorRoom && currentRoom && mode === 'crypt') {
            paintChronicleFloor(g, W, H, currentRoom.family, artIndex, reduced.matches);
            paintEddicCornice(g, W, H, time, currentRoom.family, artIndex, reduced.matches);
            paintVaultDepth(g, W, H, time, currentRoom.family, artIndex, reduced.matches);
            paintSagaStandards(g, W, H, time, currentRoom.family, artIndex, reduced.matches);
            paintChamberSagaStones(g, W, H, time, currentRoom.family, artIndex, reduced.matches);
            paintRoomFamily(g, W, H, time, artwork);
            paintRoomSigil(g, W, H, time, currentRoom);
            paintVaultCanopies(g, W, H, currentRoom.family, artIndex);
            paintSagaPillars(g, W, H, currentRoom.family, artIndex);
            paintSagaFloorFrieze(g, W, H, currentRoom.family, artIndex);
            // Lower-wall reliefs stay beneath all threats and loot.
            paintThresholdReliefs(g, W, H, currentRoom.family, artIndex);
        }
        if (trial)
            drawEmberTrial(g, trial, time);
        if (currentRoom && mode === 'crypt')
            paintChamberAmbience(g, W, H, time, currentRoom.family, roomIndex);
        const opacity = floorRules().mist ?? (inNiflheim() ? .29 : 0);
        if (opacity) {
            const mist = g.createRadialGradient(actor.x, actor.y, 36, actor.x, actor.y, Math.max(W, H) * .7);
            mist.addColorStop(0, 'rgba(23,33,49,0)');
            mist.addColorStop(1, `rgba(23,33,49,${opacity})`);
            g.fillStyle = mist;
            g.fillRect(0, 0, W, H);
        }
        const rules = floorRules();
        if (floorRoom?.kind === 'gauntlet')
            paintGauntletPads(g, chamberEmbers);
        else if (inNiflheim())
            paintFrostPads(g, chamberEmbers);
        else if (inSvartalfheim())
            paintForgeHazards(g, chamberEmbers);
        else if (inJotunheim())
            paintRockfalls(g, chamberEmbers, time, reduced.matches);
        else if (inSerpent()) {
            paintSerpentPools(g, chamberEmbers);
            if (encounter?.snapshot.phase === 'locked')
                paintSerpentCurrent(g, world, chamberSeconds, inHeartCoil());
        }
        else if (inMuspelheim())
            paintLavaVents(g, chamberEmbers, time, reduced.matches);
        else if (forest)
            paintForestHazards(g, chamberEmbers, forest);
        else if (inNastrond())
            paintUndertow(g, chamberEmbers);
        else if (inHel())
            paintDeadLights(g, chamberEmbers);
        else if (inAsgard())
            paintSkySeals(g, chamberEmbers);
        else if (fitted)
            drawEmberPads(g, chamberEmbers, time);
        if (document.documentElement.hasAttribute('data-hazard-markers')) {
            if (trial)
                paintHazardMarkers(g, trial.pads);
            paintHazardMarkers(g, chamberEmbers);
        }
        if (floorRoom?.kind === 'miniboss' || floorRoom?.kind === 'gauntlet')
            paintTrialMarks(g, world, floorRoom.kind === 'gauntlet');
        if (forms.includes('muspel'))
            paintEmberWake(g, wake);
        const source = floorRoom?.relicSource;
        if (floorRoom?.rare)
            paintRareChamber(g, world, floorRoom.rare);
        if (floorRoom?.kind === 'reality-loom')
            paintRealityLoom(g, world, Boolean(realityRewrite), time, reduced.matches);
        if (floorRoom?.kind === 'celestial-sanctuary' && floorRoom.celestial) {
            const { key } = CELESTIAL_SOURCES[floorRoom.celestial];
            paintCelestialSanctuary(g, world, inventory.state.relics.includes(key), floorRoom.celestial === 'vault-sanctuary', time, reduced.matches);
        }
        if (floorRoom?.kind === 'surety-crypt')
            paintSuretyCrypt(g, world, Boolean(revivalPact));
        if (floorRoom?.kind === 'cairn-gate')
            paintCairnGate(g, world, 3 - pendingCairnLevers().length);
        if (floorRoom?.kind === 'artifact-archive') {
            const loom = drops.find(drop => drop.station?.action === 'woven-thread');
            paintGjollLoom(g, loom?.x ?? W * .5, (loom?.y ?? H * .5) - 9, artifactProgress === 'woven-thread');
        }
        if (source === 'shop' || source === 'divine' || source === 'covenant') {
            const offering = drops.find(drop => drop.offer);
            paintRelicVenue(g, offering?.x ?? W * .51, offering?.y ?? H * .52, source);
        }
        if (!fewerParticles) {
            motionTrails.paintGround(g, W, H, currentRoom?.family || 'ROOT', reduced.matches);
            motionTrails.paintDissolves(g, W, H, reduced.matches);
        }
        if (exitTrail.length)
            paintWaystones(g, exitTrail, time);
        if (chamberProp)
            paintChamberProp(g, chamberProp);
        if (floorRoom && mode !== 'complete') {
            const open = floorDoorsOpen();
            for (const door of floorDoors) {
                if (!floorDoorAvailable(door.direction))
                    continue;
                if (concealedPassage(door.direction))
                    paintCrackedPassage(g, door.point);
                else
                    paintDescentGate(g, world, door.point, door.direction, open && !needsHoardKey(door.direction), time, biome(), site, floorDoorLabel(door.direction));
            }
        }
        paintCrownRoots(g, world, floor?.chapter);
        if (encounter)
            drawEncounter(g, encounter, time, !drops.some(d => d.kind === 'relic' && !d.collected), reduced.matches, actor, !floorRoom);
        drawRoomDrops(g, drops, time, actor, reduced.matches, quotedOfferPrice, rules.hideRelics, describeConsumable);
        if (bomb)
            paintRuneBomb(g, bomb);
        if (magicPulse) {
            g.save();
            g.strokeStyle = magicPulse.color;
            g.lineWidth = 2;
            g.globalAlpha = reduced.matches ? .7 : magicPulse.remaining / .24;
            g.beginPath();
            g.arc(magicPulse.origin.x, magicPulse.origin.y, magicPulse.radius, 0, Math.PI * 2);
            g.stroke();
            g.restore();
        }
        if (!floorRoom && mode === 'practice' && practiceExit)
            drawRuneDoor(g, practiceExit, 'east', true, time);
        if (combat) {
            drawPracticeTargets(g, combat.targets, time);
            drawSoulbolts(g, combat.bolts, time, Boolean(floorRoom));
            drawBeamTraces(g, combat.beams);
            paintEarnedSoulboltArt(g, combat.bolts, inventory.state.relics, time, reduced.matches);
        }
        if (!fewerParticles)
            drawCombatSparks(g, sparks);
        paintFamiliars(g, squad.visible, time, reduced.matches);
        paintSoulboltHeading(g, actor, lastAim, firing, time, reduced.matches);
        feedback.paint(g, W, H);
        woundInk.paint(g, W, H, reduced.matches);
        // A subtle flicker is a shape-independent i-frame indicator; no HUD covers the playfield.
        // Keep the real invulnerable actor visible with an authentic scar pose.
        const visibleForms = (character === 'sigrun' || character === 'fractured-sigrun') && !forms.includes('valkyrie') ? [...forms, 'valkyrie'] : forms;
        paintTransformation(g, actor, visibleForms, time, Math.hypot(walking.x, walking.y) > .15, reduced.matches);
        const resting = hero.movement.save()?.resting;
        if (resting && shadowIntegrity > 0) {
            const restingIsShadow = hero.movement.activeBody === 'body';
            g.save();
            g.globalAlpha = character === 'fractured-dagr' ? .8 : restingIsShadow ? .48 : .72;
            if (character === 'fractured-nott' || character === 'fractured-mimir' || character === 'fractured-dagr')
                paintCharacter(g, character, resting, time, ZERO, lastAim, false, reduced.matches, character === 'fractured-dagr' ? health.state.grace : 0, restingIsShadow);
            g.restore();
        }
        if (character === 'fractured-brynja' && tactics.shieldRaised)
            paintFracturedShield(g, actor, lastAim);
        if (character === 'brynja')
            paintBrynja(g, actor, time, walking, lastAim, firing, reduced.matches, health.state.grace);
        else if (character !== 'wayfarer')
            paintCharacter(g, character, actor, time, walking, lastAim, firing, reduced.matches, health.state.grace, tactics.twilightElement === 'spectral' || hero.movement.activeBody === 'echo');
        else
            drawWayfarer(g, actor.x, actor.y, time, walking.x, walking.y, lastAim.x, lastAim.y, firing, reduced.matches, health.state.grace, Boolean(floorRoom));
        if (mode === 'practice' && combat?.state.shattered === 0) {
            const target = combat.targets.find(item => item.alive);
            if (target) {
                g.save();
                g.font = 'bold 11px system-ui, sans-serif';
                g.textAlign = 'center';
                g.lineWidth = 3;
                g.strokeStyle = '#0b1115';
                for (const [label, point, color] of [['YOU', actor, '#d1f5eb'], ['PRACTICE TARGET', target, '#ffe3a7']]) {
                    const x = Math.max(54, Math.min(W - 54, point.x));
                    const y = Math.max(13, point.y - 24);
                    g.strokeText(label, x, y);
                    g.fillStyle = color;
                    g.fillText(label, x, y);
                }
                g.restore();
            }
        }
        if (character === 'fractured-fen')
            paintWolfPack(g, actor, pack.quarry(encounter), pack.progress);
        if (character === 'fractured-hroth') {
            if (hammerFlash)
                paintGiantHammer(g, hammerFlash.origin, hammerFlash.direction, false, true);
            else
                paintGiantHammer(g, actor, hammer.aim ?? lastAim, hammer.braced, false);
        }
        const runePower = activeRunePower();
        if (runePower) {
            g.save();
            g.strokeStyle = runePower.color;
            g.lineWidth = 1.6;
            g.beginPath();
            g.moveTo(actor.x - 17, actor.y + 12);
            g.lineTo(actor.x - 11, actor.y + 17);
            g.lineTo(actor.x + 11, actor.y + 17);
            g.lineTo(actor.x + 17, actor.y + 12);
            g.stroke();
            g.restore();
        }
        paintBoundRuneHalo(g, actor, inventory.state.relics, time, reduced.matches);
        if (!fewerParticles) {
            for (let i = 0; i < embers.length; i++) {
                const e = embers[i], y = (e.y - time * 6 * e.pace % 340 + 340) % 340;
                if (y < H)
                    rect(g, e.x, y, e.s, e.s, i % 3 === 0 ? (site === 'forge' ? '#ed9f60' : '#e9c582') : (site === 'grove' ? '#8cb58b' : '#6d9e94'));
            }
        }
        if (fitted)
            g.restore();
    }
    function floorDoorLabel(direction) {
        const target = floorRoom.doors[direction];
        if (!target) {
            const edge = exitDoors.find(door => door.direction === direction)?.edge;
            if (edge)
                return CAMPAIGN_CHAPTERS[edge.to].gate;
            return exitDoors.length > 1 ? 'ENDING' : 'EXIT';
        }
        const destination = floor.rooms[target];
        if (destination.kind === 'treasure')
            return 'HOARD';
        if (destination.kind === 'secret')
            return 'CACHE';
        if (destination.kind === 'shop')
            return 'SHOP';
        if (destination.kind === 'shrine')
            return 'SHRINE';
        if (destination.kind === 'forge')
            return 'FORGE';
        if (destination.kind === 'miniboss')
            return 'CHAMPION';
        if (destination.kind === 'gauntlet')
            return 'GAUNTLET';
        if (destination.kind === 'altar')
            return 'ALTAR';
        if (destination.kind === 'oath-arena')
            return 'OATH PORTAL';
        if (destination.kind === 'reality-loom')
            return 'REALITY LOOM';
        if (destination.kind === 'celestial-sanctuary')
            return destination.celestial === 'meridian-sanctuary' ? 'MERIDIAN SANCTUARY' : 'VAULT SANCTUARY';
        if (destination.kind === 'celestial-guardian')
            return destination.celestial === 'meridian-sanctuary' ? 'GLASS MERIDIAN' : 'ADVOCATE’S COURT';
        if (destination.kind === 'surety-crypt')
            return 'SURETY CRYPT';
        if (destination.kind === 'cairn-gate')
            return 'CAIRN GATE';
        if (destination.kind === 'artifact-archive')
            return 'GJÖLL ARCHIVE';
        if (destination.rare)
            return RARE_ROOMS[destination.rare].door;
        if (destination.kind === 'boss')
            return 'BOSS';
        return direction === floorRoom.forward ? 'DEEPER' : 'BACK';
    }
    function concealedPassage(direction) {
        const id = floorRoom?.doors[direction];
        return id && isCrackedChamber(floor?.rooms[id]) && !revealedSecrets.has(id) ? id : undefined;
    }
    function needsHoardKey(direction) {
        const target = floorRoom?.doors[direction];
        return !hoardUnsealed && !!target && floor?.rooms[target]?.kind === 'treasure';
    }
    function floorDoorsOpen() {
        return mode !== 'complete' && (!encounter || encounter.snapshot.phase === 'gate');
    }
    function floorDoorAvailable(direction) {
        const target = floorRoom?.doors[direction];
        if (target) {
            const room = floor.rooms[target];
            const kind = room.kind;
            if (kind === 'celestial-guardian' && room.celestial)
                return inventory.state.relics.includes(CELESTIAL_SOURCES[room.celestial].key);
            if (kind === 'artifact-archive')
                return hasArtifact(artifactProgress, 'etched-spindle');
            return kind !== 'oath-arena' || revealedSecrets.has(target);
        }
        return availableExits.some(door => door.direction === direction);
    }
    function updateAvailableExits() {
        availableExits = availableCampaignExitDoors(exitDoors, seeds?.routeProgress?.() ?? {});
        gateDirection = availableExits[0]?.direction ?? floorRoom?.forward ?? floorDoors.find(door => floorDoorAvailable(door.direction)).direction;
    }
    function layoutFloorDoors(entering = false) {
        const room = floorRoom;
        if (entering) {
            const chapter = floor?.chapter;
            if (room.kind === 'boss') {
                const edges = chapter ? campaignEdges(chapter, generation, branch) : [];
                const ending = campaignEndingIn(chapter, generation, branch);
                exitDoors = campaignExitDoors(room.doors, edges, Boolean(ending));
            }
            else
                exitDoors = [];
        }
        floorDoors = placeFloorDoors(world, EXIT_DIRECTIONS.filter(direction => room.doors[direction] !== undefined || exitDoors.some(door => door.direction === direction)));
        updateAvailableExits();
    }
    function enterFloorRoom(room, arrival) {
        const forest = forestSite();
        equipmentNotice = undefined;
        if (patronOath?.patron === 'divine')
            patronOath = { ...patronOath, entryHits: health.state.hits };
        floorRoom = room;
        mask = character === 'fractured-lokk' && floor && isBattleRoom(room) ? lokkMask(floor.seed, floor.number, room.id) : undefined;
        visited.add(room.id);
        world = room.geometry ? makeChamberWorld(room.geometry) : makeRootvaultWorld(metrics.cameraWidth, metrics.cameraHeight);
        currentRoom = room.encounter;
        roomIndex = room.depth - 1;
        mode = room.kind === 'start' ? 'practice' : room.boss ? 'warden' : isBattleRoom(room) ? 'crypt' : 'treasure';
        layoutFloorDoors(true);
        actor = { ...floorDoors.find(door => door.direction === arrival).arrival };
        encounter = undefined;
        trial = undefined;
        clock.reset();
        exitTrail = [];
        routeRefresh = 0;
        feedback.reset();
        woundInk.reset();
        motionTrails.reset();
        wake.reset();
        drops = clearedRooms.get(room.id) ?? [];
        roomRewardPlaced = clearedRooms.has(room.id);
        hoardDelay = hoard && !roomRewardPlaced && isBattleRoom(room) ? HOARD_START_DELAY : 0;
        chamberSeconds = 0;
        chamberWounded = false;
        frost = 0;
        rooted = 0;
        heat = 0;
        bomb = undefined;
        magicPulse = undefined;
        hammerFlash = undefined;
        const reserved = [actor, ...floorDoors.flatMap(door => [door.arrival, door.point])];
        const combatRoom = isBattleRoom(room);
        chamberEmbers = room.kind !== 'gauntlet' && inNiflheim() && combatRoom ? placeFrostPads(world, reserved, room.depth >= 4) :
            inSvartalfheim() && combatRoom ? placeForgeHazards(world, reserved) :
                inSerpent() && combatRoom ? placeSerpentPools(world, reserved, room.kind === 'boss') :
                    inJotunheim() && combatRoom ? placeRockfalls(world, reserved, room.kind === 'boss') :
                        inMuspelheim() && combatRoom ? placeLavaVents(world, reserved, room.kind === 'boss') :
                            forest && combatRoom ? placeForestHazards(world, reserved, forest) :
                                inNastrond() && combatRoom ? placeUndertow(world, reserved, room.kind === 'boss') :
                                    inHel() && combatRoom && room.kind !== 'gauntlet' ? placeDeadLights(world, reserved) :
                                        inAsgard() && combatRoom ? placeSkySeals(world, reserved, floor?.chapter === 'valaskjalf') :
                                            room.geometry ? placeChamberPads(room.geometry, world, reserved).map((point, id) => ({
                                                ...point, id: `${room.kind === 'gauntlet' ? 'gauntlet-spike' : 'chamber-ember'}:${id}`, radius: CHAMBER_PAD_RADIUS, phase: -id * 1.1, active: false, warning: false
                                            })) : [];
        const propKind = room.kind === 'combat' ? propKindAt(room.depth) : undefined;
        chamberProp = roomProps.get(room.id);
        if (!chamberProp && propKind) {
            chamberProp = placeChamberProp(world, `${room.id}:prop`, propKind, [...reserved, ...chamberEmbers]);
            chamberProp.hp = restoredPropHp.get(room.id) ?? chamberProp.hp;
            roomProps.set(room.id, chamberProp);
        }
        propWorld = chamberProp ? worldWithProp(world, chamberProp) : undefined;
        if (!restoringRun && oathDebt && !roomRewardPlaced && combatRoom && health.offerMortalHearts(1)) {
            oathDebt = false;
            updateText(pickupInfo, 'OATH SETTLED · HALF A MORTAL HEART');
        }
        if (!restoringRun) {
            pack.returnToHero();
            hammer.stopSwing();
        }
        if (!roomRewardPlaced && (mode === 'crypt' || mode === 'warden')) {
            if (!restoringRun) {
                tactics.roomStarted();
                if (character === 'fractured-ivar')
                    covenant.startBattle(health.state.hits);
            }
            const plan = currentRoom ? encounterPlan(currentRoom, room.rank) : undefined;
            encounter = new HostileEncounter(propWorld ?? world, mode, actor, plan, gateDirection, room.boss);
            motionTrails.observeEnemies(encounter.snapshot.enemies);
        }
        attachCombat(world);
        if (hasSecondBody())
            startShadow(propWorld ?? combat?.getMovementWorld() ?? world);
        if (mode === 'treasure' && !roomRewardPlaced)
            placeFloorDrops();
        else if (roomRewardPlaced) {
            appendStations();
            if (drops.some(drop => !drop.collected))
                positionFloorDrops();
        }
        walking = ZERO;
        firing = false;
        lastAim = { x: 1, y: 0 };
        emitState();
        checkpoint();
    }
    function positionFloorDrops(newDrops = drops) {
        const floorPoints = reachableFloor(propWorld ?? world, actor);
        const placed = newDrops === drops ? [] : drops.filter(drop => !drop.collected && !newDrops.includes(drop));
        for (const drop of newDrops) {
            if (drop.collected)
                continue;
            const distance = (p) => Math.hypot(p.x - drop.x, p.y - drop.y);
            const candidates = floorPoints.filter(p => Math.hypot(p.x - actor.x, p.y - actor.y) > 24 &&
                floorDoors.every(door => Math.hypot(p.x - door.point.x, p.y - door.point.y) > 25) &&
                placed.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 25));
            candidates.sort((a, b) => distance(a) - distance(b));
            const point = candidates[0];
            if (!point)
                throw new Error('No reachable position for the floor reward');
            drop.x = point.x;
            drop.y = point.y;
            placed.push(point);
        }
    }
    function closestDrop(radius, eligible) {
        let closest;
        for (const drop of drops) {
            if (drop.collected || !eligible(drop))
                continue;
            const distance = Math.hypot(drop.x - actor.x, drop.y - actor.y);
            if (distance < radius) {
                closest = drop;
                radius = distance;
            }
        }
        return closest;
    }
    function equipmentSummary(equipment) {
        if (equipment.slot === 'active') {
            const item = RELIC_REGISTRY.requireActive(equipment.id);
            return `${item.name} · ${item.description}`;
        }
        if (equipment.slot === 'talisman') {
            const item = TALISMANS[equipment.id];
            return `${item.name} · ${item.description}`;
        }
        const item = describeConsumable(equipment.id);
        return `${item.name} · ${item.category === 'brew' ? item.title : item.description}`;
    }
    function nearbyInstruction(exitOpen, hideRelics) {
        const distance = (point) => Math.hypot(point.x - actor.x, point.y - actor.y);
        if (trial?.pads.some(pad => distance(pad) < pad.radius + 13)) {
            return 'Ember circle · Step out when it lights up.';
        }
        if (trial && distance(trial.shrine) < trial.shrine.radius + 13) {
            return trial.shrine.ready ? 'Healing cross · Walk over it to heal a heart.' : 'Healing cross · Unavailable now.';
        }
        if (chamberEmbers.some(pad => (pad.active || pad.warning) && distance(pad) < pad.radius + 14)) {
            return 'Floor hazard · Move off the marked area.';
        }
        if (equipmentNotice && performance.now() < equipmentNotice.expires)
            return equipmentNotice.text;
        const drop = closestDrop(56, () => true);
        if (drop) {
            const ready = distance(drop) < 27;
            if (drop.equipment)
                return `${ready ? 'USE to equip' : 'Approach to equip'} · ${equipmentSummary(drop.equipment)}`;
            if (drop.station)
                return `${STATION_TERMS[drop.station.action].label} · ${STATION_TERMS[drop.station.action].hint}`;
            if (drop.kind === 'chest') {
                const chest = CHESTS[drop.chest ?? 'wooden'];
                return `${chest.label} · ${chest.key && !supplies.state.keys ? 'Needs a key.' : ready ? 'Press USE to open.' : 'Approach and press USE to open.'}`;
            }
            if (drop.relic) {
                const item = hideRelics ? 'Unknown relic' : `${drop.relic.name} · ${drop.relic.description}`;
                if (!drop.offer)
                    return `Walk over to bind · ${item}`;
                const price = quotedOfferPrice(drop.offer);
                return `USE to ${price ? `buy for ${price} silver` : 'claim'} · ${item}`;
            }
            if (drop.kind === 'heart')
                return health.canHeal ? 'Red heart · Walk over it to heal.' : 'Red heart · Heals when you’re wounded.';
            if (drop.kind === 'silver')
                return 'Silver · Walk over it to collect money for shops.';
            if (drop.kind === 'key')
                return 'Key · Walk over it to collect. Opens locked chests and hoards.';
            if (drop.kind === 'bomb')
                return 'Bomb · Walk over it to collect. BOMB places an explosive.';
            if (isHeartPickup(drop.kind))
                return `${HEART_PICKUP_NAMES[drop.kind]} · Walk over it to gain protection.`;
        }
        if (chamberProp && chamberProp.hp > 0 && distance(chamberProp.point) < 46) {
            return chamberProp.kind === 'crate' ? 'Crate · Shoot it to break it.' : 'Wardstone · Break it with a bomb.';
        }
        const door = floorRoom && floorDoors.find(({ direction, point }) => distance(point) < 44 && floorDoorAvailable(direction) && !concealedPassage(direction));
        if (!door)
            return '';
        const label = floorDoorLabel(door.direction);
        if (!exitOpen)
            return `${label} · Clear the room to open this door.`;
        if (needsHoardKey(door.direction))
            return supplies.state.keys ? 'Hoard · Press USE at the door to spend a key.' : 'Hoard · Find a key to open this treasure room.';
        return `${label} · Walk through the open doorway.`;
    }
    function quotedOfferPrice(offer) {
        const price = offer.source === 'shop' ? shopPrice(offer.price, floorRoom?.shopAdjustment ?? 0, donated) : offer.price;
        const venue = floorRoom?.kind === 'shrine' ? 'shrine' : offer.source;
        const adjusted = talismanPrice(price, venue, equippedTalismanEffects());
        return Math.max(Math.min(adjusted, 1), adjusted - inventory.economy('discount'));
    }
    function newOffering(suffix, x, y, excluded) {
        const room = floorRoom;
        const { relicSource: source, offerPool } = room;
        if (!source || !offerPool)
            return;
        const eligibility = relicEligibility();
        const relic = drawRelicFromPool(offerPool, excluded ? { ...eligibility, owned: [...eligibility.owned, excluded] } : eligibility, rngStream(floor.seed, `relic-source:${floor.number}:${room.id}:${offerPool}${suffix}`));
        return relic ? { id: `${room.id}:offering${suffix}`, kind: 'relic', x, y, relic, amount: 1, collected: false,
            offer: { source, price: relicOfferPrice(source, relic) } } : undefined;
    }
    function appendStations() {
        const room = floorRoom;
        const { width, minY, maxY } = world;
        const actions = roomStations(room, character);
        for (const [index, action] of actions.entries()) {
            const id = `${room.id}:station:${action}`;
            if (drops.some(drop => drop.id === id))
                continue;
            const position = room.kind === 'altar' && actions.length === 1 || room.kind === 'artifact-archive' ? .50 : actions.length > 2 ? (index + 1) / (actions.length + 1) : index === 0 ? .30 : .70;
            drops.push({ id, kind: 'station', x: width * position, y: (minY + maxY) / 2 + 21,
                amount: 1, collected: false, station: { action, uses: 0 } });
        }
    }
    function placeFloorDrops() {
        const room = floorRoom;
        const { width, minY, maxY } = world;
        const middleY = (minY + maxY) / 2;
        if (isBattleRoom(room)) {
            if (!room.boss || einherjar)
                discoveries.rooms++;
            const rules = floorRules();
            inventory.roomCleared(health);
            tactics.roomCleared(health);
            rewardTalisman(room.boss ? 'guardian' : 'battle');
            if (room.boss)
                inventory.rewardEvent('guardian-clear', health);
            if (!chamberWounded)
                inventory.rewardEvent('clean-clear', health);
            if (character === 'fractured-asta') {
                runeSpells.roomCleared();
                bindCombatRunes();
            }
            if (character === 'fractured-hroth')
                hammer.stopSwing();
            if (character === 'fractured-ivar') {
                const verdict = covenant.settle(health);
                if (verdict) {
                    bindCombatRunes();
                    updateText(pickupInfo, verdict === 'kept' ? 'IRON OATH KEPT · BONE AND STRONGER BOLTS' : 'IRON OATH BROKEN · OFFERING LOST');
                }
            }
            if (tactics.twilightElement)
                combat?.setInfusions(shotInfusions());
            if (forms.includes('norn'))
                loadout.refill();
            else
                loadout.recharge();
            if (rules.heal)
                health.heal(rules.heal);
            if (rules.silver)
                inventory.awardSilver(rules.silver);
            if (patronOath?.patron === 'divine' && patronOath.entryHits === health.state.hits)
                advancePatron();
        }
        if (room.relic)
            drops.push({ id: `${room.id}:relic`, kind: 'relic', x: width * .5, y: middleY, relic: room.relic, amount: 1, collected: false });
        const { relicSource: source, offerPool } = room;
        if (source === 'forge' && offerPool) {
            const stock = forgeStock(offerPool, relicEligibility(), rngStream(floor.seed, `forge:stock:${room.id}`));
            for (const [index, relic] of stock.entries()) {
                const x = generation >= 29 ? (index + 1) / (stock.length + 1) : .34 + index * .32;
                drops.push({ id: `${room.id}:forge:${relic.id}`, kind: 'relic', x: width * x, y: middleY - 16,
                    relic, amount: 1, collected: false, offer: { source, price: relicOfferPrice(source, relic) } });
            }
        }
        else if (source) {
            const offering = newOffering('', width * .51, middleY - 38);
            if (offering)
                drops.push(offering);
        }
        appendStations();
        const bossReward = room.boss ? BOSS_CATALOG[room.boss].reward : undefined;
        const bounty = encounter?.snapshot.enemies.reduce((sum, enemy) => {
            const definition = enemy.variant ? DEPTH_ENEMIES[enemy.variant] : undefined;
            return sum + (!enemy.alive ? definition?.bounty ?? 0 : 0);
        }, 0) ?? 0;
        if (isBattleRoom(room) && !einherjar)
            drops.push({ id: `${room.id}:silver`, kind: 'silver', x: width * .61, y: middleY,
                amount: room.hoardSilver ?? bossReward?.silver ?? (room.kind === 'gauntlet' ? 12 : room.depth === 6 ? 7 : 2 + room.depth % 3) + (room.rank ? 3 : 0) + bounty, collected: false });
        if (bossReward?.extra && !einherjar)
            drops.push({ id: `${room.id}:boss-reward`, kind: bossReward.extra, x: width * .42, y: middleY + 12,
                amount: bossReward.extra === 'spirit' ? 2 : 1, collected: false });
        if (room.kind === 'combat' && room.depth % 3 === 2)
            drops.push({ id: `${room.id}:heart`, kind: 'heart', x: width * .39, y: middleY + 15, amount: 2, collected: false });
        const stockSource = room.kind === 'combat' && room.depth === 4 ? 'battle' :
            room.boss ? 'guardian' : room.kind === 'treasure' ? 'hoard' : room.kind === 'secret' ? 'hidden' : undefined;
        const token = stockSource && generation >= TALISMAN_GENERATION && !challenge ?
            drawTalisman(stockSource, generation, rngStream(floor.seed, `talisman:${floor.number}:${room.id}`), loadout.state.talisman?.id) : undefined;
        const deepTools = room.kind === 'combat' && room.depth === 8 && generation >= FORGED_RELIC_GENERATION && !challenge ?
            FORGED_ACTIVES[rngStream(floor.seed, `forged-active:${floor.number}:${room.id}`).int(FORGED_ACTIVES.length)] :
            undefined;
        const equipment = deepTools ? { slot: 'active', id: deepTools.id } : token ?? (room.kind === 'combat' ? chamberEquipment(room.depth) : undefined);
        if (equipment)
            drops.push({ id: `${room.id}:gear`, kind: 'gear', equipment, x: width * .55, y: middleY + 28, amount: 1, collected: false });
        const typedHeart = room.kind === 'combat' ?
            (generation >= DEEPER_OATHS_GENERATION ? deeperHeart(biome(), room.depth) : undefined) ?? chamberHeart(room.depth) : undefined;
        if (typedHeart)
            drops.push({ ...typedHeart, id: `${room.id}:protection`, x: width * .67, y: middleY + 21, collected: false });
        for (const [index, reward] of chamberSupplies(room.kind, room.depth).entries()) {
            drops.push({ ...reward, id: `${room.id}:supply:${index}`, x: width * (.35 + index * .28), y: middleY - 21, collected: false });
        }
        if (!challenge) {
            const chest = treasureChest(room.kind, room.depth);
            if (chest)
                drops.push({ id: `${room.id}:treasure`, kind: 'chest', chest, amount: 1, x: width * .68, y: middleY - 24, collected: false });
            if (room.kind === 'combat' && room.depth === 2)
                drops.push({ id: `${room.id}:paths`, kind: 'gear',
                    equipment: { slot: 'consumable', id: 'paths-scroll' }, amount: 1, x: width * .48, y: middleY - 15, collected: false });
        }
        positionFloorDrops();
        roomRewardPlaced = true;
        clearedRooms.set(room.id, drops);
        checkpoint();
    }
    function enterRoom(room) {
        if (!world)
            return;
        if (room === 'crypt') {
            roomIndex++;
            if (roomIndex >= FIRST_SOUL_CHAMBERS) {
                enterRoom('warden');
                return;
            }
            currentRoom = route[roomIndex];
        }
        else
            currentRoom = undefined;
        mode = room;
        trial = undefined;
        sparks.length = 0;
        feedback.reset();
        woundInk.reset();
        motionTrails.reset();
        clock.reset();
        gateDirection = room === 'warden' ? 'north' : directionForChamber(roomIndex);
        drops = [];
        roomRewardPlaced = false;
        exitTrail = [];
        routeRefresh = 0;
        actor = safeSpawn(world, { x: world.width * .26, y: world.minY + 24 });
        encounter = new HostileEncounter(world, room, actor, room === 'crypt' && currentRoom ? encounterPlan(currentRoom) : undefined, gateDirection);
        attachCombat(world);
        motionTrails.observeEnemies(encounter.snapshot.enemies);
        walking = ZERO;
        firing = false;
        lastAim = { x: 1, y: 0 };
        emitState();
    }
    function checkpoint() {
        if (floor && !restoringRun)
            window.dispatchEvent(new Event('runegrave:checkpoint'));
    }
    function finishFloor(exit) {
        const door = availableExits.find(door => door.direction === exit);
        if (!floor || !door)
            return;
        if (!door.edge) {
            finishTrial();
            return;
        }
        branch = door.edge.branch ?? branch;
        realityRewrite = undefined;
        foretelling = undefined;
        floor = createFloorGraph(floor.seed, floor.number + 1, undefined, generation, branch, difficulty);
        visited.clear();
        clearedRooms = new Map();
        revealedSecrets.clear();
        roomProps.clear();
        restoredPropHp.clear();
        hoardUnsealed = false;
        chamberContacts = 0;
        const gainedMortalHeart = health.carryEternalForward();
        if (inventory.transformations().includes('threadbearer'))
            health.grantProtection('eternal', 1);
        health.heal(2);
        if (ashRite.save() === 'spent') {
            ashRite.restore();
            spectralSeconds = 0;
        }
        const opening = floor.rooms[floor.start];
        enterFloorRoom(opening, opening.forward);
        const landing = combat?.getMovementWorld() ?? world;
        actor = safeSpawn(landing);
        trial = createTrial(world);
        const ending = campaignEndingIn(floor.chapter, generation, branch);
        updateText(pickupInfo, gainedMortalHeart ? 'ETERNAL HEART BECAME A MORTAL CONTAINER' : ending ? CAMPAIGN_ENDINGS[ending].arrival : `ENTERED · ${CAMPAIGN_CHAPTERS[door.edge.to].title.toUpperCase()}`);
        emitState();
        checkpoint();
    }
    function finishTrial() {
        mode = 'complete';
        complete = true;
        walking = ZERO;
        firing = false;
        if (floorRoom?.boss)
            updateText(document.querySelector('#clear-summary'), `${BOSS_CATALOG[floorRoom.boss].name} has fallen. You reached the exit.`);
        if (hoard) {
            updateText(document.querySelector('#clear-heading'), forsaken ? 'FORSAKEN HOARD CLEARED' : 'HOARD TRIALS CLEARED');
            updateText(document.querySelector('#clear-summary'), forsaken ? 'Forsaken Fáfnir fell. His Claw joins future descents.' : 'Fáfnir has fallen. His Scale joins future descents.');
        }
        else if (challenge)
            updateText(document.querySelector('#clear-summary'), `${challenge.name} cleared. Unlocked ${challenge.reward} for future descents.`);
        if (einherjar) {
            const pace = einherjarTicks <= EINHERJAR_PAR ? ' · PAR MET' : '';
            updateText(document.querySelector('#clear-heading'), 'EINHERJAR GAUNTLET CLEARED');
            updateText(document.querySelector('#clear-summary'), `${einherjarTime(einherjarTicks)}${pace}. Einherjar Brooch joins future descents.`);
        }
        if (realmId && floorRoom?.boss)
            updateText(document.querySelector('#clear-summary'), `${BOSS_CATALOG[floorRoom.boss].name} has fallen. ${REALM_NAMES[realmId]} is cleared.`);
        const endingId = campaignEndingFor({ outcome: 'complete', floorNumber: floor?.number, generation, boss: floorRoom?.boss, branch, realm: realmId, challenge: challengeId, difficulty });
        const epilogue = document.querySelector('#ending-epilogue');
        const reward = document.querySelector('#ending-reward');
        if (epilogue)
            epilogue.hidden = !endingId;
        if (reward)
            reward.hidden = !endingId;
        if (endingId) {
            const ending = CAMPAIGN_ENDINGS[endingId];
            completedEndings.add(endingId);
            updateText(document.querySelector('#clear-heading'), ending.name);
            updateText(document.querySelector('#clear-summary'), ending.revelation);
            updateText(epilogue, ending.epilogue);
            updateText(reward, `UNLOCKED · ${RELIC_REGISTRY.require(ending.reward).name.toUpperCase()}`);
        }
        else if (branch === 'first-thread') {
            updateText(document.querySelector('#clear-heading'), 'FIRST THREAD TRAVERSED');
            updateText(document.querySelector('#clear-summary'), 'Beyond the Seed Without Shadow, you find the loose thread Urd left for the living.');
            if (epilogue)
                epilogue.hidden = false;
            updateText(epilogue, 'You leave it where it lies. The last page of the loom has yet to be written.');
        }
        else if (floor && !scenario)
            updateText(document.querySelector('#clear-heading'), 'ROOTVAULT DESCENT CLEARED');
        if (completeOverlay)
            completeOverlay.hidden = false;
        emitState();
        checkpoint();
        onDeath();
    }
    /** Drops are placed on the same connected floor component as the player.
     * Relic pickup is mandatory; silver and healing are optional resources. */
    function placeDrops() {
        if (!world || !encounter || roomRewardPlaced)
            return;
        roomRewardPlaced = true;
        inventory.roomCleared(health);
        const floor = reachableFloor(world, actor);
        const taken = [];
        function near(target) {
            const candidates = floor.filter(p => Math.hypot(p.x - actor.x, p.y - actor.y) > 28 && Math.hypot(p.x - encounter.exit.x, p.y - encounter.exit.y) > 25 && taken.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 29));
            if (!candidates.length)
                throw new Error('No connected collectible position in chamber');
            candidates.sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y));
            const point = candidates[0];
            taken.push(point);
            return point;
        }
        if (mode === 'crypt') {
            const relic = FIRST_SOUL_RELICS[roomIndex];
            if (!relic)
                throw new Error('Missing mandatory Gate A relic reward');
            const pos = near({ x: world.width * .5, y: world.minY + (world.maxY - world.minY) * .45 });
            drops.push({ id: `relic-${roomIndex}`, kind: 'relic', ...pos, relic, amount: 1, collected: false });
        }
        const silver = near({ x: world.width * .62, y: world.minY + (world.maxY - world.minY) * .55 });
        drops.push({ id: `silver-${roomIndex}`, kind: 'silver', ...silver, amount: mode === 'warden' ? 12 : 2 + roomIndex % 3, collected: false });
        if (mode === 'crypt' && roomIndex % 3 === 1) {
            const heart = near({ x: world.width * .39, y: world.minY + (world.maxY - world.minY) * .70 });
            drops.push({ id: `heart-${roomIndex}`, kind: 'heart', ...heart, amount: 2, collected: false });
        }
    }
    function talismanBonus(effect) {
        const bonus = equippedTalismanEffects().find(rule => rule.kind === 'pickup' && rule.resource === effect);
        return bonus?.kind === 'pickup' ? bonus.amount : 0;
    }
    function bindRelic(drop) {
        const relic = drop.relic;
        if (character === 'fractured-brokkr' && canSalvage(relic)) {
            drop.collected = true;
            discoveries.collect(relic.id);
            const gained = salvage.dismantle(relic);
            updateText(pickupInfo, `DISMANTLED · +${gained} RUNE SCRAP`);
            return;
        }
        const impactState = () => ({ profile: inventory.profile(), heartContainers: health.state.containers, heartUnits: health.state.units,
            healedUnits: health.state.healed, protection: health.protection, silver: inventory.state.silver });
        const before = impactState();
        const earlierSynergies = new Set(inventory.synergies());
        drop.collected = true;
        if (!inventory.acquire(relic.id, health))
            return;
        const activated = refreshRelicEffects();
        feedback.add(drop, 'relic');
        updateText(pickupInfo, `RELIC BOUND: ${relic.description}`);
        const change = [describeRelicImpact(relic.id, before, impactState()), ...activated.map(id => `${TRANSFORMATIONS[id].name} · ${TRANSFORMATIONS[id].description}`), ...inventory.synergies().filter(pair => !earlierSynergies.has(pair))
                .map(pair => `${pair.name} · ${pair.description}`)].join(' · ');
        window.dispatchEvent(new CustomEvent('runegrave:relic-acquired', { detail: { name: relic.name, rune: relic.rune,
                effect: relic.description, change } }));
    }
    function refreshRelicEffects() {
        const activated = activateTransformations();
        syncFamiliars();
        bindCombatRunes();
        return activated;
    }
    function hasSecondBody() { return character === 'fractured-nott' || character === 'fractured-mimir' || character === 'fractured-dagr'; }
    function vulnerableActor() {
        return character === 'fractured-dagr' || character === 'fractured-mimir' && hero.movement.activeBody === 'echo' ?
            hero.movement.restingPosition ?? actor : actor;
    }
    function startShadow(physical) {
        const resting = safeSpawn(physical, { x: actor.x + (actor.x < physical.width / 2 ? 42 : -42), y: actor.y });
        hero.movement.reset(resting, character === 'fractured-dagr' ? hero.movement.activeBody : 'body');
        shadowIntegrity = 2;
    }
    function canSwitchShadow() {
        if (!hasSecondBody() || !hero.movement.bodyReady || character === 'fractured-nott' && shadowIntegrity === 0)
            return false;
        return hero.movement.activeBody === 'echo' || encounter?.snapshot.phase === 'locked' ||
            !closestDrop(27, drop => drop.kind === 'chest' || drop.kind === 'gear' || Boolean(drop.offer || drop.station));
    }
    function switchShadow(forced = false) {
        if (!world)
            return false;
        const physical = propWorld ?? combat?.getMovementWorld() ?? world;
        const next = hero.movement.switchBodies(physical, actor, forced);
        if (!next)
            return false;
        actor = next;
        walking = ZERO;
        firing = false;
        bindCombatRunes();
        const echo = hero.movement.activeBody === 'echo';
        const text = character === 'fractured-dagr' ? echo ? 'DUSK AWAKE · DAGR EXPOSED' : 'DAGR AWAKE · DUSK EXPOSED' :
            forced ? 'SHADOW DISPERSED' : echo ? (character === 'fractured-mimir' ? 'PROJECTION SENT · BODY EXPOSED' : 'SHADOW AWAKE') : 'BODY AWAKE';
        updateText(pickupInfo, text);
        emitState();
        checkpoint();
        return true;
    }
    function availableFracturedAction() {
        if (!floorRoom || !isFracturedHero(character) || !floorDoorsOpen() ||
            closestDrop(27, drop => drop.kind === 'chest' || drop.kind === 'gear' || Boolean(drop.offer || drop.station)) ||
            floorDoors.some(door => needsHoardKey(door.direction) && Math.hypot(door.point.x - actor.x, door.point.y - actor.y) < 36))
            return;
        const { relics, reflection } = inventory.state;
        if (character === 'fractured-vargr') {
            const recipe = availableFusion(relics.filter(id => id !== reflection));
            if (recipe)
                return { button: 'FUSE', label: 'FUSION READY', hint: `FUSE FOR ${RELIC_REGISTRY.require(recipe.result).name.toUpperCase()}`, recipe };
        }
        else if (character === 'fractured-brokkr') {
            const recipe = salvage.nextRecipe(relics);
            if (recipe)
                return { button: 'FORGE', label: `RUNE SCRAP ${salvage.amount}`, hint: `${recipe.cost} SCRAP · ${RELIC_REGISTRY.require(recipe.id).name.toUpperCase()}`, assembly: recipe };
        }
        else if (character === 'fractured-hrafn' && !foretelling) {
            const room = nextForetellingRoom(floor, visited, realityRewrite?.room);
            if (room?.relic)
                return { button: 'ALTER', label: 'FORESIGHT', hint: `TRADE FORESIGHT · ${room.relic.name.toUpperCase()}`, room };
        }
        else if (character === 'fractured-runa' && !floorRoom.boss && ashRite.ready) {
            return { button: 'BIND', label: ashRite.readout, hint: 'OFFER ONE MORTAL HEART · REVIVE ONCE', ashRite: true };
        }
        else if (character === 'fractured-ivar' && !floorRoom.boss && covenant.offer) {
            const { cost, seconds } = covenant.offer;
            return { button: 'SWEAR', label: covenant.readout, hint: `OFFER ${cost} HALF-HEARTS · CLEAR A FIGHT IN ${seconds}s WITHOUT A WOUND`, covenant: true };
        }
        else if (character === 'fractured-eira' && health.state.containers > 1) {
            const offer = availableHearthOffering(relics);
            if (offer)
                return { button: 'OFFER', label: 'HEARTH OFFERING', hint: `1 MORTAL CONTAINER · ${RELIC_REGISTRY.require(offer).name.toUpperCase()}`, offer };
        }
    }
    function useFracturedAction() {
        const action = availableFracturedAction();
        if (!action)
            return false;
        if (action.recipe) {
            if (!inventory.fuse(action.recipe.components, action.recipe.result, health))
                return false;
            discoveries.collect(action.recipe.result);
            updateText(pickupInfo, `FUSED · ${RELIC_REGISTRY.require(action.recipe.result).name.toUpperCase()}`);
        }
        else if (action.assembly) {
            const { id, cost } = action.assembly;
            if (!inventory.canAcquire(id) || !salvage.spend(cost)) {
                updateText(pickupInfo, `FORGING REQUIRES ${cost} SCRAP`);
                return false;
            }
            inventory.acquire(id, health);
            discoveries.collect(id);
            updateText(pickupInfo, `FORGED · ${RELIC_REGISTRY.require(id).name.toUpperCase()}`);
        }
        else if (action.room) {
            const forecast = drawForetelling(floor, action.room, relicEligibility());
            if (!forecast)
                return false;
            const changed = applyForetelling(floor, forecast);
            if (!changed)
                return false;
            foretelling = forecast;
            floor = changed;
            updateText(pickupInfo, `FORESIGHT SPENT · NEW REWARD IN CHAMBER ${action.room.depth}`);
        }
        else if (action.ashRite) {
            if (!ashRite.arm(health)) {
                updateText(pickupInfo, 'KEEP AT LEAST HALF A MORTAL HEART');
                return false;
            }
            updateText(pickupInfo, 'ASH RITE BOUND · REVIVAL READY');
        }
        else if (action.covenant) {
            if (!covenant.pledge(health)) {
                updateText(pickupInfo, 'KEEP AT LEAST HALF A MORTAL HEART');
                return false;
            }
            updateText(pickupInfo, 'IRON OATH SWORN · NEXT BATTLE');
        }
        else if (action.offer) {
            if (!inventory.canAcquire(action.offer) || !health.spendContainer())
                return false;
            inventory.acquire(action.offer, health);
            health.heal(1, 'ritual');
            discoveries.collect(action.offer);
            updateText(pickupInfo, `HEARTH OFFERED · ${RELIC_REGISTRY.require(action.offer).name.toUpperCase()}`);
        }
        refreshRelicEffects();
        emitState();
        checkpoint();
        return true;
    }
    function collectDrops() {
        if (health.state.dead)
            return;
        for (const drop of drops) {
            if (drop.kind === 'chest' || drop.kind === 'gear' || drop.station || drop.offer || !nearDrop(actor, drop))
                continue;
            if (floorRoom && drop.kind === 'heart' && !health.canHeal)
                continue;
            if (drop.kind === 'relic' && drop.relic && !inventory.has(drop.relic.id) && !inventory.canAcquire(drop.relic.id))
                continue;
            drop.collected = true;
            if (drop.kind === 'relic' && drop.relic) {
                bindRelic(drop);
                checkpoint();
            }
            else if (drop.kind === 'silver') {
                const gained = inventory.collectSilver(drop.amount + talismanBonus('silver'));
                feedback.add(drop, 'silver', gained);
                if (pickupInfo)
                    pickupInfo.textContent = `+${gained} SILVER`;
            }
            else if (drop.kind === 'heart') {
                const restored = health.heal(drop.amount + talismanBonus('heal'));
                feedback.add(drop, 'heal', restored);
                if (pickupInfo)
                    pickupInfo.textContent = restored ? `HEALED ${restored / 2} HEART · MORE HEALTH` : 'HEART PICKUP · ALREADY FULL';
            }
            else if (isHeartPickup(drop.kind)) {
                if (drop.kind === 'balm') {
                    const { healed, converted } = health.healWithOverflow(drop.amount);
                    drop.collected = healed + converted > 0;
                    if (drop.collected)
                        updateText(pickupInfo, `BALM · ${healed / 2} HEAL · ${converted / 2} SPIRIT`);
                }
                else {
                    drop.collected = health.grantProtection(drop.kind, drop.amount) > 0;
                    if (drop.collected)
                        updateText(pickupInfo, `ACQUIRED · ${HEART_PICKUP_NAMES[drop.kind]}`);
                }
            }
            else if (drop.kind === 'key' || drop.kind === 'bomb') {
                const gained = supplies.collect(drop.kind, drop.amount);
                drop.collected = gained > 0;
                if (gained)
                    updateText(pickupInfo, `+${gained} ${drop.kind.toUpperCase()}${gained === 1 ? '' : 'S'}`);
            }
        }
    }
    function useStation(drop) {
        const station = drop.station;
        if (station.action === 'temper' && inventory.state.relics.includes('brokkr-temper')) {
            updateText(pickupInfo, 'SOULBOLTS ALREADY TEMPERED');
            return false;
        }
        if (station.action === 'wyrd-well')
            return useWyrdWell(drop);
        if (isArtifactStep(station.action))
            return useArtifact(drop, station.action);
        if (isJotunLever(station.action))
            return useCairnLever(drop, station.action);
        if (isHelSurety(station.action))
            return useHelSurety(drop, station.action);
        if (isCelestialOffering(station.action))
            return useCelestialOffering(drop, station.action);
        if (isRealityAction(station.action))
            return useRealityLoom(drop, station.action);
        if (isPatronAction(station.action))
            return usePatron(drop, station.action);
        if (station.action === 'sacrifice')
            return useSacrifice(drop, station.uses);
        if (station.action === 'oath-heart')
            return buyOathHeart(drop, station.uses);
        const wallet = { silver: inventory.state.silver, key: supplies.state.keys, bomb: supplies.state.bombs, donated };
        const roll = rngStream(floor.seed, `economy:${floor.number}:${floorRoom.id}:${station.action}:${station.uses}`);
        const seer = character === 'hrafn';
        const quote = quoteStation(station, wallet, roll, seer);
        if (!quote.ok) {
            updateText(pickupInfo, quote.message);
            return false;
        }
        if (quote.gift && !health.canGrantProtection(quote.gift.kind)) {
            updateText(pickupInfo, 'PROTECTION ALREADY FULL');
            return false;
        }
        let stock, stockToReplace;
        if (station.action === 'restock' || station.action === 'wyrd-reroll') {
            stockToReplace = drops.find(item => item.offer?.source === floorRoom?.relicSource && !item.collected);
            if (station.action === 'wyrd-reroll' && !stockToReplace) {
                updateText(pickupInfo, 'TWIST THE STRAND BEFORE CLAIMING ITS RELIC');
                return false;
            }
            if (station.action === 'restock' && stockToReplace && !seer) {
                updateText(pickupInfo, 'BUY THE CURRENT RELIC BEFORE RESTOCKING');
                return false;
            }
            stock = newOffering(`:${quote.uses}`, world.width * .51, (world.minY + world.maxY) / 2 - 38, stockToReplace?.relic?.id);
            if (!stock) {
                updateText(pickupInfo, 'NO ELIGIBLE RELICS REMAIN');
                return false;
            }
            positionFloorDrops([stock]);
        }
        const paid = !quote.price || (quote.currency === 'silver' ? inventory.spendSilver(quote.price) : supplies.spend(quote.currency, quote.price));
        if (!paid)
            return false;
        if (quote.silver)
            inventory.awardSilver(quote.silver);
        if (quote.keys)
            supplies.collect('key', quote.keys);
        if (quote.healing)
            health.healWithOverflow(quote.healing);
        if (quote.gift)
            health.grantProtection(quote.gift.kind, quote.gift.units);
        donated += quote.donated;
        if (stockToReplace)
            stockToReplace.collected = true;
        if (stock)
            drops.push(stock);
        drop.station = { action: station.action, uses: quote.uses };
        drop.collected = quote.uses === STATION_TERMS[station.action].limit;
        if (station.action === 'temper')
            bindRelic({ ...drop, kind: 'relic', relic: RELIC_REGISTRY.require('brokkr-temper'), station: undefined });
        else
            updateText(pickupInfo, quote.message);
        emitState();
        checkpoint();
        return true;
    }
    function nextRealityRelic() {
        return [...inventory.state.relics].reverse().filter(id => id !== inventory.state.reflection)
            .map(id => RELIC_REGISTRY.require(id)).find(isSimpleRelic);
    }
    function useWyrdWell(drop) {
        if (!floorRoom?.wyrdWell || wyrdWellPaid)
            return false;
        const donated = seeds?.wyrdDonated?.() ?? 0;
        if (donated >= WYRD_LIMIT) {
            updateText(pickupInfo, 'THE WYRD WELL IS FULL');
            return false;
        }
        if (!inventory.spendSilver(WYRD_OFFERING)) {
            updateText(pickupInfo, `OFFERING REQUIRES ${WYRD_OFFERING} SILVER`);
            return false;
        }
        wyrdWellPaid = true;
        drop.station = { action: 'wyrd-well', uses: 1 };
        drop.collected = true;
        const total = donated + WYRD_OFFERING;
        updateText(pickupInfo, WYRD_MILESTONES.some(milestone => milestone === total) ?
            `WYRD WELL · NEW RELIC UNLOCKED AT ${total}` : `WYRD WELL · ${total}/${WYRD_LIMIT} SILVER`);
        emitState();
        checkpoint();
        return true;
    }
    function useRealityLoom(drop, action) {
        const { price } = REALITY_STATIONS[action];
        if (inventory.state.silver < price) {
            updateText(pickupInfo, `BRING ${price} SILVER`);
            return false;
        }
        const fail = (message) => { updateText(pickupInfo, message); return false; };
        const roll = rngStream(floor.seed, `reality:${floor.number}:${floorRoom.id}:${action}`);
        let message;
        if (action === 'rewrite-chamber') {
            if (realityRewrite)
                return fail('THIS FLOOR ALREADY CHANGED');
            const [room] = rewriteableRooms(floor, floorRoom, visited).filter(candidate => candidate.id !== foretelling?.room);
            if (!room)
                return fail('NO UNVISITED BATTLE REMAINS');
            const reward = drawRelicFromPool('reality-reward', relicEligibility(), roll);
            if (!reward)
                return fail('NO UNBOUND REALITY RELIC REMAINS');
            const rewrite = { room: room.id, reward: reward.id };
            const next = applyRealityRewrite(floor, rewrite, reward);
            if (!next)
                return fail('THIS CHAMBER CANNOT BE REWRITTEN');
            realityRewrite = rewrite;
            floor = next;
            message = `CHAMBER ${room.depth} REWRITTEN · ${reward.name}`;
        }
        else {
            const previous = nextRealityRelic();
            if (!previous)
                return fail('NO SIMPLE RELIC TO OFFER');
            if (action === 'reflect-relic') {
                if (!inventory.reflect(previous.id))
                    return fail('A REFLECTION IS ALREADY BOUND');
                message = `REFLECTED · ${previous.name}`;
            }
            else {
                const next = recastRelic(previous, relicEligibility(), roll);
                if (!next || !inventory.recast(previous.id, next.id))
                    return fail('NO SUITABLE REPLACEMENT REMAINS');
                message = `RECAST ${previous.name} · BOUND ${next.name}`;
            }
            bindCombatRunes();
        }
        inventory.spendSilver(price);
        drop.station = { action, uses: 1 };
        drop.collected = true;
        updateText(pickupInfo, message);
        emitState();
        checkpoint();
        return true;
    }
    function buyOathHeart(drop, uses) {
        if ((health.protection.oath ?? 0) + OATH_GIFT > MAX_OATH) {
            updateText(pickupInfo, 'OATH HEARTS FULL');
            return false;
        }
        if (!health.offerMortalHearts(OATH_PRICE)) {
            updateText(pickupInfo, 'KEEP AT LEAST HALF A MORTAL HEART');
            return false;
        }
        health.grantProtection('oath', OATH_GIFT);
        drop.station = { action: 'oath-heart', uses: uses + 1 };
        drop.collected = uses + 1 >= STATION_TERMS['oath-heart'].limit;
        updateText(pickupInfo, 'BLOOD OATH · A BREAKING HEART STRIKES NEARBY FOES');
        emitState();
        checkpoint();
        return true;
    }
    function useCelestialOffering(drop, action) {
        if (action === 'vault-sanctuary' && !inventory.state.relics.includes(CELESTIAL_SOURCES['meridian-sanctuary'].prize)) {
            updateText(pickupInfo, 'BRING THE MERIDIAN SIGIL');
            return false;
        }
        const price = CELESTIAL_STATIONS[action].price;
        if (price && !inventory.spendSilver(price)) {
            updateText(pickupInfo, 'BRING 6 SILVER');
            return false;
        }
        drop.station = { action, uses: 1 };
        drop.collected = true;
        bindRelic({ ...drop, kind: 'relic', relic: RELIC_REGISTRY.require(CELESTIAL_SOURCES[action].key), station: undefined });
        emitState();
        checkpoint();
        return true;
    }
    function useHelSurety(drop, action) {
        if (revivalPact) {
            updateText(pickupInfo, 'ONLY ONE PACT MAY BE SWORN');
            return false;
        }
        const paid = action === 'silver-surety' ? inventory.spendSilver(HEL_SURETY_STATIONS[action].price) : health.spendContainer();
        if (!paid) {
            updateText(pickupInfo, action === 'silver-surety' ? 'BRING 8 SILVER' : 'KEEP AT LEAST ONE MORTAL CONTAINER');
            return false;
        }
        revivalPact = action;
        drop.station = { action, uses: 1 };
        drop.collected = true;
        updateText(pickupInfo, 'PACT SWORN · RETURN ONCE IF YOU FALL');
        emitState();
        checkpoint();
        return true;
    }
    function pendingCairnLevers() {
        return (floorRoom?.cairnLevers ?? []).filter(action => !drops.some(drop => drop.station?.action === action && drop.collected));
    }
    function cairnHint() {
        const next = pendingCairnLevers()[0];
        return next ? `MASON’S MARK · ${CAIRN_STATIONS[next].label}` : 'GATE LIFTED · RETURN';
    }
    function useCairnLever(drop, action) {
        const remaining = pendingCairnLevers();
        if (action !== remaining[0]) {
            updateText(pickupInfo, cairnHint());
            return false;
        }
        drop.station = { action, uses: 1 };
        drop.collected = true;
        if (remaining.length === 1)
            bindRelic({ ...drop, kind: 'relic', relic: RELIC_REGISTRY.require(JOTUN_GATE_REWARD), station: undefined });
        else
            updateText(pickupInfo, cairnHint());
        emitState();
        checkpoint();
        return true;
    }
    function reversalHint() {
        const order = runeOrder(Boolean(floorRoom?.reverseRunes));
        const remaining = order.filter(action => !drops.some(drop => drop.station?.action === action && drop.collected));
        return remaining.length ? `STEP · ${remaining.map(action => action === 'sun-plate' ? 'SUN' : 'MOON').join(' → ')}` : 'RUNES ALIGNED · RETURN';
    }
    function stepReversal(previous) {
        if (floorRoom?.rare !== 'reversal' || health.state.dead)
            return;
        const plate = drops.find(drop => !drop.collected && isReversalPlate(drop.station?.action) &&
            Math.hypot(previous.x - drop.x, previous.y - drop.y) >= 14 && Math.hypot(actor.x - drop.x, actor.y - drop.y) < 14);
        if (!plate)
            return;
        const [first, second] = runeOrder(Boolean(floorRoom.reverseRunes));
        const action = plate.station.action;
        if (action === second && !drops.some(drop => drop.station?.action === first && drop.collected)) {
            updateText(pickupInfo, reversalHint());
            return;
        }
        plate.station = { action, uses: 1 };
        plate.collected = true;
        if (action === second)
            bindRelic({ ...plate, kind: 'relic', relic: RELIC_REGISTRY.require('moon-counterweight'), station: undefined });
        else
            updateText(pickupInfo, reversalHint());
        emitState();
        checkpoint();
    }
    function useArtifact(drop, step) {
        const ward = Object.values(floor.rooms).find(room => room.kind === 'combat' && propKindAt(room.depth) === 'wardstone');
        const broken = ward !== undefined && (roomProps.get(ward.id)?.hp ?? restoredPropHp.get(ward.id)) === 0;
        const reason = artifactRequirement(step, artifactProgress, broken);
        if (reason) {
            updateText(pickupInfo, reason);
            return false;
        }
        artifactProgress = step;
        drop.station = { action: step, uses: 1 };
        drop.collected = true;
        if (step === 'woven-thread')
            bindRelic({ ...drop, kind: 'relic', relic: RELIC_REGISTRY.require('gjoll-weave'), station: undefined });
        else
            updateText(pickupInfo, step === 'root-imprint' ? 'ROOT IMPRINT ACQUIRED' : 'ETCHED SPINDLE ACQUIRED');
        emitState();
        checkpoint();
        return true;
    }
    function useSacrifice(drop, uses) {
        const altar = floorRoom;
        const portal = Object.values(altar.doors).find(id => floor.rooms[id]?.kind === 'oath-arena');
        const quote = quoteSacrifice(uses, health.state.units, oathDebt, Boolean(portal));
        if (!quote.ok) {
            updateText(pickupInfo, quote.reason);
            return false;
        }
        const relic = quote.relic ? drawRelicFromPool('altar-offering', relicEligibility(), rngStream(floor.seed, `altar:${floor.number}:${altar.id}`)) : undefined;
        if (quote.relic && !relic) {
            updateText(pickupInfo, 'NO ELIGIBLE RELICS REMAIN');
            return false;
        }
        if (relic && !inventory.canAcquire(relic.id)) {
            updateText(pickupInfo, 'RELIC SLOTS FULL');
            return false;
        }
        if (!health.offerMortalHearts(quote.cost))
            return false;
        drop.station = { action: 'sacrifice', uses: quote.uses };
        drop.collected = quote.uses === SACRIFICE_LIMIT;
        if (quote.silver)
            inventory.awardSilver(quote.silver);
        oathDebt = quote.debt;
        if (quote.portal && portal) {
            revealedSecrets.add(portal);
            updateText(pickupInfo, 'THE OATH PORTAL IS OPEN');
        }
        else if (relic) {
            bindRelic({ ...drop, kind: 'relic', relic, station: undefined });
        }
        else
            updateText(pickupInfo, `ALTAR OFFERING · ${quote.silver} SILVER`);
        emitState();
        checkpoint();
        return true;
    }
    function usePatron(drop, action) {
        const stream = `patron:${floor.number}:${floorRoom.id}:${action}`;
        const wallet = { silver: inventory.state.silver, donated, mortalContainers: health.state.containers };
        const quote = quotePatron(action, wallet, rngStream(floor.seed, stream), patronOath);
        if (!quote.ok) {
            updateText(pickupInfo, quote.reason);
            return false;
        }
        const relic = quote.win ? drawRelicFromPool(quote.pool, relicEligibility(), rngStream(floor.seed, `${stream}:relic`)) : undefined;
        if (quote.win && !relic) {
            updateText(pickupInfo, 'NO ELIGIBLE RELICS REMAIN');
            return false;
        }
        if (relic && !inventory.canAcquire(relic.id)) {
            updateText(pickupInfo, 'RELIC SLOTS FULL');
            return false;
        }
        if (!(quote.container ? health.spendContainer() : inventory.spendSilver(quote.silver)))
            return false;
        patronOath = { patron: quote.patron, progress: 0, entryHits: health.state.hits };
        drop.station = { action, uses: 1 };
        drop.collected = true;
        if (relic)
            bindRelic({ ...drop, kind: 'relic', relic, station: undefined });
        else
            updateText(pickupInfo, 'VOW SWORN · THE GODS WITHHELD THEIR RELIC');
        emitState();
        checkpoint();
        return true;
    }
    function advancePatron() {
        if (!patronOath || health.state.dead || patronOath.progress >= PATRON_GOAL)
            return;
        patronOath = { ...patronOath, progress: patronOath.progress + 1 };
        if (patronOath.progress < PATRON_GOAL)
            return;
        const divine = patronOath.patron === 'divine';
        const granted = divine ? health.grantProtection('spirit', 4) : health.addContainer();
        if (!granted)
            inventory.awardSilver(8);
        updateText(pickupInfo, granted ? (divine ? 'VOW FULFILLED · SPIRIT PROTECTION' : 'COVENANT FULFILLED · MORTAL CONTAINER RESTORED') :
            'PROMISE FULFILLED · 8 SILVER');
    }
    function useNearbySupply() {
        if (!floorRoom || !world || paused || dead || complete)
            return false;
        if (canSwitchShadow() && switchShadow())
            return true;
        if (character === 'fractured-brynja' && encounter?.snapshot.phase === 'locked') {
            tactics.switchShield();
            emitState();
            checkpoint();
            return true;
        }
        if (character === 'fractured-asta' && encounter?.snapshot.phase === 'locked') {
            if (hoardDelay > 0 || !runeSpells.cast())
                return false;
            bindCombatRunes();
            emitState();
            checkpoint();
            return true;
        }
        if (character === 'fractured-hroth' && encounter?.snapshot.phase === 'locked') {
            if (hoardDelay > 0 || !hammer.wind(lastAim))
                return false;
            emitState();
            checkpoint();
            return true;
        }
        if (character === 'fractured-fen' && encounter?.snapshot.phase === 'locked') {
            if (hoardDelay > 0)
                return false;
            const changed = pack.command(actor, lastAim, propWorld ?? world, encounter);
            if (changed) {
                emitState();
                checkpoint();
            }
            return changed;
        }
        if (!floorDoorsOpen())
            return false;
        const distance = (point) => Math.hypot(point.x - actor.x, point.y - actor.y);
        const nearby = closestDrop(27, drop => drop.kind === 'chest' || drop.kind === 'gear' || Boolean(drop.offer || drop.station));
        const gate = floorDoors.find(door => needsHoardKey(door.direction) && distance(door.point) < 36);
        if (gate && (!nearby || distance(gate.point) < distance(nearby))) {
            if (!supplies.spend('key')) {
                updateText(pickupInfo, 'HOARD REQUIRES A KEY');
                return false;
            }
            hoardUnsealed = true;
            updateText(pickupInfo, 'HOARD UNLOCKED');
            emitState();
            return true;
        }
        if (!nearby) {
            if (availableFracturedAction())
                return useFracturedAction();
            updateText(pickupInfo, character === 'fractured-vargr' && !inventory.hasRelicSpace ? 'RELIC SLOTS FULL · FUSE A MATCHED PAIR' : 'MOVE NEAR A CHEST, LOCK, OR OFFERING');
            return false;
        }
        if (nearby.station)
            return useStation(nearby);
        if (nearby.offer) {
            const price = quotedOfferPrice(nearby.offer);
            const { offerPool } = floorRoom;
            if (!offerPool || !eligibleRelics(offerPool, relicEligibility()).some(relic => relic.id === nearby.relic?.id)) {
                updateText(pickupInfo, 'THIS OFFERING CONFLICTS WITH YOUR RELICS');
                return false;
            }
            if (!inventory.canAcquire(nearby.relic.id)) {
                updateText(pickupInfo, 'RELIC SLOTS FULL');
                return false;
            }
            if (price > 0 && !inventory.spendSilver(price)) {
                updateText(pickupInfo, `OFFERING REQUIRES ${price} SILVER`);
                return false;
            }
            if (price > 0)
                inventory.rewardEvent('purchase', health);
            bindRelic(nearby);
            emitState();
            checkpoint();
            return true;
        }
        if (nearby.equipment) {
            const equipment = nearby.equipment;
            const previous = loadout.equip(equipment);
            discoveries.collect(equipment.id);
            nearby.equipment = previous;
            nearby.collected = !previous;
            if (equipment.slot === 'talisman')
                bindCombatRunes();
            updateText(pickupInfo, `EQUIPPED · ${equipmentName(equipment)}`);
            const action = equipment.slot === 'active' ? 'RELIC activates it.' : equipment.slot === 'consumable' ? 'ITEM uses it once.' : 'Works while worn.';
            equipmentNotice = { text: `Equipped ${equipmentSummary(equipment)} · ${action}`, expires: performance.now() + 5500 };
            emitState();
            checkpoint();
            return true;
        }
        if (!openChest(nearby)) {
            updateText(pickupInfo, `${CHESTS[nearby.chest ?? 'wooden'].label} REQUIRES A KEY`);
            return false;
        }
        emitState();
        checkpoint();
        return true;
    }
    function openChest(chest, unsealed = false) {
        const kind = chest.chest ?? 'wooden';
        const contents = CHESTS[kind], pay = contents.key && !unsealed;
        if (pay && !supplies.state.keys)
            return false;
        const rewards = contents.contents.map((reward, index) => ({
            ...reward, id: `${chest.id}:${index}`, x: chest.x + (index - 1) * 24, y: chest.y, collected: false
        }));
        const item = chestConsumable(kind, floor.seed, `${floor.number}:${chest.id}`, generation);
        if (item)
            rewards.push({ id: `${chest.id}:gear`, kind: 'gear', equipment: { slot: 'consumable', id: item },
                amount: 1, x: chest.x, y: chest.y + 18, collected: false });
        positionFloorDrops(rewards);
        if (pay && !supplies.spend('key'))
            return false;
        chest.collected = true;
        rewardTalisman('chest');
        inventory.rewardEvent('chest-open', health);
        drops.push(...rewards);
        updateText(pickupInfo, `${contents.label} OPENED`);
        return true;
    }
    function equipmentName({ slot, id }) {
        return (slot === 'active' ? RELIC_REGISTRY.requireActive(id).name : slot === 'talisman' ? TALISMANS[id].name : describeConsumable(id).name).toUpperCase();
    }
    function activateRelic() {
        if (!floorRoom || paused || dead || complete || !loadout.activeReady || challenge?.restriction === 'actives')
            return false;
        const definition = RELIC_REGISTRY.requireActive(loadout.state.active.id);
        const effect = definition.effect;
        const unavailable = (hint) => { updateText(pickupInfo, hint); return false; };
        switch (effect.kind) {
            case 'ward':
                if (!health.grantProtection('spirit', effect.units))
                    return unavailable('SPIRIT PROTECTION FULL');
                break;
            case 'shock': {
                const infusions = effect.infusion ? [effect.infusion] : [];
                if (effect.followup)
                    infusions.push(effect.followup);
                if (!encounter?.shockwave(actor, effect.radius, effect.damage, infusions))
                    return unavailable('NO ENEMY IN RANGE');
                magicPulse = { origin: { ...actor }, remaining: .24, radius: effect.radius, color: definition.color };
                break;
            }
            case 'pack':
                if (supplies.state.bombs === SUPPLY_CAPACITY && supplies.state.keys === SUPPLY_CAPACITY)
                    return unavailable('SUPPLIES FULL');
                supplies.collect('bomb', effect.amount);
                supplies.collect('key', effect.amount);
                break;
            case 'ritual':
                if (inventory.state.silver < effect.cost)
                    return unavailable(`GRIND ${effect.cost} SILVER TO HEAL`);
                if (!health.heal(effect.healing, 'ritual'))
                    return unavailable('HEALTH ALREADY FULL');
                inventory.spendSilver(effect.cost);
                break;
        }
        loadout.spendCharge();
        if (definition.id === 'thunder-stone')
            tactics.awakenStorm();
        updateText(pickupInfo, `ACTIVATED · ${definition.name.toUpperCase()}`);
        emitState();
        checkpoint();
        return true;
    }
    function consumeHeld() {
        const held = loadout.state.consumable, item = loadout.consumableEffect;
        if (!floorRoom || paused || dead || complete || !held || !item || challenge?.restriction === 'consumables')
            return false;
        let text = `USED · ${item.name.toUpperCase()}`;
        const reject = (reason) => { updateText(pickupInfo, reason); return false; };
        switch (item.effect) {
            case 'heal':
                if (!health.heal(item.amount))
                    return reject('HEALTH ALREADY FULL');
                break;
            case 'silver':
                inventory.collectSilver(item.amount);
                break;
            case 'spirit': {
                const heart = 'heart' in item ? item.heart : 'spirit';
                if (!health.grantProtection(heart, item.amount))
                    return reject(`${heart.toUpperCase()} PROTECTION FULL`);
                break;
            }
            case 'blast': {
                const radius = 76;
                const infusion = 'infusion' in item ? [item.infusion] : [];
                if (!encounter?.shockwave(actor, radius, item.amount, infusion))
                    return reject('NO ENEMY IN RANGE');
                magicPulse = { origin: { ...actor }, remaining: .24, radius, color: item.color };
                break;
            }
            case 'brew': {
                if (!isBrew(held.id) || !floor)
                    return false;
                if (health.state.grace > 0)
                    return reject('WAIT FOR YOUR WOUNDS TO SETTLE');
                const brew = brewIdentity(floor.seed, held.id);
                knownBrews.add(held.id);
                if (brew.effect === 'heart')
                    health.healWithOverflow(4);
                if (brew.effect === 'supplies') {
                    supplies.collect('key', 1);
                    supplies.collect('bomb', 1);
                }
                if (brew.effect === 'poison') {
                    const lost = health.hurt(1, 'nettle-venom');
                    if (lost === 'hurt' || lost === 'dead') {
                        tactics.wounded();
                        if (isBattleRoom(floorRoom) && !roomRewardPlaced)
                            chamberWounded = true;
                    }
                }
                if (brew.effect === 'golden')
                    health.grantProtection('golden', 2);
                if (brew.effect === 'pay') {
                    inventory.awardSilver(4);
                    supplies.collect('key', 1);
                }
                if (brew.effect === 'rime') {
                    encounter?.shockwave(actor, 85, 2, [{ element: 'ice', stacks: 2 }]);
                    magicPulse = { origin: { ...actor }, remaining: .24, radius: 85, color: '#bce8ee' };
                }
                text = `${brew.name.toUpperCase()} · ${brew.description.toUpperCase()}`;
                break;
            }
            case 'reveal': {
                const passages = floorDoors.flatMap(({ direction }) => {
                    const passage = concealedPassage(direction);
                    return passage ? [passage] : [];
                });
                if (!passages.length)
                    return reject('NO HIDDEN PASSAGE IN THIS CHAMBER');
                for (const passage of passages)
                    revealedSecrets.add(passage);
                text = 'SAGA READ · HIDDEN PASSAGE REVEALED';
                break;
            }
            case 'unseal': {
                const chest = closestDrop(27, drop => drop.kind === 'chest' && !!drop.chest && CHESTS[drop.chest].key);
                if (!chest || !openChest(chest, true))
                    return reject('MOVE NEAR A LOCKED CHEST');
                text = `SAGA READ · ${CHESTS[chest.chest].label} OPENED`;
                break;
            }
            case 'renew': {
                const healed = health.heal(item.amount), refilled = loadout.refill();
                if (!healed && !refilled)
                    return reject('HEALTH AND ACTIVE CHARGE ALREADY FULL');
                break;
            }
            case 'breach':
                if (!chamberProp || !bombChamberProp(world, chamberProp, actor))
                    return reject('NO BREAKABLE SCENERY WITHIN REACH');
                rewardProp(chamberProp);
                break;
            case 'charge-tithe':
                if (!loadout.spendCharge())
                    return reject('REQUIRES A READY ACTIVE RELIC');
                inventory.awardSilver(item.amount);
                health.grantProtection('golden', 1);
                break;
            case 'clear-air':
                if (frost === 0 && rooted === 0 && heat === 0)
                    return reject('NO FROST, ROOTS OR HEAT TO CLEAR');
                frost = 0;
                rooted = 0;
                heat = 0;
                break;
        }
        loadout.clearConsumable();
        updateText(pickupInfo, text);
        if (!checkDeath()) {
            if (encounter?.snapshot.phase === 'gate' && !roomRewardPlaced)
                placeFloorDrops();
            else
                checkpoint();
            emitState();
        }
        return true;
    }
    function rewardProp(prop) {
        rewardTalisman('prop');
        inventory.rewardEvent('prop-break', health);
        const reward = { ...prop.point, id: `${prop.id}:drop`, kind: prop.kind === 'crate' ? 'silver' : 'bomb', amount: prop.kind === 'crate' ? 2 : 1, collected: false };
        positionFloorDrops([reward]);
        drops.push(reward);
        if (sparks.length >= 24)
            sparks.shift();
        sparks.push({ ...prop.point, life: .65, maxLife: .65, kind: 'break' });
        feedback.add(prop.point, 'shatter');
        if (patronOath?.patron === 'jotunn')
            advancePatron();
    }
    function canPlaceBombHere() {
        return encounter?.snapshot.phase === 'locked' || Boolean(chamberProp && chamberProp.hp > 0) || floorDoors.some(door => concealedPassage(door.direction));
    }
    function plantBomb() {
        if (challenge?.restriction === 'bombs')
            return false;
        if (!floorRoom || paused || dead || complete || bomb || !canPlaceBombHere() || !supplies.spend('bomb'))
            return false;
        bomb = { position: { ...actor }, remaining: RUNE_BOMB_FUSE };
        updateText(pickupInfo, 'BOMB LIT · MOVE CLEAR');
        emitState();
        return true;
    }
    function stepBomb(dt) {
        if (!bomb || !world)
            return;
        const lit = bomb.remaining > 0;
        bomb.remaining -= dt;
        if (lit && bomb.remaining <= 0) {
            encounter?.blast(bomb.position);
            if (withinRuneBlast(propWorld ?? world, bomb.position, vulnerableActor()))
                health.hurt(1, 'rune-bomb');
            if (chamberProp && bombChamberProp(world, chamberProp, bomb.position))
                rewardProp(chamberProp);
            for (const door of floorDoors) {
                const passage = concealedPassage(door.direction);
                if (passage && withinRuneBlast(world, bomb.position, door.point)) {
                    revealedSecrets.add(passage);
                    updateText(pickupInfo, 'HIDDEN PASSAGE REVEALED');
                }
            }
        }
        if (bomb.remaining <= -BLAST_VISIBLE_SECONDS)
            bomb = undefined;
    }
    function update(dt) {
        const forest = forestSite();
        if (paused || dead || complete || !world || !metrics)
            return;
        const input = readInput();
        if (input.paused)
            return;
        if (einherjar && floor && floorRoom && (floorRoom.kind !== 'start' || einherjarTicks > 0) && !clearedRooms.has(floor.boss))
            einherjarTicks++;
        if (floor && discoveries.seconds < 999_999)
            discoveries.seconds += dt;
        hoardDelay = Math.max(0, hoardDelay - dt);
        if (character === 'fractured-ivar' && hoardDelay === 0 && encounter?.snapshot.phase === 'locked')
            covenant.step(dt);
        walking = tactics.surging ? lastAim : input.move;
        firing = input.firing && !tactics.shieldRaised && !hammer.braced && hoardDelay === 0;
        const serpentDoorReady = inSerpent() && floorDoorsOpen();
        const physicalWorld = propWorld ?? combat?.getMovementWorld() ?? world;
        const flying = airborne();
        const previous = actor;
        frost = Math.max(0, frost - dt);
        rooted = Math.max(0, rooted - dt);
        if (character === 'fractured-asta' && runeSpells.step(dt))
            bindCombatRunes();
        const formSpeed = (forms.includes('moonstep') ? 1.10 : 1) * (forms.includes('stormstride') ? 1.14 : 1) * (mask?.stride ?? 1) * (duskAwake() ? 1.13 : 1);
        const speed = archetype.speed * formSpeed * tactics.movementFactor * frostSpeed(frost) * rootSlow(rooted) * (hammer.braced ? .68 : 1);
        const previousKills = encounter?.snapshot.kills ?? 0;
        const tide = inSerpent() && encounter?.snapshot.phase === 'locked' ? serpentFlow(chamberSeconds, inHeartCoil()).current : ZERO;
        actor = hero.movement.step(physicalWorld, actor, { x: walking.x * speed, y: walking.y * speed }, dt, flying, tide);
        const moving = Math.hypot(actor.x - previous.x, actor.y - previous.y) > .2 * speed * dt;
        tactics.step(dt, moving);
        if (Math.hypot(input.aim.x, input.aim.y) > .04)
            lastAim = input.aim;
        combat?.update(dt, actor, lastAim, firing, tactics.boost(moving));
        if (spectralSeconds > 0) {
            spectralSeconds = Math.max(0, spectralSeconds - dt);
            if (spectralSeconds === 0)
                combat?.setInfusions(shotInfusions());
        }
        const previousHealthUnits = health.totalUnits;
        health.step(dt);
        stepBomb(dt);
        const threatened = vulnerableActor();
        trial?.step(dt, threatened, health, flying);
        if (chamberEmbers.length && hoardDelay === 0) {
            chamberSeconds += dt;
            const rules = floorRules();
            const gauntlet = floorRoom?.kind === 'gauntlet';
            const undertow = inNastrond() && !gauntlet;
            const hazardTime = chamberSeconds * ((inNiflheim() ? rules.frostRate : rules.emberRate) ?? 1);
            const hollowChoir = floor?.condition === 'hollow-choir';
            let lavaContact;
            for (const pad of chamberEmbers) {
                const { active, warning } = gauntlet ? gauntletPadFlags(hazardTime, pad.phase) : inNiflheim() ? frostPadFlags(hazardTime, pad.phase) : inSvartalfheim() ? forgeHazardFlags(hazardTime, pad) :
                    forest ? forestHazardFlags(hazardTime, pad.phase, forest) : undertow ? undertowFlags(hazardTime, pad.phase) : hollowChoir ? hollowChoirFlags(hazardTime, pad.phase) : inHel() ? deadLightFlags(hazardTime, pad.phase) :
                        inAsgard() ? skySealFlags(hazardTime, pad.phase) : inMuspelheim() ? lavaVentFlags(hazardTime, pad.phase) : inSerpent() ? serpentPoolFlags(hazardTime, pad.phase) : inJotunheim() ? rockfallFlags(hazardTime, pad.phase) : emberPadFlags(hazardTime, pad.phase);
                pad.active = active && !roomRewardPlaced;
                pad.warning = warning && !roomRewardPlaced;
                if (inMuspelheim() && !gauntlet) {
                    if (!flying && touchesActiveEmber(pad, threatened))
                        lavaContact = pad;
                    continue;
                }
                const contact = inSvartalfheim() ? forgeContact(pad, threatened) : touchesActiveEmber(pad, threatened) ? (gauntlet || inJotunheim() ? 2 : 1) : 0;
                if (contact && (!flying || inSvartalfheim() && isPress(pad) || inHel() || inAsgard() || inJotunheim())) {
                    if (inNiflheim() && !gauntlet) {
                        if (frost === 0)
                            chamberContacts++;
                        frost = FROST_DURATION * (forms.includes('frostblood') ? .5 : 1);
                    }
                    else if (forest === 'vanaheim') {
                        if (rooted === 0)
                            chamberContacts++;
                        rooted = ROOT_SNARE_SECONDS * (forms.includes('rootkeeper') ? .5 : 1);
                    }
                    else {
                        const damage = health.hurt(contact, pad.id, undertow || hollowChoir ? 'curse-spirit' : 'normal');
                        if (damage === 'hurt' || damage === 'dead' || damage === 'converted')
                            chamberContacts++;
                        if (damage === 'converted') {
                            magicPulse = { origin: { ...actor }, remaining: .24, radius: 18, color: '#f5d8ff' };
                            updateText(pickupInfo, `${hollowChoir ? 'HOLLOW CHOIR' : 'SPECTRAL TIDE'} · SPIRIT BECAME CURSED`);
                        }
                    }
                }
            }
            if (inMuspelheim()) {
                const heating = stepMuspelHeat(heat, dt, Boolean(lavaContact));
                heat = heating.heat;
                if (heating.scalded && health.state.grace === 0) {
                    const damage = health.hurt(MUSPEL_SCALD, lavaContact?.id ?? 'lava-vent:heat');
                    if (damage === 'hurt' || damage === 'dead') {
                        heat = HEAT_AFTER_SCALD;
                        chamberContacts++;
                    }
                }
            }
        }
        if (forms.includes('muspel'))
            wake.step(dt, previous, moving && encounter?.snapshot.phase === 'locked', burnWake);
        const defend = character === 'fractured-nott' && hero.movement.activeBody === 'echo' ? (_source, shotDamage) => {
            if (shotDamage !== undefined && shadowIntegrity > 0 && --shadowIntegrity === 0)
                switchShadow(true);
            return true;
        } : character === 'fractured-brynja' ? (source, shotDamage) => {
            const defense = tactics.shieldContact(actor, lastAim, source, shotDamage !== undefined);
            if (!defense)
                return false;
            if (defense === 'reflect' && shotDamage !== undefined)
                combat?.reflectShot(actor, { x: source.x - actor.x, y: source.y - actor.y }, shotDamage + 2);
            feedback.add(actor, 'shatter');
            return true;
        } : character === 'brynja' ? (source) => {
            const blocked = health.state.grace === 0 && tactics.guard(actor, lastAim, source, input.firing);
            if (blocked)
                feedback.add(actor, 'shatter');
            return blocked;
        } : undefined;
        if (hammerFlash) {
            hammerFlash.seconds -= dt;
            if (hammerFlash.seconds <= 0)
                hammerFlash = undefined;
        }
        if (character === 'fractured-hroth') {
            const swing = hammer.step(dt);
            if (swing && encounter?.snapshot.phase === 'locked') {
                const hits = sweepHammer(actor, swing, physicalWorld, encounter, inventory.profile(), shotInfusions());
                hammerFlash = { origin: { ...actor }, direction: swing, seconds: .16 };
                updateText(pickupInfo, hits ? 'GIANT HAMMER STRUCK' : 'HAMMER MISSED');
            }
        }
        if (character === 'fractured-fen')
            pack.step(dt, actor, physicalWorld, encounter);
        squad.step(dt, actor, physicalWorld, encounter);
        if (hoardDelay === 0)
            encounter?.step(dt, threatened, health, defend);
        if (magicPulse) {
            magicPulse.remaining -= dt;
            if (magicPulse.remaining <= 0)
                magicPulse = undefined;
        }
        if ((encounter?.snapshot.kills ?? 0) > previousKills)
            tactics.felledHostile();
        const breaks = health.takeSpecialBreaks();
        if (breaks.golden) {
            const before = inventory.state.silver;
            inventory.awardSilver(breaks.golden * 4);
            const coins = inventory.state.silver - before;
            if (coins)
                feedback.add(actor, 'silver', coins);
        }
        if (breaks.oath && !health.state.dead) {
            encounter?.shockwave(actor, 72, 3 * breaks.oath);
            magicPulse = { origin: { ...actor }, remaining: .24, radius: 72, color: '#f4b9a4' };
            updateText(pickupInfo, 'OATH HEART BROKEN · RETALIATION');
        }
        if (breaks.rot && !health.state.dead) {
            encounter?.rotBurst(actor, breaks.rot);
            magicPulse = { origin: { ...actor }, remaining: .24, radius: 85, color: '#c4dd83' };
            updateText(pickupInfo, 'ROT HEART BROKEN · POISON BURST');
        }
        const charges = health.takeCurseRetaliation();
        if (charges && !health.state.dead) {
            const helbound = forms.includes('helbound'), radius = CURSE_PULSE_RADIUS * (helbound ? 1.6 : 1);
            if (helbound)
                encounter?.shockwave(actor, radius, 2.7 * charges);
            else
                encounter?.cursePulse(actor, charges);
            magicPulse = { origin: { ...actor }, remaining: .24, radius, color: helbound ? '#edbcf3' : '#c793db' };
        }
        if (encounter) {
            motionTrails.observeEnemies(encounter.enemies);
            playEnemyCues(encounter.enemies);
            if (floor)
                discoveries.observe(encounter.enemies);
        }
        motionTrails.step(dt, actor, walking);
        if (health.totalUnits < previousHealthUnits) {
            if (floorRoom && isBattleRoom(floorRoom) && !roomRewardPlaced)
                chamberWounded = true;
            const hurtSource = health.state.source;
            const sourceEnemy = hurtSource?.startsWith('enemy:') ? encounter?.snapshot.enemies
                .filter(e => e.alive && (e.variant ?? e.kind) === hurtSource.slice(6))
                .sort((a, b) => Math.hypot(a.x - threatened.x, a.y - threatened.y) - Math.hypot(b.x - threatened.x, b.y - threatened.y))[0] : undefined;
            const sourcePad = trial?.pads.find(p => p.id === hurtSource) ?? chamberEmbers.find(p => p.id === hurtSource) ?? (hurtSource === 'rune-bomb' ? bomb?.position : undefined);
            const lost = previousHealthUnits - health.totalUnits;
            tactics.wounded();
            if (forms.includes('thorncrown') && !health.state.dead) {
                encounter?.rotBurst(threatened, 1);
                magicPulse = { origin: { ...threatened }, remaining: .24, radius: 85, color: '#a7c56b' };
            }
            feedback.add(threatened, 'hurt', lost);
            woundInk.record(threatened, hurtSource, sourceEnemy || sourcePad, lost);
        }
        feedback.step(dt);
        woundInk.step(dt);
        if (encounter?.snapshot.phase === 'gate' && !roomRewardPlaced) {
            if (floorRoom)
                placeFloorDrops();
            else
                placeDrops();
        }
        collectDrops();
        stepReversal(previous);
        // Waystones follow the current position instead of pointing toward the
        // location where the hero happened to stand when the door first opened.
        // Recompute at a bounded rate, not on every 120-Hz physics step.
        if (world) {
            const ready = floorRoom ? floorDoorsOpen() : mode === 'practice' || encounter?.snapshot.phase === 'gate' && !drops.some(d => d.kind === 'relic' && !d.collected);
            const target = floorRoom ? floorDoors.find(door => door.direction === gateDirection)?.point : mode === 'practice' ? practiceExit : encounter?.exit;
            if (ready && target) {
                routeRefresh -= dt;
                if (routeRefresh <= 0) {
                    exitTrail = carvedWaystones(walkableRoute(propWorld ?? world, actor, target));
                    routeRefresh = .7;
                }
            }
            else if (exitTrail.length) {
                exitTrail = [];
                routeRefresh = 0;
            }
        }
        if (checkDeath())
            return;
        for (let i = sparks.length - 1; i >= 0; i--) {
            sparks[i].life -= dt;
            if (sparks[i].life <= 0)
                sparks.splice(i, 1);
        }
        if (floorRoom) {
            const door = (hero.movement.activeBody === 'body' || character === 'fractured-dagr') && floorDoorsOpen() && floorDoors.find(({ point, direction }) => {
                if (!floorDoorAvailable(direction) || needsHoardKey(direction) || concealedPassage(direction) ||
                    Math.hypot(actor.x - point.x, actor.y - point.y) >= FLOOR_DOOR_RADIUS)
                    return false;
                const alternate = availableExits.some(door => door.direction === direction && door.edge?.branch);
                // The current can carry a hero onto a threshold before the chamber opens.
                if (inSerpent() && !serpentDoorReady)
                    return false;
                return !(alternate || inSerpent()) || Math.hypot(previous.x - point.x, previous.y - point.y) >= FLOOR_DOOR_RADIUS;
            });
            if (door) {
                const target = floorRoom.doors[door.direction];
                if (target)
                    enterFloorRoom(floor.rooms[target], OPPOSITE_DOOR[door.direction]);
                else
                    finishFloor(door.direction);
                return;
            }
        }
        else if (mode === 'practice' && practiceExit && Math.hypot(actor.x - practiceExit.x, actor.y - practiceExit.y) < 18) {
            enterRoom('crypt');
            return;
        }
        else if (encounter?.canLeave(actor) && !drops.some(d => d.kind === 'relic' && !d.collected)) {
            if (mode === 'crypt') {
                enterRoom('crypt');
                return;
            }
            if (mode === 'warden') {
                finishTrial();
                return;
            }
        }
    }
    function checkDeath() {
        if (!health.state.dead)
            return false;
        if (character === 'fractured-runa' && ashRite.revive(health)) {
            spectralSeconds = ASH_RITE_SECONDS;
            combat?.setInfusions(shotInfusions());
            magicPulse = { origin: { ...actor }, remaining: .24, radius: 34, color: '#ebd1f2' };
            feedback.add(actor, 'heal', health.state.units);
            updateText(pickupInfo, 'ASH RITE SPENT · SPECTRAL SOULBOLTS');
            emitState();
            checkpoint();
            return false;
        }
        if (isHelSurety(revivalPact)) {
            const term = HEL_REVIVAL_TERMS[revivalPact];
            revivalPact = 'spent';
            health.revive(term.halfHearts);
            spectralSeconds = term.seconds;
            combat?.setInfusions(shotInfusions());
            magicPulse = { origin: { ...actor }, remaining: .24, radius: 34, color: '#d0e5ff' };
            feedback.add(actor, 'heal', health.state.units);
            updateText(pickupInfo, 'PACT SPENT · SPECTRAL SOULBOLTS');
            emitState();
            checkpoint();
            return false;
        }
        if (!featherSpent && inventory.state.relics.includes(LAST_FEATHER)) {
            featherSpent = true;
            health.revive(2);
            spectralSeconds = FEATHER_SECONDS;
            combat?.setInfusions(shotInfusions());
            feedback.add(actor, 'heal', health.state.units);
            updateText(pickupInfo, 'LAST FEATHER SPENT · SPECTRAL SOULBOLTS');
            emitState();
            checkpoint();
            return false;
        }
        if (tactics.revive(health)) {
            spectralSeconds = hero.revivalSeconds;
            combat?.setInfusions(shotInfusions());
            feedback.add(actor, 'heal', health.state.units);
            updateText(pickupInfo, 'REVENANT REVIVAL · SPECTRAL SOULBOLTS');
            emitState();
            checkpoint();
            return false;
        }
        spectralSeconds = 0;
        dead = true;
        walking = ZERO;
        firing = false;
        if (deathOverlay)
            deathOverlay.hidden = false;
        if (deathCount)
            deathCount.textContent = `${health.state.hits} WOUNDS · ${encounter?.snapshot.kills || 0} HOSTILES FELLED`;
        // No further simulation when the thread breaks. The replacement menu is only
        // displayed after the simulation has genuinely stopped.
        onDeath();
        emitState();
        checkpoint();
        return true;
    }
    const frameIsActive = () => hasViewport && !stopped && !document.hidden && !paused && !dead && !complete;
    function resetFrameClock() { clock.reset(); lastFrameMs = -Infinity; }
    function cancelFrame() {
        if (raf)
            cancelAnimationFrame(raf);
        raf = 0;
    }
    function syncFrameSchedule() {
        if (!frameIsActive())
            cancelFrame();
        else if (!raf)
            raf = requestAnimationFrame(tick);
    }
    function tick(ms) {
        raf = 0;
        if (!frameIsActive()) {
            resetFrameClock();
            return;
        }
        const delta = lastFrameMs === -Infinity ? 0 : Math.min(.1, Math.max(0, (ms - lastFrameMs) / 1000));
        lastFrameMs = ms;
        const steps = clock.advance(delta, update);
        if (steps > 0 && !dead && !complete)
            emitState();
        if (ms - lastTime >= 1000 / 45) {
            lastTime = ms;
            render();
        }
        syncFrameSchedule();
    }
    function saveRun() {
        if (!floor || !floorRoom || !world || pendingRestore)
            return;
        if (encounter)
            discoveries.observe(encounter.enemies);
        const bodies = hero.movement.save();
        const propHp = new Map(restoredPropHp);
        for (const [id, prop] of roomProps)
            propHp.set(id, prop.hp);
        return structuredClone({ attempt, seed: floor.seed, character, floorNumber: floor.number, room: floorRoom.id, boss: floorRoom.boss,
            outcome: complete ? 'complete' : dead ? 'dead' : 'running', actor, world: { x: world.width, y: world.height },
            health: health.exportSave(), inventory: inventory.state, supplies: supplies.state, loadout: loadout.state,
            revealed: [...revealedSecrets], hoardUnlocked: hoardUnsealed, cleared: [...clearedRooms], currentDrops: drops, propHp: [...propHp],
            encounter: encounter?.exportSave(), bomb, trial: trial?.exportState(), chamberSeconds, chamberContacts, ...(chamberWounded ? { chamberWounded: true } : {}),
            tactics: tactics.exportSave(), aim: lastAim, runeSpells: character === 'fractured-asta' ? runeSpells.save() : undefined,
            wolfPack: character === 'fractured-fen' ? pack.save() : undefined, ironCovenant: character === 'fractured-ivar' ? covenant.save() : undefined, ashRite: ashRite.save(),
            giantHammer: character === 'fractured-hroth' ? hammer.save() : undefined, veteran, donated, patronOath, oathDebt: oathDebt || undefined, artifactProgress, visited: [...visited], challenge: challengeId,
            einherjarTicks: einherjar ? einherjarTicks : undefined, hoardDelay: hoardDelay || undefined, wyrdWellPaid: wyrdWellPaid || undefined,
            revivalPact, realityRewrite, foretelling, spectralStep: hero.movement.pulseState,
            bodies, shadowIntegrity: character === 'fractured-nott' && bodies ? shadowIntegrity : undefined,
            salvageScrap: salvage.amount || undefined, featherSpent: featherSpent || undefined, spectralSeconds: spectralSeconds || undefined,
            heat: inMuspelheim() ? heat : undefined,
            challengeUnlocks: [...challengeUnlocks], generation, difficulty, realm: realmId, branch, frost, rooted, knownBrews: [...knownBrews], discoveries: discoveries.state(), familiars: squad.save() });
    }
    function applyRun(snapshot) {
        generation = snapshot.generation ?? 1;
        branch = snapshot.branch;
        artifactProgress = snapshot.artifactProgress;
        revivalPact = snapshot.revivalPact;
        featherSpent = snapshot.featherSpent ?? false;
        realityRewrite = snapshot.realityRewrite;
        foretelling = snapshot.foretelling;
        spectralSeconds = snapshot.spectralSeconds ?? 0;
        einherjarTicks = snapshot.einherjarTicks ?? 0;
        floor = createFloorGraph(snapshot.seed, snapshot.floorNumber ?? 1, scenario, generation, branch, difficulty);
        if (realityRewrite)
            floor = applyRealityRewrite(floor, realityRewrite, RELIC_REGISTRY.require(realityRewrite.reward));
        if (foretelling)
            floor = applyForetelling(floor, foretelling);
        const room = floor.rooms[snapshot.room];
        attempt = snapshot.attempt;
        dead = false;
        complete = false;
        if (deathOverlay)
            deathOverlay.hidden = true;
        if (completeOverlay)
            completeOverlay.hidden = true;
        character = snapshot.character ?? 'wayfarer';
        hero = createHeroSystems(character, true, challenge?.hearts);
        hero.restore(snapshot);
        hero.movement.restorePulse(snapshot.spectralStep);
        salvage.restore(snapshot.salvageScrap);
        ({ definition: archetype, health, tactics, inventory } = hero);
        inventory.setGeneration(generation);
        runeSpells.restore(snapshot.runeSpells);
        pack.restore(snapshot.wolfPack);
        covenant.restore(snapshot.ironCovenant);
        ashRite.restore(snapshot.ashRite);
        hammer.restore(snapshot.giantHammer);
        veteran = snapshot.veteran ?? false;
        challengeUnlocks = snapshot.challengeUnlocks ?? [];
        donated = snapshot.donated ?? 0;
        // The save already contains any protection granted on activation.
        forms = inventory.transformations();
        supplies.restore(snapshot.supplies);
        loadout.restore(snapshot.loadout);
        knownBrews.clear();
        discoveries.restore(snapshot.discoveries);
        for (const brew of snapshot.knownBrews ?? [])
            knownBrews.add(brew);
        clearedRooms = new Map(structuredClone(snapshot.cleared));
        visited.clear();
        visited.add(floor.start);
        for (const id of snapshot.visited ?? clearedRooms.keys())
            visited.add(id);
        revealedSecrets.clear();
        for (const id of snapshot.revealed)
            revealedSecrets.add(id);
        hoardUnsealed = snapshot.hoardUnlocked;
        restoredPropHp.clear();
        roomProps.clear();
        for (const [id, hp] of snapshot.propHp)
            restoredPropHp.set(id, hp);
        const entry = EXIT_DIRECTIONS.find(direction => room.doors[direction] !== undefined);
        enterFloorRoom(room, entry);
        hoardDelay = snapshot.hoardDelay ?? 0;
        wyrdWellPaid = snapshot.wyrdWellPaid ?? false;
        patronOath = snapshot.patronOath;
        oathDebt = snapshot.oathDebt ?? false;
        squad.restore(snapshot.familiars);
        if (snapshot.aim)
            lastAim = snapshot.aim;
        const currentWorld = world;
        const physical = propWorld ?? currentWorld;
        const scaleX = currentWorld.width / snapshot.world.x, scaleY = currentWorld.height / snapshot.world.y;
        const scaled = (point) => ({ x: point.x * scaleX, y: point.y * scaleY });
        actor = safeSpawn(airborne() ? airborneWorld(physical) : physical, scaled(snapshot.actor));
        if (snapshot.bodies) {
            const resting = safeSpawn(physical, scaled(snapshot.bodies.resting));
            hero.movement.restore(physical, { ...snapshot.bodies, resting });
            shadowIntegrity = snapshot.shadowIntegrity ?? 2;
            bindCombatRunes();
        }
        if (snapshot.encounter) {
            if (!encounter) {
                const boss = !!room.boss;
                encounter = new HostileEncounter(physical, boss ? 'warden' : 'crypt', actor, room.encounter ? encounterPlan(room.encounter, room.rank) : undefined, gateDirection, room.boss);
                attachCombat(currentWorld);
            }
            encounter.restore(snapshot.encounter, snapshot.world);
        }
        if (room.kind === 'start') {
            actor = safeSpawn(combat?.getMovementWorld() ?? currentWorld, actor);
            trial = createTrial(currentWorld);
            if (snapshot.trial)
                trial?.restoreState(snapshot.trial);
        }
        if (!roomRewardPlaced) {
            drops = structuredClone(snapshot.currentDrops);
            if (drops.some(drop => !drop.collected))
                positionFloorDrops();
        }
        bomb = snapshot.bomb ? { ...snapshot.bomb, position: safeSpawn(physical, scaled(snapshot.bomb.position)) } : undefined;
        chamberSeconds = snapshot.chamberSeconds;
        chamberContacts = snapshot.chamberContacts;
        chamberWounded = snapshot.chamberWounded === true;
        frost = snapshot.frost ?? 0;
        rooted = snapshot.rooted ?? 0;
        heat = snapshot.heat ?? 0;
        if (snapshot.outcome === 'complete') {
            finishTrial();
            render();
            return;
        }
        if (snapshot.outcome === 'dead') {
            dead = true;
            if (deathOverlay)
                deathOverlay.hidden = false;
            updateText(deathCount, `${health.state.hits} WOUNDS · ${encounter?.snapshot.kills ?? 0} HOSTILES FELLED`);
            onDeath();
        }
        emitState();
        render();
    }
    function restoreRun(snapshot) {
        if (snapshot.difficulty !== difficulty)
            return false;
        if (!floor || snapshot.challenge !== challengeId || snapshot.realm !== realmId)
            return false;
        if (!metrics || !world) {
            pendingRestore = snapshot;
            return true;
        }
        const before = saveRun();
        restoringRun = true;
        try {
            applyRun(snapshot);
        }
        catch (error) {
            if (before)
                applyRun(before);
            console.warn('Runegrave could not restore this snapshot', error);
            return false;
        }
        finally {
            restoringRun = false;
            syncFrameSchedule();
        }
        window.dispatchEvent(new Event('runegrave:run-restored'));
        return true;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    resize();
    const onOrientation = () => { resetFrameClock(); resize(); };
    const onVisibility = () => {
        resetFrameClock();
        if (document.hidden) {
            walking = ZERO;
            firing = false;
        }
        else
            resize();
        syncFrameSchedule();
    };
    const onProgress = () => {
        if (dead || complete || !floor?.chapter || floorRoom?.kind !== 'boss')
            return;
        const before = availableExits;
        updateAvailableExits();
        if (availableExits.length === before.length && availableExits.every((door, index) => door === before[index]))
            return;
        exitTrail = [];
        routeRefresh = 0;
        emitState();
        if (!document.hidden)
            render();
    };
    window.addEventListener('orientationchange', onOrientation, { passive: true });
    window.addEventListener('runegrave:progress-refreshed', onProgress);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', render);
    return {
        resize, getMetrics: () => metrics,
        getRoute: () => [...route],
        getCampaignPosition: () => floor?.chapter ? { generation, branch, number: floor.number } : undefined,
        getInventory: () => inventory.state,
        getDonated: () => donated,
        getSupplies: () => supplies.state,
        getLoadout: () => loadout.state,
        getRoomProp: () => chamberProp,
        saveRun, restoreRun,
        plantBomb, useNearbySupply, activateRelic, consumeHeld,
        getDrops: () => drops.map(d => ({ ...d })),
        getActor: () => ({ ...actor, boltCount: combat?.state.activeBolts || 0, physicsTick: clock.ticks, shattered: combat?.state.shattered || 0,
            transformations: forms, wakeSpots: wake.live.length, frost, rooted,
            projectileBehaviors: [...new Set(combat?.bolts.flatMap(bolt => bolt.active && bolt.flight ?
                    Object.entries(bolt.flight.rules).filter(([, amount]) => amount > 0).map(([rule]) => rule) : []) ?? [])] }),
        getEncounter: () => encounter,
        getHealth: () => health.state,
        getProtection: () => health.protection,
        isComplete: () => complete,
        getPathToExit: () => world && walkableRoute(world, actor, (floorRoom ? floorDoors.find(door => door.direction === gateDirection)?.point : encounter?.exit || practiceExit) || actor),
        restart: () => {
            if (!world || (!dead && !complete))
                return false;
            health.reset();
            grantCharacterProtection(archetype, health);
            tactics.restore();
            hero.movement.reset();
            feedback.reset();
            woundInk.reset();
            motionTrails.reset();
            inventory.reset();
            forms = [];
            wake.reset();
            dead = false;
            complete = false;
            mode = 'practice';
            encounter = undefined;
            paused = false;
            restarts++;
            resetFrameClock();
            roomIndex = -1;
            currentRoom = undefined;
            gateDirection = 'east';
            chamberSeconds = 0;
            chamberContacts = 0;
            chamberWounded = false;
            squad.restore();
            supplies.reset();
            loadout.reset();
            knownBrews.clear();
            discoveries.restore();
            hoardUnsealed = false;
            bomb = undefined;
            magicPulse = undefined;
            salvage.restore();
            runeSpells.restore();
            pack.restore();
            covenant.restore();
            ashRite.restore();
            hammer.restore();
            hammerFlash = undefined;
            mask = undefined;
            generation = FLOOR_GENERATION;
            inventory.setGeneration(generation);
            grantStartingKit();
            donated = 0;
            hoardDelay = 0;
            wyrdWellPaid = false;
            patronOath = undefined;
            oathDebt = false;
            artifactProgress = undefined;
            revivalPact = undefined;
            featherSpent = false;
            realityRewrite = undefined;
            foretelling = undefined;
            spectralSeconds = 0;
            einherjarTicks = 0;
            frost = 0;
            rooted = 0;
            heat = 0;
            revealedSecrets.clear();
            roomProps.clear();
            chamberProp = undefined;
            propWorld = undefined;
            if (pickupInfo)
                pickupInfo.textContent = 'GOLD = UPGRADE · SILVER = CURRENCY';
            if (seeds) {
                attempt = newAttempt();
                veteran = seeds.hasCampaignVictory?.() ?? false;
                challengeUnlocks = seeds.completedChallenges?.() ?? [];
                branch = undefined;
                floor = createFloorGraph(seeds.next(), 1, scenario, generation, undefined, difficulty);
                visited.clear();
                visited.add(floor.start);
                floorRoom = floor.rooms[floor.start];
                world = makeRootvaultWorld(metrics.cameraWidth, metrics.cameraHeight);
                chamberEmbers = [];
                chamberContacts = 0;
                clearedRooms = new Map();
                layoutFloorDoors(true);
            }
            else
                route = createFirstSoulRoute(`first-soul-${String(restarts + 1).padStart(4, '0')}`);
            drops = [];
            roomRewardPlaced = false;
            exitTrail = [];
            routeRefresh = 0;
            actor = safeSpawn(world);
            lastAim = { x: 0, y: 1 };
            walking = ZERO;
            firing = false;
            attachCombat(world);
            actor = safeSpawn(combat?.getMovementWorld() || world, actor);
            if (hasSecondBody())
                startShadow(combat?.getMovementWorld() ?? world);
            trial = createTrial(world);
            if (deathOverlay)
                deathOverlay.hidden = true;
            if (completeOverlay)
                completeOverlay.hidden = true;
            emitState();
            render();
            checkpoint();
            syncFrameSchedule();
            return true;
        },
        setPaused: (value) => { if (dead || complete)
            return; paused = value; walking = ZERO; firing = false; resetFrameClock(); syncFrameSchedule(); },
        stop: () => {
            stopped = true;
            observer.disconnect();
            window.removeEventListener('orientationchange', onOrientation);
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('runegrave:progress-refreshed', onProgress);
            reduced.removeEventListener('change', render);
            chartPanel?.removeEventListener('toggle', refreshChart);
            cancelFrame();
        }
    };
}
