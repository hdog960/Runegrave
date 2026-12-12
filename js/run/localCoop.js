import { SoulboltCombat } from '../combat/soulbolts.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { HostileEncounter } from '../enemies/encounters.js';
import { HERO_RADIUS, moveCircle, safeSpawn } from '../physics/world.js';
import { createFirstSoulRoute } from './firstSoul.js';
import { createHeroSystems } from './heroSystems.js';
import { makeChamberWorld } from './roomGeometry.js';
export const COOP_HEROES = ['wayfarer', 'eira', 'skadi', 'brynja'];
export const COOP_LIMIT = 4;
export const COOP_HEALING_PRICE = 5;
export const COOP_REVIVAL_PRICE = 6;
const COOP_ARENAS = ['twin-plinths', 'split-vault', 'great-hearth', 'ring-of-witnesses'];
const ZERO = { x: 0, y: 0 };
export class LocalCoop {
    seed;
    players;
    roomIndex = 0;
    fight;
    arena = makeChamberWorld(COOP_ARENAS[0]);
    status = 'combat';
    relic;
    purse = 0;
    route;
    message = 'Clear the chamber together.';
    constructor(seed, heroes) {
        this.seed = seed;
        if (heroes.length < 2 || heroes.length > COOP_LIMIT)
            throw new RangeError('Choose two to four local heroes');
        this.route = createFirstSoulRoute(seed).slice(0, COOP_ARENAS.length - 1);
        this.players = heroes.map(hero => ({
            ...createHeroSystems(hero, true), hero, point: ZERO, aim: { x: 1, y: 0 }, move: ZERO, velocity: ZERO, firing: false,
            combat: new SoulboltCombat(this.arena, ZERO, false)
        }));
        this.fight = this.openRoom();
    }
    get world() { return this.arena; }
    get encounter() { return this.fight; }
    get room() { return this.roomIndex + 1; }
    get roomCount() { return COOP_ARENAS.length; }
    get phase() { return this.status; }
    get silver() { return this.purse; }
    get prize() { return this.relic; }
    get prizePoint() { return { x: this.arena.width * .5, y: (this.arena.minY + this.arena.maxY) / 2 }; }
    get door() { return this.fight.exit; }
    bind(player) {
        player.combat.setProfile(player.inventory.profile());
        player.combat.setInfusions(player.inventory.infusions());
        player.combat.setProjectileRules(player.inventory.projectileRules());
    }
    openRoom() {
        this.arena = makeChamberWorld(COOP_ARENAS[this.roomIndex]);
        const room = this.route[this.roomIndex], level = room ? 'crypt' : 'warden';
        const primary = safeSpawn(this.arena, { x: this.arena.width * .23, y: (this.arena.minY + this.arena.maxY) / 2 });
        const size = this.players.length;
        const waves = room?.waves.map(wave => {
            const extra = ['draugr', 'wisp'];
            return [...wave, ...extra.slice(0, Math.min(size - 1, 3 - wave.length))];
        });
        if (waves && waves.length < 3 && size >= 3)
            waves.push(size === 4 ? ['charger', 'wisp', 'archer'] : ['draugr', 'archer']);
        const plan = room && waves ? { id: `coop-${room.id}`, strength: Math.min(4, room.strength + size - 1), waves } : undefined;
        const encounter = new HostileEncounter(this.arena, level, primary, plan, 'east');
        if (!room) {
            const boss = encounter.enemies[0];
            boss.maxHp = Math.round(boss.maxHp * (1 + (this.players.length - 1) * .4));
            boss.hp = boss.maxHp;
        }
        this.players.forEach((player, index) => {
            player.point = safeSpawn(this.arena, { x: primary.x - 17 * Math.floor(index / 2), y: primary.y + ((index % 2) * 2 - 1) * (13 + Math.floor(index / 2) * 10) });
            player.move = ZERO;
            player.velocity = ZERO;
            player.firing = false;
            player.tactics.roomStarted();
            player.combat = new SoulboltCombat(this.arena, player.point, false);
            this.bind(player);
            player.combat.setHostileHitHandler((at, radius, damage, direction, infusions, ignored) => encounter.hitAt(at, radius, damage, direction, infusions, ignored), () => encounter.enemies);
        });
        return encounter;
    }
    use(seat) {
        const player = this.players[seat];
        if (!player || player.health.state.dead || this.status !== 'gate')
            return false;
        const downed = this.players.find(other => other.health.state.dead &&
            Math.hypot(other.point.x - player.point.x, other.point.y - player.point.y) <= 33);
        if (downed) {
            if (this.purse < COOP_REVIVAL_PRICE) {
                this.message = `Revival needs ${COOP_REVIVAL_PRICE} shared silver.`;
                return false;
            }
            if (!downed.health.revive(4))
                return false;
            this.purse -= COOP_REVIVAL_PRICE;
            this.message = `${downed.definition.short} rose with shared silver.`;
            return true;
        }
        if (this.relic && Math.hypot(player.point.x - this.prizePoint.x, player.point.y - this.prizePoint.y) <= 38) {
            if (!player.inventory.acquire(this.relic, player.health))
                return false;
            this.message = `${player.definition.short} bound ${RELIC_REGISTRY.require(this.relic).name}.`;
            this.relic = undefined;
            this.bind(player);
            return true;
        }
        if (this.purse < COOP_HEALING_PRICE || !player.health.canHeal || !player.health.heal(2))
            return false;
        this.purse -= COOP_HEALING_PRICE;
        this.message = `${player.definition.short} drew healing from the shared purse.`;
        return true;
    }
    gift(seat) {
        const player = this.players[seat], id = player?.inventory.state.relics.at(-1);
        if (!id || !player || player.health.state.dead || this.status !== 'gate')
            return false;
        const recipient = this.players.filter(other => other !== player && !other.health.state.dead && other.inventory.canAcquire(id))
            .map(other => ({ other, distance: Math.hypot(other.point.x - player.point.x, other.point.y - player.point.y) }))
            .filter(({ distance }) => distance <= 35).sort((a, b) => a.distance - b.distance)[0]?.other;
        if (!recipient || !player.inventory.giveRelic(id, recipient.inventory))
            return false;
        this.bind(player);
        this.bind(recipient);
        this.message = `${recipient.definition.short} received ${RELIC_REGISTRY.require(id).name}.`;
        return true;
    }
    step(dt, inputs) {
        if (this.status === 'defeat' || this.status === 'victory')
            return;
        const targets = [];
        this.players.forEach((player, index) => {
            if (player.health.state.dead)
                return;
            const input = inputs[index];
            if (!input)
                return;
            const { point: before } = player;
            player.move = input.move;
            player.firing = input.firing;
            if (Math.hypot(input.aim.x, input.aim.y) > .05)
                player.aim = input.aim;
            player.point = moveCircle(this.arena, before, { x: input.move.x * player.definition.speed, y: input.move.y * player.definition.speed }, dt, HERO_RADIUS);
            player.velocity = { x: (player.point.x - before.x) / dt, y: (player.point.y - before.y) / dt };
            const moving = Math.hypot(player.velocity.x, player.velocity.y) > 4;
            player.tactics.step(dt, moving);
            player.health.step(dt);
            player.combat.update(dt, player.point, player.aim, player.firing, player.tactics.boost(moving));
            targets.push({ point: player.point, health: player.health, velocity: player.velocity,
                defend: player.hero === 'brynja' ? source => player.health.state.grace === 0 && player.tactics.guard(player.point, player.aim, source, player.firing) : undefined });
        });
        if (!targets.length) {
            this.status = 'defeat';
            this.message = 'The party has fallen.';
            return;
        }
        if (this.status === 'combat') {
            const [leader, ...allies] = targets;
            this.fight.step(dt, leader.point, leader.health, leader.defend, allies);
            if (targets.every(target => target.health.state.dead)) {
                this.status = 'defeat';
                this.message = 'The party has fallen.';
                return;
            }
            if (this.fight.snapshot.phase === 'gate') {
                if (this.roomIndex === this.route.length) {
                    this.status = 'victory';
                    this.message = 'The party defeated the Rootbound Warden.';
                    return;
                }
                this.status = 'gate';
                this.purse += 4 + this.players.length;
                this.relic = RELIC_REGISTRY.forPool('first-soul').find(relic => this.players.every(player => !player.inventory.has(relic.id)))?.id;
                this.players.forEach(player => { if (!player.health.state.dead) {
                    player.inventory.roomCleared(player.health);
                    player.tactics.roomCleared(player.health);
                } });
                this.message = 'Bind the relic or gather at the gate.';
            }
        }
        if (this.status === 'gate' && targets.filter(target => !target.health.state.dead).every(({ point }) => Math.hypot(this.door.x - point.x, this.door.y - point.y) <= 29)) {
            this.roomIndex++;
            this.status = 'combat';
            this.relic = undefined;
            this.fight = this.openRoom();
            this.message = 'Clear the chamber together.';
        }
    }
}
