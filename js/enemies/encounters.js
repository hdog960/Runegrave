/** v0.08 — deterministic two-wave hostile room and first genuine boss.
 * All attack warnings precede damage; simulation uses fixed ticks, never wall time.
 * The compact central viewport is the complete arena: no concealed offscreen attacks.
 */
import { HERO_RADIUS, isPositionFree, moveCircle, safeSpawn } from '../physics/world.js';
import { RUNE_BOMB_DAMAGE, RUNE_BOMB_RADIUS, withinRuneBlast } from '../combat/runeBomb.js';
import { DEPTH_ENEMIES, depthShotOffsets, isDepthEnemy } from '../content/deepEnemies.js';
import { BOSS_CATALOG, DEFAULT_BOSS, bossPhaseAt, bossVolley } from '../content/bossCatalog.js';
import { ENEMY_RANKS, isEnemyRank } from './enemyRanks.js';
import { ASH_DASH, predictiveAim } from './enemyTactics.js';
import { EMBER_WAKE_RADIUS } from '../run/transformations.js';
import { applyInfusions, createElementalState, elementalSpeed, isCharmed, spendSpectralMark, tickElements } from '../combat/elements.js';
export const ENEMY_KINDS = ['draugr', 'wisp', 'archer', 'charger', 'sentinel', 'shade'];
/** Exact original six-shot casting direction. The existing enemy attack
 * counter advances only after a real shot is spawned; do not change its
 * timing, angle, damage, radius or cooldown for artwork. */
export function sentinelShotVector(slot, attackCount) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= 6 || !Number.isSafeInteger(attackCount) || attackCount < 0)
        throw new RangeError('Invalid original sentinel volley frame');
    const theta = (slot + attackCount * .10) * Math.PI / 3;
    return { x: Math.cos(theta), y: Math.sin(theta) };
}
const EPS = 1e-8;
/** Actual charger dash constants, also used by the readable danger footprint. */
export const CURSE_PULSE_RADIUS = 104;
export const CHARGER_DASH_SPEED = 160, CHARGER_DASH_DURATION = .38;
const DT_LIMIT = 1 / 30;
export const MAX_ENCOUNTER_ENEMIES = 12;
const MAG = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const norm = (dx, dy) => { const m = Math.hypot(dx, dy); return m < EPS ? { x: 0, y: 1 } : { x: dx / m, y: dy / m }; };
const ENEMY_HP = { draugr: 6, wisp: 4, archer: 4, charger: 7, sentinel: 8, shade: 5, warden: 28 };
const ENEMY_RADII = { draugr: 9, wisp: 8, archer: 8, charger: 10, sentinel: 11, shade: 8, warden: 18 };
const ENEMY_SPEED = { draugr: 33, wisp: 42, archer: 28, charger: 0, sentinel: 0, shade: 0, warden: 22 };
/** Search a reproducible legal, readable on-camera point. Reject invalid placements. */
export function findEnemySpawn(world, preferred, radius, hero, others) {
    const start = { x: Math.max(world.minX + radius + 3, Math.min(world.maxX - radius - 3, preferred.x)), y: Math.max(world.minY + radius + 3, Math.min(world.maxY - radius - 3, preferred.y)) };
    for (let ring = 0; ring < 36; ring++)
        for (let dir = 0; dir < (ring === 0 ? 1 : 24); dir++) {
            const theta = dir * Math.PI / 12;
            const p = { x: start.x + Math.cos(theta) * ring * 5, y: start.y + Math.sin(theta) * ring * 5 };
            if (!isPositionFree(world, p, radius + 2) || MAG(p, hero) < radius + HERO_RADIUS + 27)
                continue;
            if (others.some(o => o.alive && MAG(o, p) < o.radius + radius + 11))
                continue;
            return p;
        }
    throw new Error('No unobstructed enemy spawn in current camera');
}
/** Reachability-validated grid for cardinal gates; an unconnected pocket is not a legal exit. */
export function reachableFloor(world, from, radius = HERO_RADIUS) {
    const step = 5, x0 = world.minX + radius, y0 = world.minY + radius;
    const nx = Math.floor((world.maxX - radius - x0) / step) + 1;
    const ny = Math.floor((world.maxY - radius - y0) / step) + 1;
    const point = (ix, iy) => ({ x: x0 + ix * step, y: y0 + iy * step });
    const valid = (ix, iy) => ix >= 0 && iy >= 0 && ix < nx && iy < ny && isPositionFree(world, point(ix, iy), radius);
    const ix0 = Math.round((from.x - x0) / step), iy0 = Math.round((from.y - y0) / step);
    let seed;
    for (let range = 0; range < 9 && seed === undefined; range++)
        for (let dy = -range; dy <= range; dy++)
            for (let dx = -range; dx <= range; dx++)
                if (valid(ix0 + dx, iy0 + dy)) {
                    seed = (iy0 + dy) * nx + ix0 + dx;
                    break;
                }
    if (seed === undefined)
        throw new Error('Room has no reachable entry grid');
    const visited = new Uint8Array(nx * ny), queue = [seed], found = [];
    visited[seed] = 1;
    for (let head = 0; head < queue.length; head++) {
        const k = queue[head], ix = k % nx, iy = Math.floor(k / nx), a = point(ix, iy);
        found.push(a);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const xx = ix + dx, yy = iy + dy, n = yy * nx + xx;
            if (!valid(xx, yy) || visited[n])
                continue;
            // Mid-edge clearance is essential: diagonal/capsule contacts must not divide a passable cell.
            const b = point(xx, yy), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            if (!isPositionFree(world, mid, radius))
                continue;
            visited[n] = 1;
            queue.push(n);
        }
    }
    return found;
}
/** A route of collision-free grid waypoints, used by room-validation tests and tooling. */
export function walkableRoute(world, from, to, radius = HERO_RADIUS) {
    const step = 5, x0 = world.minX + radius, y0 = world.minY + radius;
    const nx = Math.floor((world.maxX - radius - x0) / step) + 1, ny = Math.floor((world.maxY - radius - y0) / step) + 1;
    const point = (index) => ({ x: x0 + (index % nx) * step, y: y0 + Math.floor(index / nx) * step });
    const valid = (x, y) => x >= 0 && y >= 0 && x < nx && y < ny && isPositionFree(world, { x: x0 + x * step, y: y0 + y * step }, radius);
    const nearest = (pos) => {
        const ix = Math.round((pos.x - x0) / step), iy = Math.round((pos.y - y0) / step);
        for (let r = 0; r < 10; r++)
            for (let dy = -r; dy <= r; dy++)
                for (let dx = -r; dx <= r; dx++)
                    if (valid(ix + dx, iy + dy))
                        return (iy + dy) * nx + ix + dx;
        return -1;
    };
    const start = nearest(from), end = nearest(to);
    if (start < 0 || end < 0)
        return [];
    const prev = new Int32Array(nx * ny).fill(-1), queue = [start];
    prev[start] = start;
    for (let head = 0; head < queue.length; head++) {
        const k = queue[head];
        if (k === end)
            break;
        const ix = k % nx, iy = Math.floor(k / nx), a = point(k);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const x = ix + dx, y = iy + dy, n = y * nx + x;
            if (!valid(x, y) || prev[n] !== -1)
                continue;
            const b = point(n);
            if (!isPositionFree(world, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, radius))
                continue;
            prev[n] = k;
            queue.push(n);
        }
    }
    if (prev[end] === -1)
        return [];
    const steps = [];
    for (let k = end; k !== start; k = prev[k])
        steps.push(point(k));
    steps.push(point(start));
    steps.reverse();
    return steps;
}
/** Prefer a room edge in the indicated compass direction, but only within the
 * entrance player's actually walkable floor component (never through scenery).
 * Doorways are room transitions, not a claim of v0.10 branching floor graphs.
 */
export function placeDirectedExit(world, entry, direction) {
    const lanes = reachableFloor(world, entry);
    const candidates = lanes.filter(p => Math.hypot(p.x - entry.x, p.y - entry.y) > 65);
    if (!candidates.length)
        throw new Error(`No reachable ${direction} exit`);
    const centerY = world.minY + (world.maxY - world.minY) * .58;
    const laneX = world.width * .5;
    function score(p) {
        switch (direction) {
            case 'north': return -(p.y - world.minY) - Math.abs(p.x - laneX) * .29;
            case 'south': return p.y - world.maxY - Math.abs(p.x - laneX) * .29;
            case 'west': return -(p.x - world.minX) - Math.abs(p.y - centerY) * .30;
            case 'east': return p.x - world.maxX - Math.abs(p.y - centerY) * .30;
            default: throw new RangeError('Unknown exit compass direction');
        }
    }
    // A maximum-score chosen from the same connected flood fill is guaranteed reachable.
    candidates.sort((a, b) => score(b) - score(a) || a.y - b.y || a.x - b.x);
    return candidates[0];
}
/** Backward-compatible east-door helper for legacy practice rooms and tests. */
export function placeRoomExit(world) {
    return placeDirectedExit(world, safeSpawn(world, { x: world.width * .27, y: world.minY + 24 }), 'east');
}
function enemyOf(id, kind, p) { return { id, kind, ...p, radius: ENEMY_RADII[kind], hp: ENEMY_HP[kind], maxHp: ENEMY_HP[kind], alive: true, flash: 0, cooldown: 1.1, windup: 0, state: 'idle', dx: 0, dy: 1, time: 0, phase: 1, attackCount: 0, stride: 0, stepping: false }; }
function depthEnemyOf(id, variant, point) {
    const { family, radius, hp } = DEPTH_ENEMIES[variant];
    return { ...enemyOf(id, family, point), variant, variantUses: 0, radius, hp, maxHp: hp };
}
export class HostileEncounter {
    world;
    plan;
    enemies = [];
    projectiles = [];
    lightning = [];
    exit;
    room;
    exitDirection;
    state = 'locked';
    wave = 0;
    kills = 0;
    shots = 0;
    lastId = 0;
    bossDefeated = false;
    bossCursor = 0;
    boss;
    authoredScenery;
    chasePaths = new WeakMap();
    previousHero;
    spawn;
    constructor(world, room, hero, plan, exitDirection = 'east', bossId = DEFAULT_BOSS) {
        this.world = world;
        this.plan = plan;
        if (plan && (room !== 'crypt' || !plan.id || plan.waves.length < 1 || plan.waves.length > 3 || plan.waves.some(w => w.length < 1 || w.length > 3) || !Number.isSafeInteger(plan.strength) || plan.strength < 1 || plan.strength > 4))
            throw new RangeError('Invalid authored encounter plan');
        if (plan?.rank !== undefined && (!isEnemyRank(plan.rank) || !plan.waves.at(-1)?.some(isDepthEnemy)))
            throw new RangeError('Invalid encounter rank');
        this.room = room;
        this.exitDirection = exitDirection;
        this.authoredScenery = world.solids.some(solid => solid.id.startsWith('chamber-stone:'));
        this.spawn = hero ? { ...hero } : safeSpawn(world, { x: world.width * .27, y: world.minY + 24 });
        this.exit = placeDirectedExit(world, this.spawn, this.exitDirection);
        if (room === 'warden') {
            const definition = BOSS_CATALOG[bossId];
            this.boss = definition;
            const p = findEnemySpawn(world, { x: world.width * .74, y: world.minY + (world.maxY - world.minY) * .56 }, definition.radius, this.spawn, []);
            const boss = enemyOf(bossId, 'warden', p);
            Object.assign(boss, { bossId, radius: definition.radius, hp: definition.hp, maxHp: definition.hp });
            this.enemies.push(boss);
            this.wave = 1;
        }
        else
            this.spawnWave(1);
    }
    /** Reflow live enemies on an orientation/viewport change without restoring HP or waves. */
    reframe(world) {
        const previous = this.world;
        this.world = world;
        this.previousHero = undefined;
        this.spawn = safeSpawn(world, { x: this.spawn.x * world.width / previous.width, y: this.spawn.y * world.height / previous.height });
        this.exit = placeDirectedExit(world, this.spawn, this.exitDirection);
        const settled = [];
        for (const enemy of this.enemies) {
            if (!enemy.alive)
                continue;
            const p = findEnemySpawn(world, { x: enemy.x * world.width / previous.width, y: enemy.y * world.height / previous.height }, enemy.radius, this.spawn, settled);
            enemy.x = p.x;
            enemy.y = p.y;
            settled.push(enemy);
        }
        // Never preserve unseen, off-camera hostile projectiles across camera changes.
        this.projectiles.length = 0;
        this.lightning.length = 0;
    }
    get snapshot() {
        const boss = this.room === 'warden' ? this.enemies[0] : undefined;
        return { room: this.room, phase: this.state, wave: this.wave, kills: this.kills, bossDefeated: this.bossDefeated,
            bossPhase: boss?.phase ?? 0, bossId: boss?.bossId, enemies: this.enemies, projectiles: this.projectiles, shots: this.shots };
    }
    exportSave() {
        return { phase: this.state, wave: this.wave, kills: this.kills, cursor: this.bossCursor,
            bossDefeated: this.bossDefeated, enemies: this.enemies.map(enemy => ({ ...enemy,
                ...(enemy.elements ? { elements: structuredClone(enemy.elements) } : {}) })) };
    }
    /** Resize saved coordinates if a reader has a different gameplay viewport. */
    restore(save, previousSize) {
        const scaleX = this.world.width / previousSize.x, scaleY = this.world.height / previousSize.y;
        const enemies = save.enemies.map(enemy => {
            const point = { x: enemy.x * scaleX, y: enemy.y * scaleY };
            const legal = enemy.alive ? safeSpawn(this.world, point, enemy.radius) : point;
            const bossCast = enemy.bossCast && this.boss?.phases.flatMap(phase => phase.attacks).find(attack => attack.id === enemy.bossCast?.id);
            return { ...enemy, ...legal, bossCast, ...(enemy.elements ? { elements: structuredClone(enemy.elements) } : {}) };
        });
        this.state = save.phase;
        this.wave = save.wave;
        this.kills = save.kills;
        this.bossCursor = save.cursor;
        this.bossDefeated = save.bossDefeated;
        this.previousHero = undefined;
        this.enemies.splice(0, this.enemies.length, ...enemies);
        this.projectiles.length = 0;
        this.lightning.length = 0;
    }
    spawnWave(wave) {
        this.wave = wave;
        const kinds = this.plan?.waves[wave - 1] ?? (wave === 1 ? ['draugr', 'wisp', 'archer'] : ['charger', 'sentinel', 'shade']);
        const fractions = [.36, .61, .79];
        const rank = wave === this.plan?.waves.length ? this.plan.rank : undefined;
        const mobileRankIndex = kinds.findIndex(id => isDepthEnemy(id) && DEPTH_ENEMIES[id].family !== 'sentinel');
        const rankedIndex = mobileRankIndex >= 0 ? mobileRankIndex : kinds.findIndex(isDepthEnemy);
        for (const [i, id] of kinds.entries()) {
            const variant = isDepthEnemy(id) ? id : undefined;
            const definition = variant ? DEPTH_ENEMIES[variant] : undefined;
            const kind = definition?.family ?? id;
            const preferred = { x: this.world.width * fractions[i], y: this.world.minY + (this.world.maxY - this.world.minY) * (i === 1 ? .71 : .32) };
            const p = findEnemySpawn(this.world, preferred, definition?.radius ?? ENEMY_RADII[kind], this.spawn, this.enemies);
            const enemyId = `${this.plan?.id || 'crypt'}-${id}-${wave}-${i}`;
            const enemy = variant ? depthEnemyOf(enemyId, variant, p) : enemyOf(enemyId, kind, p);
            if (this.plan) {
                enemy.hp += this.plan.strength - 1;
                enemy.maxHp = enemy.hp;
                enemy.cooldown = Math.max(.5, 1.1 - (this.plan.strength - 1) * .13);
            }
            if (rank && i === rankedIndex) {
                enemy.rank = rank;
                enemy.hp = Math.ceil(enemy.hp * ENEMY_RANKS[rank].health);
                enemy.maxHp = enemy.hp;
                enemy.cooldown *= ENEMY_RANKS[rank].cooldown;
            }
            this.enemies.push(enemy);
        }
    }
    /** A path is calculated from the current player, not from an ungrounded room marker. */
    pathToExit(hero) { return walkableRoute(this.world, hero, this.exit); }
    /** Hero Soulbolts apply real damage via the shared v0.06 projectile pipeline. */
    hitAt(p, boltRadius, damage, impactDirection, infusions = [], ignored) {
        if (this.state !== 'locked')
            return null;
        for (const e of this.enemies) {
            if (!e.alive || ignored?.has(e.id) || e.state === 'hidden' || MAG(e, p) > e.radius + boltRadius)
                continue;
            this.infusedHit(e, damage + spendSpectralMark(e.elements), impactDirection, infusions);
            return e.id;
        }
        return null;
    }
    infusedHit(enemy, damage, dir, infusions) {
        if (!infusions.length) {
            this.damageEnemy(enemy, damage, dir);
            return;
        }
        const state = enemy.elements ??= createElementalState();
        const reaction = applyInfusions(state, infusions, enemy.variant ?? enemy.bossId ?? enemy.kind, enemy.kind === 'warden');
        this.damageEnemy(enemy, damage + reaction.reactionDamage, dir);
        if (reaction.arc)
            this.arcLightning(enemy);
    }
    arcLightning(origin) {
        const neighbors = this.enemies.filter(enemy => enemy !== origin && enemy.alive && enemy.state !== 'hidden' &&
            withinRuneBlast(this.world, origin, enemy, 76)).sort((a, b) => MAG(a, origin) - MAG(b, origin));
        for (const neighbor of neighbors.slice(0, 2)) {
            if (this.lightning.length < 16)
                this.lightning.push({
                    from: { x: origin.x, y: origin.y }, to: { x: neighbor.x, y: neighbor.y }, remaining: .17
                });
            this.damageEnemy(neighbor, 1.15, { x: 0, y: 0 });
        }
    }
    /** A bomb damages each visible enemy once, using the same death/phase pipeline as Soulbolts. */
    blast(origin) { return this.damageArea(origin, RUNE_BOMB_RADIUS, RUNE_BOMB_DAMAGE); }
    cursePulse(origin, charges) { return this.damageArea(origin, CURSE_PULSE_RADIUS, 2 * charges); }
    shockwave(origin, radius, damage, infusions = []) {
        return this.damageArea(origin, radius, damage, infusions);
    }
    rotBurst(origin, charges) { return this.damageArea(origin, 85, 1, [{ element: 'poison', stacks: Math.min(3, charges * 2) }]); }
    scorchWake(origin) { return this.damageArea(origin, EMBER_WAKE_RADIUS, 1.25, [{ element: 'fire', stacks: 1 }]); }
    damageArea(origin, radius, damage, infusions = []) {
        if (this.state !== 'locked')
            return 0;
        let hit = 0;
        for (const enemy of this.enemies) {
            if (!enemy.alive || enemy.state === 'hidden' || !withinRuneBlast(this.world, origin, enemy, radius))
                continue;
            this.infusedHit(enemy, damage, norm(enemy.x - origin.x, enemy.y - origin.y), infusions);
            hit++;
        }
        return hit;
    }
    damageEnemy(e, damage, impactDirection) {
        if (e.variant && e.state === 'warning' && DEPTH_ENEMIES[e.variant].action === 'ward' &&
            impactDirection.x * e.dx + impactDirection.y * e.dy < -.35)
            damage *= .4;
        e.hp = Math.max(0, e.hp - damage);
        e.flash = .14;
        if (e.kind === 'warden' && this.boss) {
            const phase = bossPhaseAt(e.hp / e.maxHp, this.boss);
            if (phase !== e.phase) {
                e.phase = phase;
                e.cooldown = .35;
                this.bossCursor = 0;
            }
        }
        if (e.hp === 0) {
            e.alive = false;
            e.elements = undefined;
            this.kills++;
            if (e.kind === 'warden') {
                this.bossDefeated = true;
                this.projectiles.length = 0;
                this.state = 'gate';
            }
        }
        else {
            if (e.kind !== 'warden' && e.kind !== 'sentinel') {
                const force = 75 * (e.rank ? ENEMY_RANKS[e.rank].knockback : 1);
                const pushed = moveCircle(this.world, { x: e.x, y: e.y }, { x: impactDirection.x * force, y: impactDirection.y * force }, .065, e.radius);
                if (isPositionFree(this.world, pushed, e.radius)) {
                    e.x = pushed.x;
                    e.y = pushed.y;
                }
            }
            const definition = e.variant ? DEPTH_ENEMIES[e.variant] : undefined;
            if (definition?.action === 'counter' && e.state === 'idle' && e.cooldown === 0) {
                const aim = this.aim(e, this.previousHero ?? this.spawn);
                e.state = 'warning';
                e.windup = definition.windup;
                e.dx = aim.x;
                e.dy = aim.y;
            }
        }
    }
    move(e, dir, speed, dt) {
        speed *= elementalSpeed(e.elements);
        const p = moveCircle(this.world, e, { x: dir.x * speed, y: dir.y * speed }, dt, e.radius);
        if (isPositionFree(this.world, p, e.radius)) {
            const advance = Math.hypot(p.x - e.x, p.y - e.y);
            if (advance > 0.001) {
                e.stride = (e.stride ?? 0) + advance;
                e.stepping = true;
            }
            e.x = p.x;
            e.y = p.y;
        }
    }
    shoot(e, direction, speed = 115, damage = 1) {
        if (this.projectiles.length >= 90)
            return;
        const dir = norm(direction.x, direction.y);
        const origin = { x: e.x + dir.x * (e.radius + 5), y: e.y + dir.y * (e.radius + 5) };
        if (!isPositionFree(this.world, origin, 3))
            return;
        this.projectiles.push({ id: ++this.lastId, x: origin.x, y: origin.y, dx: dir.x, dy: dir.y, speed, radius: 3.4, damage, life: 2.8 });
        this.shots++;
        e.attackCount++;
    }
    aim(e, hero) { return norm(hero.x - e.x, hero.y - e.y); }
    chase(e, hero, speed, dt) {
        if (!this.authoredScenery) {
            this.move(e, this.aim(e, hero), speed, dt);
            return;
        }
        let path = this.chasePaths.get(e);
        if (!path || e.time >= path.expires) {
            const slices = Math.ceil(MAG(e, hero) / 6);
            let blocked = false;
            for (let i = 1; i <= slices && !blocked; i++) {
                const q = i / slices;
                blocked = !isPositionFree(this.world, { x: e.x + (hero.x - e.x) * q, y: e.y + (hero.y - e.y) * q }, e.radius);
            }
            const points = blocked ? walkableRoute(this.world, e, hero, e.radius) : [];
            path = { points, next: 0, expires: e.time + .65 };
            this.chasePaths.set(e, path);
        }
        while (path.next < path.points.length && MAG(e, path.points[path.next]) <= 2.5)
            path.next++;
        this.move(e, this.aim(e, path.points[path.next] ?? hero), speed, dt);
    }
    depthVolley(enemy, definition) {
        const heading = Math.atan2(enemy.dy, enemy.dx);
        for (const offset of depthShotOffsets(definition, enemy.variantUses)) {
            const angle = heading + offset;
            this.shoot(enemy, { x: Math.cos(angle), y: Math.sin(angle) }, definition.shotSpeed, definition.shotDamage ?? 1);
        }
    }
    spawnReinforcement(parent, hero, index, variant) {
        const reserved = this.plan?.waves.slice(this.wave).reduce((count, wave) => count + wave.length, 0) ?? 0;
        if (this.enemies.length >= MAX_ENCOUNTER_ENEMIES - reserved)
            return;
        const radius = variant ? DEPTH_ENEMIES[variant].radius : ENEMY_RADII.draugr;
        const preferred = { x: parent.x + (index === 1 ? 23 : -23), y: parent.y + 35 };
        try {
            const spawn = findEnemySpawn(this.world, preferred, radius, hero, this.enemies);
            const id = `${parent.id}-${variant ?? 'thrall'}-${index}`;
            this.enemies.push(variant ? depthEnemyOf(id, variant, spawn) : enemyOf(id, 'draugr', spawn));
        }
        catch { /* The chamber may have no legal reinforcement tile. */ }
    }
    releaseDepthAttack(enemy, hero, definition) {
        if (definition.action === 'dash') {
            enemy.state = 'charge';
            enemy.windup = ASH_DASH.duration;
            return;
        }
        if (definition.action === 'heal') {
            const ally = this.enemies.find(other => other !== enemy && other.alive && other.hp < other.maxHp && MAG(enemy, other) < 104);
            if (ally)
                ally.hp = Math.min(ally.maxHp, ally.hp + (definition.healing ?? 2));
        }
        if (definition.action === 'summon' && !enemy.variantUses) {
            this.spawnReinforcement(enemy, hero, 0, isDepthEnemy(definition.summon) ? definition.summon : undefined);
            enemy.variantUses = 1;
        }
        if (definition.action === 'blink' && (enemy.variantUses ?? 0) % (definition.blinkCycle ?? 2) === 0) {
            try {
                const spawn = findEnemySpawn(this.world, { x: hero.x - enemy.dy * 52, y: hero.y + enemy.dx * 52 }, enemy.radius, hero, this.enemies);
                enemy.x = spawn.x;
                enemy.y = spawn.y;
            }
            catch { /* Keep the previous position if there is no fair destination. */ }
            enemy.variantUses = (enemy.variantUses ?? 0) + 1;
            enemy.state = 'recover';
            enemy.windup = .23;
            return;
        }
        if (definition.action === 'blink')
            enemy.variantUses = (enemy.variantUses ?? 0) + 1;
        this.depthVolley(enemy, definition);
        if (definition.action === 'echo' && !enemy.variantUses) {
            enemy.variantUses = 1;
            enemy.windup = .36;
            return;
        }
        if (definition.action === 'sweep' && (enemy.variantUses ?? 0) < 2) {
            enemy.variantUses = (enemy.variantUses ?? 0) + 1;
            enemy.windup = .31;
            return;
        }
        if (definition.action === 'echo' || definition.action === 'sweep')
            enemy.variantUses = 0;
        enemy.state = 'recover';
        enemy.windup = .26;
    }
    stepDepthEnemy(enemy, hero, toward, velocity, dt) {
        const definition = DEPTH_ENEMIES[enemy.variant];
        const rank = enemy.rank ? ENEMY_RANKS[enemy.rank] : undefined;
        const speed = definition.speed * (rank?.moveSpeed ?? 1);
        const distance = MAG(enemy, hero);
        if (enemy.state === 'idle') {
            if (definition.movement === 'chase')
                this.chase(enemy, hero, speed, dt);
            else if (definition.movement === 'retreat' && distance < (definition.retreatDistance ?? 81))
                this.move(enemy, { x: -toward.x, y: -toward.y }, speed, dt);
            else if (definition.movement === 'orbit') {
                const pull = distance > 86 ? .46 : distance < 50 ? -.54 : 0;
                const orbit = definition.orbitDirection ?? 1;
                this.move(enemy, norm(-toward.y * orbit + toward.x * pull, toward.x * orbit + toward.y * pull), speed, dt);
            }
            if (enemy.cooldown === 0 && definition.action !== 'contact' && definition.action !== 'counter' && (definition.action !== 'dash' || distance < 145)) {
                const aim = definition.action === 'predict' ? predictiveAim(enemy, hero, velocity, definition.shotSpeed) : this.aim(enemy, hero);
                enemy.state = 'warning';
                enemy.windup = definition.windup;
                enemy.dx = aim.x;
                enemy.dy = aim.y;
                if (definition.repeatDash)
                    enemy.variantUses = 0;
            }
        }
        else if (enemy.state === 'warning') {
            enemy.windup -= dt;
            if (enemy.windup <= 0)
                this.releaseDepthAttack(enemy, hero, definition);
        }
        else if (enemy.state === 'charge') {
            this.move(enemy, { x: enemy.dx, y: enemy.dy }, (definition.dashSpeed ?? ASH_DASH.speed) * (rank?.moveSpeed ?? 1), dt);
            enemy.windup -= dt;
            if (enemy.windup <= 0) {
                if (definition.repeatDash && !enemy.variantUses) {
                    const attack = this.aim(enemy, hero);
                    enemy.dx = attack.x;
                    enemy.dy = attack.y;
                    enemy.state = 'warning';
                    enemy.windup = .58;
                    enemy.variantUses = 1;
                }
                else {
                    this.depthVolley(enemy, definition);
                    enemy.state = 'recover';
                    enemy.windup = .31;
                }
            }
        }
        else if (enemy.state === 'recover') {
            enemy.windup -= dt;
            if (enemy.windup <= 0) {
                enemy.state = 'idle';
                enemy.cooldown = definition.cooldown * (rank?.cooldown ?? 1);
            }
        }
    }
    stepBoss(e, hero, velocity, dt) {
        const phase = this.boss.phases[e.phase - 1];
        if (e.state === 'idle') {
            const distance = MAG(e, hero);
            const toward = this.aim(e, hero);
            if (phase.movement === 'orbit') {
                const pull = distance > 93 ? .56 : distance < 53 ? -.35 : 0;
                this.move(e, norm(-toward.y + toward.x * pull, toward.x + toward.y * pull), phase.speed, dt);
            }
            else if (phase.movement === 'retreat') {
                if (distance < 90)
                    this.move(e, { x: -toward.x, y: -toward.y }, phase.speed, dt);
            }
            else if (distance > 58)
                this.move(e, toward, phase.speed, dt);
            if (e.cooldown === 0) {
                const attack = phase.attacks[this.bossCursor++ % phase.attacks.length];
                const heading = attack.aim === 'room' ? { x: 1, y: 0 } : attack.aim === 'lead' ?
                    predictiveAim(e, hero, velocity, attack.shots[0].speed) : this.aim(e, hero);
                e.dx = heading.x;
                e.dy = heading.y;
                e.bossCast = attack;
                e.bossBurst = false;
                e.windup = attack.windup;
                e.state = 'warning';
            }
            return;
        }
        e.windup -= dt;
        if (e.windup > 0)
            return;
        const attack = e.bossCast ?? phase.attacks[0];
        if (e.state === 'warning') {
            const base = Math.atan2(e.dy, e.dx);
            for (const shot of bossVolley(attack, e.bossBurst)) {
                const angle = base + shot.offset;
                this.shoot(e, { x: Math.cos(angle), y: Math.sin(angle) }, shot.speed, shot.damage);
            }
            if (attack.followup && !e.bossBurst) {
                if (attack.followup.reaim) {
                    const heading = predictiveAim(e, hero, velocity, attack.followup.shots[0].speed);
                    e.dx = heading.x;
                    e.dy = heading.y;
                }
                e.bossBurst = true;
                e.windup = attack.followup.delay;
                return;
            }
            e.bossBurst = false;
            e.state = 'recover';
            e.windup = attack.recovery;
        }
        else if (e.state === 'recover') {
            e.state = 'idle';
            e.cooldown = attack.cooldown;
            e.bossCast = undefined;
        }
    }
    /** Simulate one fixed tick. Damage is never applied in telegraph state. */
    step(dt, hero, health, defend, allies = []) {
        if (!Number.isFinite(dt) || dt <= 0 || dt > DT_LIMIT)
            throw new RangeError('Hostile simulation requires bounded fixed steps');
        for (let i = this.lightning.length - 1; i >= 0; i--) {
            const trace = this.lightning[i];
            trace.remaining -= dt;
            if (trace.remaining <= 0)
                this.lightning.splice(i, 1);
        }
        if (health.state.dead || this.state !== 'locked')
            return;
        const velocity = this.previousHero ? { x: (hero.x - this.previousHero.x) / dt, y: (hero.y - this.previousHero.y) / dt } : { x: 0, y: 0 };
        this.previousHero = { ...hero };
        const leader = { point: hero, health, velocity, defend };
        const party = [leader, ...allies];
        const living = () => party.filter(player => !player.health.state.dead);
        const nearest = (point, players) => players.reduce((best, player) => !best || MAG(point, player.point) < MAG(point, best.point) ? player : best, undefined);
        for (const enemy of this.enemies) {
            if (enemy.alive || enemy.variantUses || !enemy.variant || DEPTH_ENEMIES[enemy.variant].action !== 'split')
                continue;
            enemy.variantUses = 1;
            this.spawnReinforcement(enemy, hero, 0, 'husk-shard');
            this.spawnReinforcement(enemy, hero, 1, 'husk-shard');
        }
        for (const e of this.enemies) {
            if (!e.alive)
                continue;
            if (e.elements) {
                const damage = tickElements(e.elements, dt, e.stepping ?? false);
                if (damage)
                    this.damageEnemy(e, damage, { x: 0, y: 0 });
                if (!e.alive)
                    continue;
                if (isCharmed(e.elements)) {
                    if (e.state === 'warning' || e.state === 'charge') {
                        e.state = 'idle';
                        e.windup = 0;
                        e.cooldown = Math.max(e.cooldown, .35);
                        if (e.variant && DEPTH_ENEMIES[e.variant].action === 'echo')
                            e.variantUses = 0;
                    }
                    e.stepping = false;
                    continue;
                }
                if (e.elements.reactionCooldown === 0 && Object.keys(e.elements.effects).length === 0)
                    e.elements = undefined;
            }
            e.stepping = false;
            e.time += dt;
            e.flash = Math.max(0, e.flash - dt);
            e.cooldown = Math.max(0, e.cooldown - dt);
            const target = allies.length ? nearest(e, living()) : leader;
            if (!target)
                return;
            const { point: hero } = target;
            const targetVelocity = target.velocity ?? { x: 0, y: 0 };
            const distance = MAG(e, hero), toward = this.aim(e, hero);
            if (e.variant)
                this.stepDepthEnemy(e, hero, toward, targetVelocity, dt);
            else if (e.kind === 'draugr') {
                this.chase(e, hero, ENEMY_SPEED.draugr, dt);
            }
            else if (e.kind === 'wisp') {
                const tangent = { x: -toward.y, y: toward.x };
                const dir = norm(tangent.x * .77 + toward.x * (distance > 78 ? .46 : distance < 52 ? -.55 : 0), tangent.y * .77 + toward.y * (distance > 78 ? .46 : distance < 52 ? -.55 : 0));
                this.move(e, dir, ENEMY_SPEED.wisp, dt);
                if (e.state === 'idle' && e.cooldown === 0) {
                    e.state = 'warning';
                    e.windup = .52;
                }
                else if (e.state === 'warning') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        this.shoot(e, toward, 100);
                        e.state = 'idle';
                        e.cooldown = 2.1;
                    }
                }
            }
            else if (e.kind === 'archer') {
                if (e.state === 'idle' && e.cooldown === 0) {
                    e.state = 'warning';
                    e.windup = .70;
                    e.dx = toward.x;
                    e.dy = toward.y;
                }
                else if (e.state === 'warning') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        this.shoot(e, { x: e.dx, y: e.dy }, 155);
                        e.state = 'idle';
                        e.cooldown = 1.6;
                    }
                }
                else if (distance < 86)
                    this.move(e, { x: -toward.x, y: -toward.y }, ENEMY_SPEED.archer, dt);
            }
            else if (e.kind === 'charger') {
                if (e.state === 'idle') {
                    if (e.cooldown === 0) {
                        e.state = 'warning';
                        e.windup = .8;
                        e.dx = toward.x;
                        e.dy = toward.y;
                    }
                    else
                        this.chase(e, hero, 22, dt);
                }
                else if (e.state === 'warning') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        e.state = 'charge';
                        e.windup = CHARGER_DASH_DURATION;
                    }
                }
                else if (e.state === 'charge') {
                    this.move(e, { x: e.dx, y: e.dy }, CHARGER_DASH_SPEED, dt);
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        e.state = 'recover';
                        e.windup = .65;
                    }
                }
                else if (e.state === 'recover') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        e.state = 'idle';
                        e.cooldown = 1.0;
                    }
                }
            }
            else if (e.kind === 'sentinel') {
                if (e.state === 'idle' && e.cooldown === 0) {
                    e.state = 'warning';
                    e.windup = .90;
                }
                else if (e.state === 'warning') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        for (let a = 0; a < 6; a++)
                            this.shoot(e, sentinelShotVector(a, e.attackCount), 90);
                        e.state = 'idle';
                        e.cooldown = 2.7;
                    }
                }
            }
            else if (e.kind === 'shade') {
                if (e.state === 'idle' && e.cooldown === 0) {
                    e.state = 'warning';
                    e.windup = .65;
                }
                else if (e.state === 'warning') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        e.state = 'hidden';
                        e.windup = .40;
                    }
                }
                else if (e.state === 'hidden') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        const p = findEnemySpawn(this.world, { x: hero.x + 38, y: hero.y + 18 }, e.radius, hero, []);
                        e.x = p.x;
                        e.y = p.y;
                        e.state = 'recover';
                        e.windup = .32;
                    }
                }
                else if (e.state === 'recover') {
                    e.windup -= dt;
                    if (e.windup <= 0) {
                        e.state = 'idle';
                        e.cooldown = 2.1;
                    }
                }
            }
            else if (e.kind === 'warden' && this.boss) {
                this.stepBoss(e, hero, targetVelocity, dt);
            }
            const contact = allies.length ? nearest(e, living()) : leader;
            if (e.state !== 'hidden' && contact && MAG(e, contact.point) < e.radius + HERO_RADIUS - 2) {
                const definition = e.variant ? DEPTH_ENEMIES[e.variant] : undefined;
                const hit = contact.defend?.(e) ? contact.health.guard() : contact.health.hurt(e.kind === 'warden' ? 2 : definition?.contactDamage ?? 1, `enemy:${e.variant ?? e.kind}`);
                if ((hit === 'hurt' || hit === 'dead') && definition?.action === 'drain')
                    e.hp = Math.min(e.maxHp, e.hp + (definition.healing ?? 2));
            }
            if (!allies.length && health.state.dead)
                return;
        }
        // Sweep each hostile projectile in small slices to prevent tunneling or hidden hits.
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const b = this.projectiles[i];
            b.life -= dt;
            let exhausted = b.life <= 0;
            const travel = b.speed * dt, steps = Math.ceil(travel / 2.5);
            for (let j = 0; j < steps && !exhausted; j++) {
                const next = { x: b.x + b.dx * travel / steps, y: b.y + b.dy * travel / steps };
                if (!isPositionFree(this.world, next, b.radius)) {
                    exhausted = true;
                    break;
                }
                b.x = next.x;
                b.y = next.y;
                const hit = allies.length ? nearest(b, living()) : leader;
                if (hit && MAG(b, hit.point) <= b.radius + HERO_RADIUS - 1) {
                    const source = { x: b.x - b.dx * 6, y: b.y - b.dy * 6 };
                    if (hit.defend?.(source, b.damage))
                        hit.health.guard();
                    else
                        hit.health.hurt(b.damage, `soulshot:${this.room}`);
                    exhausted = true;
                    break;
                }
            }
            if (exhausted)
                this.projectiles.splice(i, 1);
        }
        if (!allies.length ? health.state.dead : !living().length)
            return;
        if (this.room === 'crypt' && this.enemies.every(e => !e.alive)) {
            if (this.wave < (this.plan?.waves.length || 2)) {
                this.projectiles.length = 0;
                this.spawnWave(this.wave + 1);
            }
            else {
                this.state = 'gate';
                this.projectiles.length = 0;
            }
        }
    }
    /** Doorway accepts movement only when every required enemy is defeated. */
    canLeave(hero) { return this.state === 'gate' && MAG(hero, this.exit) < 19; }
}
