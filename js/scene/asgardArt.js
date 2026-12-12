import { rngStream } from '../core/rng.js';
const halls = new Map();
const tiles = ['#393543', '#3d3846', '#433d4b', '#47404c'];
function marble(g, x, y, width, height) {
    g.fillStyle = '#221e2d';
    g.fillRect(x + 3, y + 4, width, height);
    g.fillStyle = '#827b77';
    g.fillRect(x, y, width, height);
    g.fillStyle = '#b1a9a0';
    g.fillRect(x, y, width, 2);
    g.fillStyle = '#5c5157';
    g.fillRect(x + 2, y + height * .67, Math.max(0, width - 4), height * .33);
    g.fillStyle = '#b29a67';
    g.fillRect(x + width * .2, y + 3, 2, height * .5);
}
function floorInlay(g, x, y, broken) {
    g.strokeStyle = '#6d5b50';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - 31, y);
    g.lineTo(x, y - 15);
    g.lineTo(x + (broken ? 15 : 31), y - (broken ? 7 : 0));
    g.moveTo(x + 31, y + 2);
    g.lineTo(x, y + 15);
    g.lineTo(x - 31, y);
    g.stroke();
}
function drawHall(g, world, identity, throne) {
    const { width, height, minY, maxY } = world;
    const rng = rngStream(identity, 'asgard-marble');
    g.fillStyle = '#18172a';
    g.fillRect(0, 0, width, height);
    g.fillStyle = '#2f2a3a';
    g.fillRect(0, minY, width, maxY - minY);
    for (let y = minY + 2, row = 0; y < maxY; y += 16, row++) {
        const tileHeight = Math.min(15, maxY - y);
        for (let x = -15 * (row % 2); x < width; x += 30) {
            g.fillStyle = tiles[rng.int(tiles.length)];
            g.fillRect(x, y, 29, tileHeight);
            if (tileHeight > 8 && rng.int(5) === 0) {
                g.fillStyle = '#575050';
                g.fillRect(x + 3, y + 5, 9, 1);
                g.fillRect(x + 9, y + 6, 8, 1);
                g.fillRect(x + 14, y + 7, 7, 1);
            }
        }
    }
    const center = (maxY + minY) / 2;
    g.fillStyle = '#584848';
    for (const y of [center - 17, center + 17])
        g.fillRect(1, Math.round(y), width - 2, 1);
    for (let x = 45; x < width - 22; x += 71)
        floorInlay(g, x, center, rng.int(3) === 0);
    for (let x = 22; x < width - 15; x += 52) {
        const top = minY - 13;
        marble(g, x - 8, top, 16, 18);
        g.fillStyle = '#877153';
        g.fillRect(x - 9, top - 1, 18, 3);
        g.fillRect(x - 9, minY + 3, 18, 2);
        g.fillStyle = '#4b3b42';
        g.fillRect(x - 7, maxY - 3, 14, 11);
        g.fillStyle = '#9b876e';
        g.fillRect(x - 9, maxY - 3, 18, 2);
    }
    if (throne) {
        const x = width / 2, y = minY + 24;
        marble(g, x - 30, y - 12, 60, 13);
        marble(g, x - 22, y - 20, 44, 12);
        g.fillStyle = '#423b4d';
        g.fillRect(x - 15, y - 29, 30, 14);
        g.fillStyle = '#a58d62';
        g.fillRect(x - 17, y - 29, 4, 23);
        g.fillRect(x + 13, y - 29, 4, 23);
        g.fillRect(x - 14, y - 29, 28, 3);
        g.fillStyle = '#242034';
        g.fillRect(x - 9, y - 24, 18, 14);
    }
    for (const body of world.solids) {
        if (body.id.startsWith('wall:'))
            continue;
        if (body.kind === 'box')
            marble(g, body.x, body.y, body.width, body.height);
        else if (body.kind === 'circle') {
            marble(g, body.x - body.radius, body.y - body.radius, body.radius * 2, body.radius * 2);
        }
        else {
            g.lineCap = 'round';
            g.lineWidth = body.radius * 2;
            g.strokeStyle = '#655b62';
            g.beginPath();
            g.moveTo(body.ax, body.ay);
            g.lineTo(body.bx, body.by);
            g.stroke();
        }
    }
}
export function paintAsgardHall(g, world, identity, throne) {
    const key = `${identity}:${world.width}:${world.height}:${throne}`;
    let bitmap = halls.get(key);
    if (!bitmap) {
        if (halls.size >= 12)
            halls.delete(halls.keys().next().value);
        bitmap = document.createElement('canvas');
        bitmap.width = Math.ceil(world.width);
        bitmap.height = Math.ceil(world.height);
        drawHall(bitmap.getContext('2d'), world, identity, throne);
        halls.set(key, bitmap);
    }
    g.drawImage(bitmap, 0, 0);
}
export function paintSkySeals(g, seals) {
    for (const { x, y, radius, warning, active } of seals) {
        g.save();
        g.fillStyle = active ? '#c79748b0' : warning ? '#695237b0' : '#302937d0';
        g.strokeStyle = active ? '#fff1b0' : warning ? '#f3cb76' : '#8f7d6b';
        g.lineWidth = active ? 2 : 1;
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.fill();
        if (warning && !active)
            g.setLineDash([3, 3]);
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        g.moveTo(x - 6, y + 1);
        g.lineTo(x, y - 6);
        g.lineTo(x + 6, y + 1);
        g.moveTo(x, y - 6);
        g.lineTo(x, y + 6);
        g.stroke();
        if (active) {
            g.fillStyle = '#fff1b0';
            g.fillRect(x - 1, y - radius + 3, 2, radius * 2 - 6);
        }
        g.restore();
    }
}
export function paintCelestialSanctuary(g, world, aligned, stars, time, reduced) {
    const x = world.width / 2, y = world.minY + 24;
    const light = stars ? '#e9cdea' : '#f9dda1';
    g.save();
    g.translate(x, y);
    g.fillStyle = '#312a3d';
    g.fillRect(-65, -10, 130, 42);
    g.fillStyle = '#89745f';
    g.fillRect(-54, 18, 108, 13);
    g.fillStyle = '#b8a27d';
    g.fillRect(-57, 17, 114, 3);
    g.strokeStyle = light;
    g.lineWidth = 1.5;
    for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(side * 28, 2, 16, 13, side * .35, 0, Math.PI * 2);
        g.stroke();
    }
    g.strokeStyle = '#aa8e62';
    g.beginPath();
    g.arc(0, -3, 17, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = aligned ? light : '#605367';
    g.beginPath();
    g.arc(0, -3, 8, 0, Math.PI * 2);
    g.fill();
    if (aligned) {
        const glimmer = reduced ? 0 : Math.sin(time * 2);
        for (let index = 0; index < 7; index++) {
            const theta = index * Math.PI * 2 / 7 + glimmer * .12;
            g.fillRect(Math.round(Math.cos(theta) * 20) - 1, Math.round(Math.sin(theta) * 20) - 4, 2, 2);
        }
    }
    g.restore();
}
