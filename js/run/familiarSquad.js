import { FAMILIARS, FAMILIAR_IDS, familiarDefinition } from '../content/familiars.js';
import { withinRuneBlast } from '../combat/runeBomb.js';
import { isPositionFree } from '../physics/world.js';
export function validFamiliarSave(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return false;
    return Object.entries(value).every(([id, remaining]) => Object.hasOwn(FAMILIARS, id) && typeof remaining === 'number' && Number.isFinite(remaining) &&
        remaining >= 0 && remaining <= FAMILIARS[id].interval);
}
export class FamiliarSquad {
    poses = [];
    get visible() { return this.poses; }
    sync(ids, hero) {
        this.poses = FAMILIAR_IDS.filter(id => ids.includes(id)).map(id => this.poses.find(pose => pose.id === id) ?? { id, point: { ...hero }, cooldown: 0, flash: 0 });
    }
    step(dt, hero, world, encounter) {
        for (const pose of this.poses) {
            const terms = familiarDefinition(pose.id);
            pose.flash = Math.max(0, pose.flash - dt);
            pose.cooldown = Math.max(0, pose.cooldown - dt);
            const [dx, dy] = terms.offset;
            const wanted = { x: hero.x + dx, y: hero.y + dy };
            pose.point = isPositionFree(world, wanted, 3) ? wanted : hero;
            if (pose.cooldown > 0 || encounter?.snapshot.phase !== 'locked')
                continue;
            const candidates = encounter.enemies.flatMap(enemy => {
                if (!enemy.alive || enemy.state === 'hidden')
                    return [];
                const length = Math.hypot(enemy.x - pose.point.x, enemy.y - pose.point.y);
                if (length >= terms.range || !withinRuneBlast(world, pose.point, enemy, terms.range))
                    return [];
                const score = terms.hunt === 'wounded' ? enemy.hp / enemy.maxHp : terms.hunt === 'strong' ? -enemy.maxHp :
                    terms.hunt === 'distant' ? -length : length;
                return [{ enemy, score }];
            }).sort((left, right) => left.score - right.score);
            const struck = new Set();
            for (const { enemy } of candidates.slice(0, terms.cleave ?? 1)) {
                const dx = enemy.x - pose.point.x, dy = enemy.y - pose.point.y, distance = Math.hypot(dx, dy) || 1;
                const push = terms.push ? { x: dx / distance, y: dy / distance } : { x: 0, y: 0 };
                const id = encounter.hitAt(enemy, 0, terms.damage, push, [terms.infusion], struck);
                if (!id)
                    continue;
                struck.add(id);
                pose.strike = { x: enemy.x, y: enemy.y };
            }
            if (struck.size) {
                pose.cooldown = terms.interval;
                pose.flash = .25;
            }
        }
    }
    save() { return Object.fromEntries(this.poses.map(pose => [pose.id, pose.cooldown])); }
    restore(saved) {
        for (const pose of this.poses) {
            pose.cooldown = saved?.[pose.id] ?? 0;
            pose.flash = 0;
            pose.strike = undefined;
        }
    }
}
