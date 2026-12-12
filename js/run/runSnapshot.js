import { HAMMER_RECOVERY, HAMMER_WINDUP } from './giantHammer.js';
import { ASH_RITE_SECONDS, TWIN_LIGHT_SWITCH_SECONDS } from './ashRite.js';
import { IVAR_TERMS, PACK_CHARGE_SECONDS, PACK_RECOVERY } from './fracturedCovenants.js';
import { ASTA_RUNES, RUNE_CAPACITY, RUNE_SECONDS } from './fracturedRunes.js';
import { FATEBOUND, FATEBOUND_GENERATION } from './fatebound.js';
import { BOSS_CATALOG } from '../content/bossCatalog.js';
import { FIRST_THREAD_GENERATION, UNWRITTEN_LOOM_GENERATION, isThreadObject, THREAD_OBJECTS } from './firstThread.js';
import { campaignPath, isCampaignBranch } from './routeGraph.js';
import { validFamiliarSave } from './familiarSquad.js';
import { TALISMANS } from '../content/talismans.js';
import { isDepthEnemy } from '../content/deepEnemies.js';
import { CHARACTER_CATALOG, isCharacter } from '../content/characters.js';
import { challengeDefinition, CHALLENGES, HOARD_TRIAL, FORSAKEN_HOARD, isChallenge, isHoardTrial } from '../content/challenges.js';
import { isPlayableRealm } from '../content/realmCatalog.js';
import { FOCUS_SECONDS, FRENZY_CAP, BERSERK_CAP, SURGE_SECONDS, FRENZY_SECONDS, GUARD_COOLDOWN, SHIELD_REFLECT_SECONDS, HUNT_SECONDS, REVENANT_SECONDS, STORM_SHOTS } from '../combat/characterTactics.js';
import { validElementalState } from '../combat/elements.js';
import { isRelicSource, RELIC_REGISTRY } from '../content/relicRegistry.js';
import { ENEMY_KINDS, MAX_ENCOUNTER_ENEMIES } from '../enemies/encounters.js';
import { isEnemyRank } from '../enemies/enemyRanks.js';
import { MortalHearts } from '../health/mortalHearts.js';
import { isHeartPickup } from '../health/heartPickups.js';
import { FROST_DURATION } from '../health/frost.js';
import { ROOT_SNARE_SECONDS } from '../health/forestHazards.js';
import { MAX_MUSPEL_HEAT } from '../health/muspelHeat.js';
import { campaignEndingFor, isFloorGeneration } from './campaign.js';
import { propKindAt } from './chamberProps.js';
import { createFloorGraph, isBattleRoom, requiresReveal } from './floorGraph.js';
import { canSalvage, MAX_SCRAP } from './runeSalvage.js';
import { applyForetelling } from './foretelling.js';
import { createHeroSystems, SPECTRAL_STEP_PERIOD } from './heroSystems.js';
import { FRACTURED_HEROES, isFracturedHero } from './fracturedHeroes.js';
import { FirstSoulInventory } from './firstSoul.js';
import { parseDiscoveries } from './codex.js';
import { BREWS, consumableGeneration, isBrew } from './consumables.js';
import { RunLoadout } from './loadout.js';
import { matchesRoomOffer } from './relicPools.js';
import { DONATION_LIMIT, isEconomyAction, roomStations, STATION_TERMS } from './economy.js';
import { isPatronOath } from './patrons.js';
import { ARTIFACT_CHAPTERS, ARTIFACT_GENERATION, hasArtifact, isArtifactStep } from './artifactQuest.js';
import { HOARD_GENERATION, FORSAKEN_GENERATION, HOARD_START_DELAY } from './hoardTrials.js';
import { EINHERJAR_CHALLENGE, validEinherjarTicks } from './einherjar.js';
import { applyRealityRewrite, REALITY_GENERATION } from './realityLoom.js';
import { DEEPER_OATHS_GENERATION, FEATHER_SECONDS, LAST_FEATHER } from './deeperOaths.js';
import { CELESTIAL_SOURCES } from './celestialSanctuary.js';
import { HEL_EXPANSION_GENERATION, isHelSurety, MAX_SPECTRAL_SECONDS } from './helSurety.js';
import { runeOrder } from './rareRooms.js';
import { CHESTS, RunSupplies } from './supplies.js';
export const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const finite = (value, min = -1000, max = 1000) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const whole = (value, min = 0, max = 100_000) => finite(value, min, max) && Number.isSafeInteger(value);
const text = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max;
const vector = (value) => record(value) && finite(value.x) && finite(value.y);
function parseDrops(value, room, hero, generation) {
    if (!Array.isArray(value) || value.length > 24)
        return;
    const ids = new Set();
    const stationActions = new Set();
    const drops = [];
    for (const entry of value) {
        if (!record(entry) || !text(entry.id, 100) || ids.has(entry.id) || !vector(entry) || !whole(entry.amount, 1, 100) ||
            !text(entry.kind, 24) || typeof entry.collected !== 'boolean')
            return;
        const { x, y, kind, id, amount, collected } = entry;
        const common = { x, y, id, amount, collected };
        if (kind === 'relic') {
            const relic = record(entry.relic) && typeof entry.relic.id === 'string' ? RELIC_REGISTRY.get(entry.relic.id) : undefined;
            if (!relic || isThreadObject(relic.id) && (generation < FIRST_THREAD_GENERATION || room.relic?.id !== relic.id))
                return;
            const offer = entry.offer;
            if (offer !== undefined) {
                if (!record(offer) || !isRelicSource(offer.source) || !whole(offer.price) ||
                    !matchesRoomOffer(room, relic, { source: offer.source, price: offer.price }, generation))
                    return;
                drops.push({ ...common, kind, relic, offer: { source: offer.source, price: offer.price } });
            }
            else
                drops.push({ ...common, kind, relic });
        }
        else if (kind === 'gear') {
            if (!entry.collected && !record(entry.equipment))
                return;
            if (entry.equipment) {
                const sample = new RunLoadout();
                sample.equip(entry.equipment);
                const equipment = sample.state.active ?? sample.state.talisman ?? sample.state.consumable;
                if (!equipment || equipment.slot === 'talisman' && TALISMANS[equipment.id].minGeneration > generation ||
                    equipment.slot === 'active' && (RELIC_REGISTRY.requireActive(equipment.id).minGeneration ?? 1) > generation ||
                    equipment.slot === 'consumable' && consumableGeneration(equipment.id) > generation)
                    return;
                drops.push({ ...common, kind, equipment });
            }
            else
                drops.push({ ...common, kind });
        }
        else if (kind === 'chest') {
            if (typeof entry.chest !== 'string' || !Object.hasOwn(CHESTS, entry.chest))
                return;
            drops.push({ ...common, kind, chest: entry.chest });
        }
        else if (kind === 'station') {
            const station = entry.station;
            if (!record(station) || !isEconomyAction(station.action) || !roomStations(room, hero).includes(station.action) ||
                stationActions.has(station.action))
                return;
            const limit = STATION_TERMS[station.action].limit;
            if (!whole(station.uses, 0, limit) || entry.collected !== (station.uses === limit))
                return;
            drops.push({ ...common, kind, station: { action: station.action, uses: station.uses } });
            stationActions.add(station.action);
        }
        else if (kind === 'silver' || kind === 'heart' || kind === 'key' || kind === 'bomb' || isHeartPickup(kind)) {
            drops.push({ ...common, kind });
        }
        else
            return;
        ids.add(id);
    }
    if (room.rare === 'reversal') {
        const [first, second] = runeOrder(Boolean(room.reverseRunes));
        const pressed = (action) => drops.some(drop => drop.station?.action === action && drop.collected);
        if (pressed(second) && !pressed(first))
            return;
    }
    if (room.cairnLevers) {
        const pressed = room.cairnLevers.map(action => drops.some(drop => drop.station?.action === action && drop.collected));
        const firstOpen = pressed.indexOf(false);
        if (firstOpen !== -1 && pressed.slice(firstOpen + 1).some(Boolean))
            return;
    }
    return drops;
}
function parseEncounter(value, contract, boss) {
    if (!record(value) || !['locked', 'gate'].includes(value.phase) || !whole(value.wave, 1, 3) || !whole(value.kills, 0, MAX_ENCOUNTER_ENEMIES) ||
        !whole(value.cursor, 0, 1_000_000) || typeof value.bossDefeated !== 'boolean' || !Array.isArray(value.enemies) ||
        value.enemies.length < 1 || value.enemies.length > MAX_ENCOUNTER_ENEMIES)
        return;
    if (contract === 'boss' && (value.enemies.length !== 1 || value.enemies[0]?.bossId !== boss || value.enemies[0]?.kind !== 'warden'))
        return;
    const maxPhase = boss ? BOSS_CATALOG[boss].phases.length : 3;
    const ids = new Set();
    for (const enemy of value.enemies) {
        if (!record(enemy) || !text(enemy.id, 120) || ids.has(enemy.id) || !vector(enemy) || !finite(enemy.hp, 0, 1000) ||
            !finite(enemy.maxHp, 1, 1000) || enemy.hp > enemy.maxHp || !finite(enemy.radius, 1, 30) ||
            !finite(enemy.flash, 0, 1) || !finite(enemy.cooldown, 0, 20) || !finite(enemy.windup, -1, 20) ||
            !finite(enemy.dx, -2, 2) || !finite(enemy.dy, -2, 2) || !finite(enemy.time, 0, 100_000) ||
            !whole(enemy.phase, 1, maxPhase) || !whole(enemy.attackCount, 0, 1_000_000) || typeof enemy.alive !== 'boolean' ||
            !['idle', 'warning', 'charge', 'hidden', 'recover'].includes(enemy.state))
            return;
        if ((enemy.hp > 0) !== enemy.alive)
            return;
        if (contract === 'combat' && !ENEMY_KINDS.includes(enemy.kind))
            return;
        if (enemy.variant !== undefined && !isDepthEnemy(enemy.variant))
            return;
        if (enemy.rank !== undefined && (!isEnemyRank(enemy.rank) || !isDepthEnemy(enemy.variant)))
            return;
        if (enemy.elements !== undefined && (!enemy.alive || !validElementalState(enemy.elements)))
            return;
        if (enemy.variantUses !== undefined && !whole(enemy.variantUses, 0, 1_000_000))
            return;
        if (enemy.bossCast !== undefined && (!record(enemy.bossCast) || !text(enemy.bossCast.id, 50)))
            return;
        if (enemy.bossBurst !== undefined && (contract !== 'boss' || typeof enemy.bossBurst !== 'boolean' || enemy.bossBurst && !enemy.bossCast))
            return;
        ids.add(enemy.id);
    }
    return value;
}
/** Validate a storage or import payload before it can mutate the playing stage. */
export function parseRunSnapshot(value) {
    try {
        if (!record(value) || !text(value.attempt, 96) || !/^[a-z0-9-]+$/.test(value.attempt) || !text(value.seed, 160) || !text(value.room, 32) ||
            !['running', 'dead', 'complete'].includes(value.outcome) || !vector(value.actor) || !vector(value.world) ||
            !finite(value.world.x, 240, 700) || !finite(value.world.y, 148, 1000) || !finite(value.chamberSeconds, 0, 100_000) ||
            !whole(value.chamberContacts) || typeof value.hoardUnlocked !== 'boolean')
            return;
        if (value.character !== undefined && !isCharacter(value.character))
            return;
        if (value.challenge !== undefined) {
            if (!isChallenge(value.challenge))
                return;
            const hero = challengeDefinition(value.challenge).hero;
            if (hero && (value.character ?? 'wayfarer') !== hero)
                return;
        }
        if (value.challenge === EINHERJAR_CHALLENGE ? !validEinherjarTicks(value.einherjarTicks) : value.einherjarTicks !== undefined)
            return;
        if (value.realm !== undefined && (!isPlayableRealm(value.realm) || value.challenge !== undefined))
            return;
        if (value.branch !== undefined && (!isCampaignBranch(value.branch) || value.realm || value.challenge))
            return;
        if (value.familiars !== undefined && !validFamiliarSave(value.familiars))
            return;
        const discoveries = parseDiscoveries(value.discoveries);
        if (value.discoveries !== undefined && !discoveries)
            return;
        const knownBrews = value.knownBrews;
        if (knownBrews !== undefined && (!Array.isArray(knownBrews) || knownBrews.length > BREWS.length ||
            new Set(knownBrews).size !== knownBrews.length || knownBrews.some(brew => !isBrew(brew))))
            return;
        const generation = value.generation ?? 1;
        if (!isFloorGeneration(generation) || isFracturedHero(value.character) && generation < FRACTURED_HEROES[value.character].minGeneration)
            return;
        if (value.difficulty !== undefined && (value.difficulty !== FATEBOUND || generation < FATEBOUND_GENERATION || value.realm || value.challenge))
            return;
        if (value.challengeUnlocks !== undefined && (!Array.isArray(value.challengeUnlocks) || value.challengeUnlocks.length > Object.keys(CHALLENGES).length ||
            new Set(value.challengeUnlocks).size !== value.challengeUnlocks.length || value.challengeUnlocks.some(id => !isChallenge(id))))
            return;
        if (value.veteran !== undefined && typeof value.veteran !== 'boolean')
            return;
        if (value.donated !== undefined && (!whole(value.donated, 0, DONATION_LIMIT) || value.donated % STATION_TERMS.donation.price !== 0))
            return;
        const patronOath = value.patronOath;
        if (patronOath !== undefined && (generation < 8 || value.realm || value.challenge || !isPatronOath(patronOath)))
            return;
        if (value.oathDebt !== undefined && (generation < 9 || value.realm || value.challenge || typeof value.oathDebt !== 'boolean'))
            return;
        const ability = CHARACTER_CATALOG[value.character ?? 'wayfarer'].ability;
        if (value.aim !== undefined && (!vector(value.aim) || Math.hypot(value.aim.x, value.aim.y) > 1.001))
            return;
        if (value.tactics !== undefined) {
            const tactics = value.tactics;
            if (!record(tactics) || !finite(tactics.focus, 0, ability === 'focus' ? FOCUS_SECONDS : 0) ||
                !finite(tactics.guardCooldown, 0, ability === 'guard' ? GUARD_COOLDOWN : 0) ||
                typeof tactics.counter !== 'boolean' || ability !== 'guard' && tactics.counter)
                return;
            if (tactics.rage !== undefined && !whole(tactics.rage, 0, ability === 'berserk' ? BERSERK_CAP : ability === 'frenzy' ? FRENZY_CAP : 0) ||
                tactics.rageTime !== undefined && !finite(tactics.rageTime, 0, ability === 'frenzy' || ability === 'berserk' ? FRENZY_SECONDS : 0) ||
                Boolean(tactics.rage) !== Boolean(tactics.rageTime))
                return;
            if (tactics.mirrorShots !== undefined && (ability !== 'mirror' || !whole(tactics.mirrorShots, 0, 2)) ||
                tactics.woundedRoom !== undefined && (ability !== 'forgefire' || tactics.woundedRoom !== true) ||
                tactics.huntTime !== undefined && (ability !== 'hunt' || !finite(tactics.huntTime, 0, HUNT_SECONDS)) ||
                tactics.boneClears !== undefined && (ability !== 'bulwark' || !whole(tactics.boneClears, 0, 2)) ||
                tactics.dusk !== undefined && (ability !== 'twilight' || tactics.dusk !== true) ||
                tactics.revivalUsed !== undefined && (ability !== 'revenant' || tactics.revivalUsed !== true) ||
                tactics.stormShots !== undefined && (ability !== 'stormcall' || !whole(tactics.stormShots, 0, STORM_SHOTS)) ||
                tactics.shieldRaised !== undefined && (ability !== 'shieldhand' || tactics.shieldRaised !== true) ||
                tactics.shieldRecovery !== undefined && (ability !== 'shieldhand' || !finite(tactics.shieldRecovery, 0, SHIELD_REFLECT_SECONDS)) ||
                tactics.surge !== undefined && (ability !== 'berserk' || tactics.rage !== BERSERK_CAP || !finite(tactics.surge, Number.MIN_VALUE, SURGE_SECONDS)))
                return;
        }
        if (value.bodies !== undefined) {
            const bodies = value.bodies;
            const shadow = value.character === 'fractured-nott', oracle = value.character === 'fractured-mimir', twins = value.character === 'fractured-dagr';
            if ((!shadow && !oracle && !twins) || !record(bodies) || !vector(bodies.resting) ||
                !finite(bodies.resting.x, 0, value.world.x) || !finite(bodies.resting.y, 0, value.world.y) ||
                (bodies.active !== 'body' && bodies.active !== 'echo') || !finite(bodies.delay, 0, twins ? TWIN_LIGHT_SWITCH_SECONDS : shadow ? .35 : .48))
                return;
            if (shadow ? (!whole(value.shadowIntegrity, 0, 2) || bodies.active === 'echo' && !value.shadowIntegrity) : value.shadowIntegrity !== undefined)
                return;
        }
        else if (value.shadowIntegrity !== undefined)
            return;
        if (value.salvageScrap !== undefined && (value.character !== 'fractured-brokkr' || !whole(value.salvageScrap, 1, MAX_SCRAP)))
            return;
        const floorNumber = value.floorNumber ?? 1;
        if (!whole(floorNumber, 1))
            return;
        const artifactProgress = value.artifactProgress;
        if (artifactProgress !== undefined && (generation < ARTIFACT_GENERATION || value.realm || value.challenge || !isArtifactStep(artifactProgress) ||
            !campaignPath(generation, value.branch).slice(0, floorNumber).some(step => step.chapter === ARTIFACT_CHAPTERS[artifactProgress])))
            return;
        const baseFloor = createFloorGraph(value.seed, floorNumber, value.challenge ?? value.realm, generation, value.branch, value.difficulty);
        let floor = baseFloor;
        const rewrite = value.realityRewrite;
        if (rewrite !== undefined) {
            if (generation < REALITY_GENERATION || !record(rewrite) || typeof rewrite.room !== 'string' || typeof rewrite.reward !== 'string')
                return;
            const reward = RELIC_REGISTRY.get(rewrite.reward);
            if (!reward || !reward.pools.includes('reality-reward'))
                return;
            const rewritten = applyRealityRewrite(baseFloor, { room: rewrite.room, reward: reward.id }, reward);
            if (!rewritten)
                return;
            floor = rewritten;
        }
        if (value.foretelling !== undefined) {
            const forecast = value.foretelling;
            if (value.character !== 'fractured-hrafn' || !record(forecast) || !text(forecast.room, 32) || !text(forecast.reward, 80) ||
                (record(rewrite) && rewrite.room === forecast.room))
                return;
            const changed = applyForetelling(floor, { room: forecast.room, reward: forecast.reward });
            if (!changed)
                return;
            floor = changed;
        }
        if (value.spectralStep !== undefined && (value.character !== 'fractured-sigrun' || !finite(value.spectralStep, 0, SPECTRAL_STEP_PERIOD)))
            return;
        if (value.frost !== undefined && !finite(value.frost, 0, floor.biome === 'niflheim' ? FROST_DURATION : 0))
            return;
        if (value.rooted !== undefined && !finite(value.rooted, 0, floor.biome === 'vanaheim' ? ROOT_SNARE_SECONDS : 0))
            return;
        if (value.heat !== undefined && (floor.biome !== 'muspelheim' || !finite(value.heat, 0, MAX_MUSPEL_HEAT)))
            return;
        const pact = value.revivalPact;
        if (pact !== undefined && (generation < HEL_EXPANSION_GENERATION || floor.biome !== 'helheim' || value.realm || value.challenge ||
            pact !== 'spent' && (!isHelSurety(pact) || value.outcome === 'dead')))
            return;
        if (value.ashRite !== undefined && (value.character !== 'fractured-runa' ||
            value.ashRite !== 'bound' && value.ashRite !== 'spent' || value.outcome === 'dead' && value.ashRite === 'bound'))
            return;
        if (value.spectralSeconds !== undefined) {
            const revivedByRuna = ability === 'revenant' && record(value.tactics) && value.tactics.revivalUsed === true;
            const limit = Math.max(pact === 'spent' ? MAX_SPECTRAL_SECONDS : 0, revivedByRuna ? REVENANT_SECONDS : 0, value.featherSpent === true ? FEATHER_SECONDS : 0, value.ashRite === 'spent' ? ASH_RITE_SECONDS : 0);
            if (limit === 0 || !finite(value.spectralSeconds, 0, limit) || value.outcome === 'dead' && value.spectralSeconds > 0)
                return;
        }
        const room = floor.rooms[value.room];
        if (!room || value.boss !== room.boss || value.outcome === 'complete' && room.kind !== 'boss')
            return;
        const spells = value.runeSpells;
        if (spells !== undefined && (value.character !== 'fractured-asta' || !record(spells) ||
            !whole(spells.slot, 0, ASTA_RUNES.length - 1) || !whole(spells.charges, 0, RUNE_CAPACITY) ||
            !finite(spells.remaining, 0, RUNE_SECONDS) || spells.remaining > 0 && spells.charges === RUNE_CAPACITY))
            return;
        if (value.challenge === HOARD_TRIAL && generation < HOARD_GENERATION)
            return;
        if (value.challenge === FORSAKEN_HOARD && generation < FORSAKEN_GENERATION)
            return;
        if (value.hoardDelay !== undefined && (!isHoardTrial(value.challenge) || !isBattleRoom(room) || value.outcome !== 'running' ||
            !finite(value.hoardDelay, Number.MIN_VALUE, HOARD_START_DELAY)))
            return;
        if (room.kind === 'artifact-archive' && !hasArtifact(artifactProgress, 'etched-spindle'))
            return;
        const traversedFirstThread = generation < UNWRITTEN_LOOM_GENERATION && baseFloor.chapter === 'green-before-light' &&
            room.boss === 'seed-without-shadow';
        if (value.outcome === 'complete' && generation >= 3 && !value.challenge && !value.realm && !traversedFirstThread &&
            !campaignEndingFor({ outcome: 'complete', floorNumber, generation, boss: room.boss, branch: value.branch, difficulty: value.difficulty }))
            return;
        const health = new MortalHearts();
        health.restore(value.health);
        if (patronOath && patronOath.entryHits > health.state.hits)
            return;
        if (health.state.dead !== (value.outcome === 'dead'))
            return;
        const snapshotHero = (value.character ?? 'wayfarer');
        const inventory = isFracturedHero(snapshotHero) ? createHeroSystems(snapshotHero, true).inventory : new FirstSoulInventory();
        inventory.restore(value.inventory);
        if (inventory.state.relics.some(id => RELIC_REGISTRY.require(id).pools.includes('fractured-craft') &&
            (!isFracturedHero(snapshotHero) || !RELIC_REGISTRY.require(id).eligibility?.character ||
                RELIC_REGISTRY.require(id).eligibility?.character !== snapshotHero)))
            return;
        if (snapshotHero === 'fractured-brokkr' && inventory.state.relics.some(id => canSalvage(RELIC_REGISTRY.require(id))))
            return;
        if (inventory.state.reflection !== undefined && generation < REALITY_GENERATION)
            return;
        const path = campaignPath(generation, value.branch).slice(0, floorNumber);
        if (inventory.state.relics.some(id => isThreadObject(id) && (generation < FIRST_THREAD_GENERATION || value.realm || value.challenge ||
            !path.some(({ chapter }) => THREAD_OBJECTS[id].chapter === chapter))))
            return;
        if (value.featherSpent !== undefined && (value.featherSpent !== true || generation < DEEPER_OATHS_GENERATION ||
            !inventory.state.relics.includes(LAST_FEATHER)))
            return;
        if (generation < DEEPER_OATHS_GENERATION && ['oath', 'rot', 'eternal', 'golden'].some(kind => Object.hasOwn(health.protection, kind)))
            return;
        if (inventory.state.relics.includes('gjoll-weave') !== (artifactProgress === 'woven-thread'))
            return;
        if (room.kind === 'celestial-guardian' && room.celestial && !inventory.state.relics.includes(CELESTIAL_SOURCES[room.celestial].key))
            return;
        new RunSupplies().restore(value.supplies);
        const loadout = new RunLoadout();
        loadout.restore(value.loadout);
        if (loadout.state.talisman && TALISMANS[loadout.state.talisman.id].minGeneration > generation)
            return;
        if (loadout.state.active && (RELIC_REGISTRY.requireActive(loadout.state.active.id).minGeneration ?? 1) > generation)
            return;
        if (loadout.state.consumable && consumableGeneration(loadout.state.consumable.id) > generation)
            return;
        if (knownBrews?.some(brew => consumableGeneration(brew) > generation))
            return;
        if (!Array.isArray(value.revealed) || value.revealed.length > Object.keys(floor.rooms).length || new Set(value.revealed).size !== value.revealed.length ||
            value.revealed.some(id => typeof id !== 'string' || !requiresReveal(floor.rooms[id])))
            return;
        if (requiresReveal(room) && !value.revealed.includes(room.id))
            return;
        if (value.visited !== undefined) {
            const { visited, revealed } = value;
            if (!Array.isArray(visited) || visited.length > Object.keys(floor.rooms).length || new Set(visited).size !== visited.length ||
                !visited.includes(room.id) || visited.some(id => typeof id !== 'string' || !floor.rooms[id] ||
                floor.rooms[id]?.kind === 'artifact-archive' && !hasArtifact(artifactProgress, 'etched-spindle') ||
                requiresReveal(floor.rooms[id]) && !revealed.includes(id)))
                return;
        }
        if (!Array.isArray(value.cleared) || value.cleared.length > Object.keys(floor.rooms).length || !Array.isArray(value.propHp) || value.propHp.length > 8)
            return;
        const cleared = [];
        const keys = new Set();
        for (const entry of value.cleared) {
            if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== 'string' || keys.has(entry[0]))
                return;
            const clearedRoom = floor.rooms[entry[0]];
            if (!clearedRoom || clearedRoom.kind === 'celestial-guardian' && clearedRoom.celestial &&
                !inventory.state.relics.includes(CELESTIAL_SOURCES[clearedRoom.celestial].key))
                return;
            const drops = parseDrops(entry[1], clearedRoom, value.character, generation);
            if (!drops)
                return;
            keys.add(entry[0]);
            cleared.push([entry[0], drops]);
        }
        if (value.challenge === EINHERJAR_CHALLENGE) {
            const previous = Object.values(floor.rooms).filter(area => area.boss && area.depth < room.depth);
            if (previous.some(area => !keys.has(area.id)) || value.outcome === 'complete' && !value.einherjarTicks)
                return;
        }
        const currentDrops = parseDrops(value.currentDrops, room, value.character, generation);
        if (!currentDrops)
            return;
        const wellRoom = Object.values(floor.rooms).find(candidate => candidate.wyrdWell);
        const wellDrops = wellRoom?.id === room.id ? currentDrops : cleared.find(([id]) => id === wellRoom?.id)?.[1];
        if (value.wyrdWellPaid !== undefined && value.wyrdWellPaid !== true ||
            Boolean(wellDrops?.some(drop => drop.station?.action === 'wyrd-well' && drop.collected)) !== Boolean(value.wyrdWellPaid))
            return;
        const loom = Object.values(floor.rooms).find(area => area.kind === 'reality-loom');
        if (loom) {
            const records = room.id === loom.id ? currentDrops : cleared.find(([id]) => id === loom.id)?.[1] ?? [];
            const rewritten = records.some(drop => drop.collected && drop.station?.action === 'rewrite-chamber');
            if (rewritten !== (rewrite !== undefined))
                return;
        }
        const sanctuary = Object.values(floor.rooms).find(area => area.kind === 'celestial-sanctuary');
        if (sanctuary?.celestial) {
            const source = CELESTIAL_SOURCES[sanctuary.celestial];
            const recorded = room.id === sanctuary.id ? currentDrops : cleared.find(([id]) => id === sanctuary.id)?.[1] ?? [];
            const aligned = recorded.some(drop => drop.collected && drop.station?.action === sanctuary.celestial);
            if (aligned !== inventory.state.relics.includes(source.key))
                return;
        }
        const suretyCrypt = Object.values(floor.rooms).find(area => area.kind === 'surety-crypt');
        if (suretyCrypt) {
            const records = room.id === suretyCrypt.id ? currentDrops : cleared.find(([id]) => id === suretyCrypt.id)?.[1] ?? [];
            const used = records.filter(drop => drop.collected && isHelSurety(drop.station?.action));
            if (pact === undefined ? used.length !== 0 : used.length !== 1 || pact !== 'spent' && used[0]?.station?.action !== pact)
                return;
        }
        const artifactRoom = Object.values(floor.rooms).find(area => area.artifact);
        if (artifactRoom?.artifact) {
            const collected = hasArtifact(artifactProgress, artifactRoom.artifact);
            const wasUsed = (drops) => drops.some(drop => drop.station?.action === artifactRoom.artifact && drop.collected);
            if (wasUsed(cleared.find(([id]) => id === artifactRoom.id)?.[1] ?? []) !== collected ||
                room.id === artifactRoom.id && wasUsed(currentDrops) !== collected)
                return;
        }
        for (const id of value.revealed) {
            const portal = floor.rooms[id];
            if (portal.kind !== 'oath-arena')
                continue;
            const altar = Object.values(portal.doors).find(target => floor.rooms[target]?.kind === 'altar');
            const altarDrops = cleared.find(([target]) => target === altar)?.[1];
            if (!altarDrops?.some(drop => drop.station?.action === 'sacrifice' && drop.collected))
                return;
            if (room.id === altar && !currentDrops.some(drop => drop.station?.action === 'sacrifice' && drop.collected))
                return;
        }
        const propHp = [];
        const props = new Set();
        for (const entry of value.propHp) {
            if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== 'string' || props.has(entry[0]))
                return;
            const propRoom = floor.rooms[entry[0]];
            const kind = propRoom?.kind === 'combat' ? propKindAt(propRoom.depth) : undefined;
            if (!kind || !finite(entry[1], 0, kind === 'crate' ? 4 : 6))
                return;
            props.add(entry[0]);
            propHp.push([entry[0], entry[1]]);
        }
        if (artifactRoom?.artifact === 'etched-spindle' && artifactProgress === 'etched-spindle' &&
            !propHp.some(([id, hp]) => hp === 0 && propKindAt(floor.rooms[id].depth) === 'wardstone'))
            return;
        const battling = isBattleRoom(room);
        if (value.chamberWounded !== undefined && (value.chamberWounded !== true || !battling))
            return;
        const encounter = battling ? parseEncounter(value.encounter, room.boss ? 'boss' : 'combat', room.boss) : undefined;
        if (value.encounter && !encounter || !keys.has(room.id) && battling && !encounter ||
            encounter?.phase === 'gate' && !keys.has(room.id) || value.outcome === 'complete' && !keys.has(room.id))
            return;
        if (record(spells) && typeof spells.remaining === 'number' && spells.remaining > 0 &&
            (encounter?.phase !== 'locked' || keys.has(room.id)))
            return;
        const hammer = value.giantHammer;
        if (hammer !== undefined) {
            if (value.character !== 'fractured-hroth' || !record(hammer) || !finite(hammer.windup, 0, HAMMER_WINDUP) ||
                !finite(hammer.recovery, 0, HAMMER_RECOVERY))
                return;
            const { direction } = hammer;
            if (hammer.windup > 0) {
                if (hammer.recovery !== 0 || !vector(direction) || Math.abs(Math.hypot(direction.x, direction.y) - 1) > .001 ||
                    encounter?.phase !== 'locked' || keys.has(room.id))
                    return;
            }
            else if (direction !== undefined)
                return;
        }
        const pack = value.wolfPack;
        if (pack !== undefined && (value.character !== 'fractured-fen' || !record(pack) || !finite(pack.elapsed, 0, PACK_CHARGE_SECONDS) ||
            !finite(pack.recovery, 0, PACK_RECOVERY) || (pack.target === undefined ? pack.elapsed !== 0 :
            !text(pack.target, 80) || pack.recovery !== 0 || encounter?.phase !== 'locked' || !encounter.enemies.some(foe => foe.id === pack.target && foe.alive))))
            return;
        const covenant = value.ironCovenant;
        if (covenant !== undefined) {
            if (value.character !== 'fractured-ivar' || !record(covenant) || !whole(covenant.pledges, 0, IVAR_TERMS.length) || !whole(covenant.kept, 0, covenant.pledges))
                return;
            const { debt } = covenant;
            if (debt !== undefined && (!record(debt) || covenant.kept >= covenant.pledges ||
                !finite(debt.seconds, 0, (IVAR_TERMS[covenant.pledges - 1]?.seconds ?? 0) + 1) ||
                (debt.hits === undefined ? debt.seconds !== 0 :
                    !whole(debt.hits, 0, health.state.hits) || encounter?.phase !== 'locked' || keys.has(room.id))))
                return;
        }
        if (value.trial !== undefined) {
            const trial = value.trial;
            if (room.kind !== 'start' || !record(trial) || !finite(trial.seconds, 0, 100_000) || !whole(trial.contacts) || !whole(trial.healEvents) ||
                typeof trial.ready !== 'boolean' || !finite(trial.cooldown, 0, 10))
                return;
        }
        let bomb;
        if (value.bomb !== undefined) {
            if (!record(value.bomb) || !vector(value.bomb.position) || !finite(value.bomb.remaining, -.24, 1))
                return;
            bomb = { position: { ...value.bomb.position }, remaining: value.bomb.remaining };
        }
        return { ...value, currentDrops, cleared, propHp, encounter, bomb, discoveries };
    }
    catch {
        return;
    }
}
