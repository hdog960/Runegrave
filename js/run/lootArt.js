import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { isHeartPickup, paintHeartPickup } from '../health/heartPickups.js';
import { paintEquipment } from '../scene/loadoutArt.js';
import { paintRelicInk } from '../scene/relicInk.js';
import { paintSupplyProp } from '../scene/supplyArt.js';
import { drawRelicCrest, RELIC_CRESTS } from './relicCrests.js';
import { PICKUP_RADIUS, paintSagaPlinth, paintPickupBoundary, pickupBand } from './sagaPlinthArt.js';
import { RELIC_SOURCE_LABELS } from './relicPools.js';
import { STATION_TERMS } from './economy.js';
import { isReversalPlate } from './rareRooms.js';
/** Mechanics-accurate small engravings: exact values from the eight functional relics. */
export const RELIC_PEDESTAL_BONUS = Object.freeze(Object.fromEntries(RELIC_REGISTRY.forPool('first-soul').map(item => [item.id, item.visuals.pedestal])));
function paintEconomyStation(g, drop, station) {
    const terms = STATION_TERMS[station.action];
    g.save();
    g.translate(Math.round(drop.x), Math.round(drop.y));
    if (isReversalPlate(station.action)) {
        g.fillStyle = '#252a33';
        g.strokeStyle = terms.ink;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = terms.ink;
        g.textAlign = 'center';
        g.font = 'bold 11px Georgia,serif';
        g.fillText(terms.rune, 0, 4);
        g.font = 'bold 7px system-ui,sans-serif';
        g.fillText(terms.label, 0, -15);
        g.restore();
        return;
    }
    g.fillStyle = '#182726';
    g.fillRect(-13, -3, 26, 12);
    g.strokeStyle = terms.ink;
    g.lineWidth = 1.5;
    g.strokeRect(-13, -3, 26, 12);
    g.beginPath();
    g.moveTo(-12, -3);
    g.lineTo(-7, -11);
    g.lineTo(7, -11);
    g.lineTo(12, -3);
    g.stroke();
    g.fillStyle = terms.ink;
    g.textAlign = 'center';
    g.font = 'bold 11px Georgia,serif';
    g.fillText(terms.rune, 0, 6);
    g.fillStyle = '#122222';
    g.fillRect(-28, -25, 56, 10);
    g.fillStyle = terms.ink;
    g.font = 'bold 7px system-ui,sans-serif';
    g.fillText(terms.label, 0, -18, 52);
    g.restore();
}
export function paintRelicVenue(g, x, y, source) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = source === 'shop' ? '#a28555' : source === 'divine' ? '#adc9a1' : '#ac8db5';
    g.lineWidth = 1.6;
    const beam = source === 'shop' ? 27 : 39;
    g.beginPath();
    g.ellipse(0, 0, beam, 11, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, beam - 6, 7, 0, 0, Math.PI * 2);
    g.stroke();
    if (source === 'shop') {
        for (const sign of [-1, 1]) {
            g.strokeRect(sign * 39 - 6, -3, 12, 6);
            g.beginPath();
            g.moveTo(sign * 39, -8);
            g.lineTo(sign * 39, 8);
            g.stroke();
        }
    }
    else {
        for (let i = 0; i < 4; i++) {
            const angle = Math.PI * .5 * i;
            g.save();
            g.rotate(angle);
            g.beginPath();
            g.moveTo(0, -15);
            g.lineTo(-4, -19);
            g.lineTo(0, -24);
            g.lineTo(4, -19);
            g.closePath();
            g.stroke();
            g.restore();
        }
    }
    g.restore();
}
export function paintRoomSigil(g, W, H, t, room) {
    const x = W * .5, y = Math.min(H - 33, H * .39), col = room.accent;
    g.save();
    g.globalAlpha = .68;
    g.strokeStyle = col;
    g.lineWidth = 1.1;
    for (let n = 0; n < 3; n++) {
        g.beginPath();
        g.ellipse(x, y, 23 + n * 8, 7 + n * 3, 0, 0, Math.PI * 2);
        g.stroke();
    }
    const family = room.family === 'ASH' ? 3 : room.family === 'IRON' ? 4 : room.family === 'ROOT' ? 5 : room.family === 'SPIRIT' ? 6 : 7;
    for (let i = 0; i < family; i++) {
        const a = i * Math.PI * 2 / family + t * .014;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * 23, y + Math.sin(a) * 11);
        g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 17);
        g.stroke();
    }
    g.fillStyle = col;
    g.font = 'bold 19px Georgia,serif';
    g.textAlign = 'center';
    g.fillText(room.rune, x, y + 6);
    g.globalAlpha = .34;
    for (let j = 0; j < 4; j++) {
        const xx = 25 + j * (W - 50) / 3;
        g.fillRect(xx, H - 37, 17 + (family + j) % 3 * 5, 1);
        g.fillRect(xx + 5, H - 34, 7, 2);
    }
    g.restore();
}
export function drawRoomDrops(g, drops, t, hero, reducedMotion = false, priceAt = offer => offer.price, unidentified = false, describeConsumable) {
    for (const drop of drops) {
        if (drop.collected)
            continue;
        if (drop.kind === 'gear') {
            if (drop.equipment)
                paintEquipment(g, drop, drop.equipment, describeConsumable);
            continue;
        }
        if (drop.kind === 'station') {
            if (drop.station)
                paintEconomyStation(g, drop, drop.station);
            continue;
        }
        if (isHeartPickup(drop.kind)) {
            paintHeartPickup(g, drop, drop.kind);
            continue;
        }
        if (drop.kind === 'key' || drop.kind === 'bomb' || drop.kind === 'chest') {
            paintSupplyProp(g, drop, drop.kind, drop.chest, drop.amount);
            continue;
        }
        const pulse = reducedMotion ? .65 : .55 + .2 * Math.sin(t * 3 + drop.x * .03);
        const col = drop.kind === 'relic' ? '#dbb576' : drop.kind === 'silver' ? '#bfdcc7' : '#e2a6a0';
        g.save();
        g.translate(drop.x, drop.y);
        g.globalAlpha = .8;
        g.fillStyle = '#061619';
        g.beginPath();
        g.ellipse(0, 14, 16, 5, 0, 0, Math.PI * 2);
        g.fill();
        const glow = g.createRadialGradient(0, -4, 2, 0, -4, 30);
        glow.addColorStop(0, `rgba(${drop.kind === 'heart' ? '231,147,138' : '196,181,116'},${pulse * .35})`);
        glow.addColorStop(1, 'rgba(20,48,40,0)');
        g.fillStyle = glow;
        g.fillRect(-30, -34, 60, 60);
        g.strokeStyle = col;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(0, 8, 13, 5, 0, 0, Math.PI * 2);
        g.stroke();
        const plinthId = drop.kind === 'relic' && drop.relic && !unidentified ? drop.relic.visuals.crest : drop.kind === 'relic' ? 'silver' : drop.kind;
        paintPickupBoundary(g, plinthId, pickupBand(hero, drop));
        paintSagaPlinth(g, plinthId);
        const bob = reducedMotion ? 0 : Math.sin(t * 3 + drop.x) * 2;
        g.fillStyle = col;
        g.textAlign = 'center';
        g.font = 'bold 17px Georgia,serif';
        if (drop.kind === 'relic' && drop.relic) {
            const artId = drop.relic.visuals.crest;
            const crest = RELIC_CRESTS[artId];
            const custom = drop.relic.visuals.custom;
            const color = unidentified ? '#c6bdb0' : custom?.color ?? crest.color;
            if (unidentified) {
                g.fillStyle = color;
                g.fillText('?', 0, 5 + bob);
            }
            else if (custom)
                paintRelicInk(g, drop.relic, 0, bob - 1);
            else {
                g.save();
                g.translate(0, bob - 1);
                drawRelicCrest(g, artId);
                g.restore();
            }
            // A world-space inscription tells first-time players what the object IS.
            // This is attached to the pedestal and never steals a touch target.
            g.fillStyle = '#101a1cd9';
            g.fillRect(-41, -41, 82, 12);
            g.strokeStyle = '#d7bb83';
            g.lineWidth = 1;
            g.strokeRect(-41, -41, 82, 12);
            g.fillStyle = color;
            g.font = 'bold 7px system-ui,sans-serif';
            const source = drop.offer ? RELIC_SOURCE_LABELS[drop.offer.source] : 'RELIC';
            const name = unidentified ? 'UNIDENTIFIED' : custom ? drop.relic.name : crest.label;
            g.fillText(`${source} · ${name}`, 0, -33, 76);
            // Under-pedestal tablet avoids collision with the actual door plaque.
            const price = drop.offer ? priceAt(drop.offer) : 0;
            const bonus = drop.offer ? (price ? `USE · ${price} SILVER` : 'USE · CLAIM RELIC') : unidentified ? 'BIND TO IDENTIFY' : drop.relic.visuals.pedestal;
            g.fillStyle = '#0b1b1dcc';
            g.fillRect(-41, 23, 82, 12);
            g.fillStyle = '#cfe8ce';
            g.font = 'bold 8px system-ui,sans-serif';
            g.fillText(bonus, 0, 32, 68);
            for (const s of [-1, 1]) {
                g.fillStyle = color;
                g.fillRect(s * 37 - 1, 24, 3, 9);
                g.fillStyle = '#efd9a3';
                g.fillRect(s * 37, 26, 1, 4);
            }
            g.strokeStyle = '#eacb89';
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(-13, -13);
            g.lineTo(0, -25);
            g.lineTo(13, -13);
            g.stroke();
        }
        else {
            g.fillText(drop.kind === 'heart' ? '♥' : 'ᚠ', 0, 5 + bob);
            g.fillStyle = '#f0dfb6';
            g.font = 'bold 7px system-ui,sans-serif';
            g.fillText(drop.kind === 'heart' ? (drop.amount > 2 ? 'GREATER HEAL' : 'HEAL') : (drop.amount > 4 ? 'SILVER CACHE' : 'SILVER'), 0, -19);
        }
        g.restore();
    }
}
export function nearDrop(player, drop) { return !drop.collected && Math.hypot(player.x - drop.x, player.y - drop.y) < PICKUP_RADIUS; }
