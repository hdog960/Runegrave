import { paintDepthEnemy } from './deepEnemyArt.js';
import { paintAlternateBoss } from './bossArt.js';
import { drawRuneDoor } from '../scene/doorArt.js';
import { enemyVisualMotion, clampWarningLabel } from './visualMotion.js';
import { warningBeat, warningLabelY, drawWarningBeats } from './warningClarity.js';
import { paintHostileProjectiles } from './hostileProjectileArt.js';
import { paintHostileAtlas } from '../scene/pixelSpriteAtlas.js';
import { paintVitalRunePlaque } from '../scene/sagaVitalRunes.js';
import { paintThreatLane } from './attackLaneInk.js';
import { paintRitualWarning } from './ritualWarningInk.js';
import { paintSagaCastWards } from './sagaCastWards.js';
import { ELEMENT_RULES, ELEMENTS } from '../combat/elements.js';
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/** Each hostile has a concrete, behavior-specific tell, not an interchangeable flash. */
export const ENEMY_ATTACK_TELLS = Object.freeze({
    draugr: { label: 'CLAW', color: '#f5c78b' },
    wisp: { label: 'SPIRIT SHOT', color: '#9fe6f2' },
    archer: { label: 'AIMED SHOT', color: '#f3cb94' },
    charger: { label: 'CHARGE!', color: '#ffa47a' },
    sentinel: { label: 'RUNE VOLLEY', color: '#f5c27d' },
    shade: { label: 'BLINK', color: '#c6b2fa' },
    warden: { label: 'WARDEN STRIKE', color: '#f6a37b' }
});
function lineHead(g, x, y, dx, dy, color) {
    const nx = -dy, ny = dx;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - dx * 11 + nx * 5, y - dy * 11 + ny * 5);
    g.lineTo(x - dx * 11 - nx * 5, y - dy * 11 - ny * 5);
    g.closePath();
    g.fill();
}
function runeWarning(g, e, t, hero) {
    if (e.state !== 'warning')
        return;
    const tell = ENEMY_ATTACK_TELLS[e.kind];
    const imminent = warningBeat(e.windup) === 3;
    // The old generic flickering ring and four spinning dots are intentionally gone.
    // Seven original non-colour-only clan wards now frame the SAME genuine windup.
    const tf = g.getTransform();
    const worldWidth = tf.a > 0 ? (g.canvas.width - 2 * (tf.e || 0)) / tf.a : 420;
    const worldHeight = tf.d > 0 ? (g.canvas.height - 2 * (tf.f || 0)) / tf.d : 240;
    g.save();
    paintSagaCastWards(g, e, worldWidth, worldHeight);
    if (e.kind === 'charger' || e.kind === 'archer' || e.kind === 'warden') {
        paintThreatLane(g, e, worldWidth, worldHeight);
    }
    else if (e.kind === 'sentinel' || e.kind === 'wisp' || e.kind === 'shade') {
        paintRitualWarning(g, e, hero, worldWidth, worldHeight);
    }
    // Short, specific attack labels appear ONLY during windup, not as permanent text clutter.
    const text = tell.label, wide = Math.max(33, Math.ceil(text.length * 4.65) + 10);
    const yy = warningLabelY(e.y, e.radius, worldHeight, e.kind === 'warden');
    const labelX = clampWarningLabel(e.x, wide, worldWidth);
    g.fillStyle = '#09191dec';
    g.fillRect(Math.round(labelX - wide / 2), Math.round(yy - 13), wide, 19);
    g.strokeStyle = imminent ? '#ff856c' : tell.color;
    g.lineWidth = 1;
    g.strokeRect(Math.round(labelX - wide / 2), Math.round(yy - 13), wide, 19);
    g.fillStyle = imminent ? '#ffddd0' : '#fff1d5';
    g.font = 'bold 8px system-ui,sans-serif';
    g.textAlign = 'center';
    g.fillText(text, labelX, yy - 3);
    drawWarningBeats(g, labelX, yy, e.windup, imminent ? '#ff8f78' : tell.color);
    if (imminent) {
        g.fillStyle = '#ff8d70';
        g.beginPath();
        g.arc(e.x, e.y - e.radius - 4, 2.5, 0, Math.PI * 2);
        g.fill();
    }
    g.restore();
}
/** v0.09.21: coherent atlas ink, one authentic windup silhouette.
 * Historic stacked pose/armor painters remain independently unit-tested, but
 * no longer pile competing shapes over one enemy or cover the real tell.
 */
function sprite(g, e, t, reducedMotion = false) {
    const x = Math.round(e.x), y = Math.round(e.y);
    const motion = enemyVisualMotion(e, reducedMotion ? 0 : t);
    g.save();
    g.translate(x, y + motion.bob);
    g.scale(motion.facing, 1);
    if (motion.lean && !reducedMotion)
        g.rotate(motion.lean * (motion.facing === 1 ? 1 : -1));
    g.fillStyle = '#0009';
    g.beginPath();
    g.ellipse(0, e.radius * .7, e.radius + 3, 4, 0, 0, Math.PI * 2);
    g.fill();
    paintHostileAtlas(g, e, t, reducedMotion);
    // One deliberate species-specific shape is enough beside authoritative world warnings.
    // New authored single weapon silhouette lives inside the atlas. The world
    // warning ring and directional lance remain the only separate attack tell.
    g.restore();
    // A single real-HP, hand-carved family plaque REPLACES the generic four-pixel bar.
    // Its bounds are the same center-only world canvas; existing windup labels
    // remain above the actor, and enemy projectiles render afterwards.
    const tform = typeof g.getTransform === 'function' ? g.getTransform() : undefined;
    const viewWidth = tform && tform.a > 0 && g.canvas ? (g.canvas.width - 2 * (tform.e || 0)) / tform.a : 420;
    const viewHeight = tform && tform.d > 0 && g.canvas ? (g.canvas.height - 2 * (tform.f || 0)) / tform.d : 235;
    paintVitalRunePlaque(g, e, viewWidth, viewHeight);
}
export function drawEncounter(g, encounter, t, relicCollected = true, reducedMotion = false, hero, paintDoor = true) {
    const state = encounter.snapshot;
    // Architectural exit behind actual warning ink, enemies and projectiles.
    if (paintDoor)
        drawRuneDoor(g, encounter.exit, encounter.exitDirection, state.phase === 'gate' && relicCollected, t);
    for (const trace of encounter.lightning) {
        const { from, to } = trace, dx = to.x - from.x, dy = to.y - from.y;
        g.save();
        g.strokeStyle = ELEMENT_RULES.lightning.color;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(from.x, from.y);
        g.lineTo(from.x + .36 * dx + .1 * dy, from.y + .36 * dy - .1 * dx);
        g.lineTo(from.x + .66 * dx - .1 * dy, from.y + .66 * dy + .1 * dx);
        g.lineTo(to.x, to.y);
        g.stroke();
        g.restore();
    }
    for (const e of state.enemies) {
        if (!e.alive)
            continue;
        if (e.state === 'hidden') {
            g.strokeStyle = '#a697c1';
            g.setLineDash([2, 3]);
            g.beginPath();
            g.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
            g.stroke();
            g.setLineDash([]);
            continue;
        }
        if (e.variant)
            paintDepthEnemy(g, e, t, reducedMotion);
        else if (e.bossId && e.bossId !== 'rootbound-warden') {
            const transform = g.getTransform();
            paintAlternateBoss(g, e, t, (g.canvas.width - 2 * transform.e) / transform.a, (g.canvas.height - 2 * transform.f) / transform.d, reducedMotion, !paintDoor);
        }
        else {
            runeWarning(g, e, t, hero);
            sprite(g, e, t, reducedMotion);
        }
        if (e.elements) {
            const effects = e.elements.effects;
            const active = ELEMENTS.filter(element => (effects[element]?.remaining ?? 0) > 0).slice(0, 4);
            g.save();
            g.font = 'bold 8px Georgia,serif';
            g.textAlign = 'center';
            for (const [index, element] of active.entries()) {
                const x = e.x + (index - (active.length - 1) / 2) * 8, y = e.y + e.radius + 4;
                g.fillStyle = '#132328';
                g.fillRect(x - 4, y - 6, 8, 8);
                g.fillStyle = ELEMENT_RULES[element].color;
                g.fillText(ELEMENT_RULES[element].rune, x, y);
            }
            g.restore();
        }
    }
    paintHostileProjectiles(g, state.projectiles, t);
    // Large recognizable carved doorway with LOCKED / EXIT sign and compass arrow.
}
