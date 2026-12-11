import { rngStream } from '../core/rng.js';
const floorCache = new Map();
function stone(g, x, y, width, height) {
    g.fillStyle = '#10141f';
    g.fillRect(x + 3, y + 5, width, height);
    g.fillStyle = '#3d4357';
    g.fillRect(x, y, width, height);
    g.fillStyle = '#626879';
    g.fillRect(x, y, width, 2);
    g.fillStyle = '#252638';
    g.fillRect(x + 3, y + Math.max(4, height * .6), Math.max(1, width - 6), Math.max(2, height * .4));
    g.fillStyle = '#353643';
    g.fillRect(x + width * .53, y + 1, 2, Math.max(2, height * .44));
}
function buildHall(g, world, identity, throne) {
    const { width: w, height: h, minY, maxY } = world, middle = (minY + maxY) / 2, rng = rngStream(identity, 'hel-masonry');
    g.fillStyle = '#1c2531';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#111823';
    g.fillRect(0, 0, w, minY);
    g.fillRect(0, maxY, w, h - maxY);
    for (let y = minY + 4, row = 0; y < maxY; y += 15, row++)
        for (let x = -10 - row % 2 * 13; x < w; x += 26) {
            g.fillStyle = ['#26323c', '#29333e', '#2e3842', '#25313a'][rng.int(4)];
            g.fillRect(x, y, 25, 14);
            if (rng.int(6) === 0) {
                g.fillStyle = '#3b4550';
                g.fillRect(x + 7, y + 4, 6, 1);
                g.fillRect(x + 11, y + 5, 7, 1);
            }
        }
    const river = (x) => middle + Math.sin(x / 68) * 19 + Math.cos(x / 37) * 6;
    for (let x = 0; x < w; x += 3) {
        const y = Math.round(river(x));
        g.fillStyle = '#161c28';
        g.fillRect(x, y - 27, 3, 55);
        g.fillStyle = '#28434b';
        g.fillRect(x, y - 24, 3, 43);
        g.fillStyle = '#35575e';
        g.fillRect(x, y - 17, 3, 26);
        if (rng.int(3) === 0) {
            g.fillStyle = '#55777c';
            g.fillRect(x, y - 12 + rng.int(20), 4, 1);
        }
    }
    for (const x of [w * .25, w * .77]) {
        const y = river(x) - 23;
        for (let j = 0; j < 6; j++)
            stone(g, x - 14, y + j * 8, 28, 7);
        g.fillStyle = '#6a6a76';
        g.fillRect(x - 16, y, 2, 47);
        g.fillRect(x + 14, y, 2, 47);
    }
    for (let x = 22; x < w - 20; x += 41) {
        const y = minY - 8;
        stone(g, x - 12, y, 24, 13);
        g.fillStyle = '#746d8d';
        g.fillRect(x - 4, y - 8, 8, 11);
        g.fillStyle = '#b3b5c1';
        g.fillRect(x - 1, y - 4, 2, 6);
        g.fillStyle = '#423a55';
        g.fillRect(x - 3, maxY - 1, 6, 6);
    }
    if (throne) {
        const x = w / 2, y = middle + 25;
        g.fillStyle = '#464056';
        g.beginPath();
        g.ellipse(x, y, 55, 29, 0, 0, 2 * Math.PI);
        g.fill();
        g.strokeStyle = '#a299b2';
        g.lineWidth = 2;
        for (const radius of [42, 49]) {
            g.beginPath();
            g.ellipse(x, y, radius, radius * .5, 0, 0, 2 * Math.PI);
            g.stroke();
        }
        g.strokeStyle = '#c4bfd2';
        g.beginPath();
        g.moveTo(x - 19, y);
        g.lineTo(x, y - 12);
        g.lineTo(x + 20, y);
        g.lineTo(x, y + 12);
        g.closePath();
        g.stroke();
    }
}
export function paintHelHall(g, world, identity, throne) {
    const key = `${identity}:${world.width}:${world.height}`;
    let bitmap = floorCache.get(key);
    if (!bitmap) {
        if (floorCache.size >= 20)
            floorCache.delete(floorCache.keys().next().value);
        bitmap = document.createElement('canvas');
        bitmap.width = Math.ceil(world.width);
        bitmap.height = Math.ceil(world.height);
        buildHall(bitmap.getContext('2d'), world, identity, throne);
        floorCache.set(key, bitmap);
    }
    g.drawImage(bitmap, 0, 0);
    g.save();
    for (const body of world.solids) {
        if (body.id.startsWith('wall:'))
            continue;
        if (body.kind === 'circle') {
            const x = body.x - body.radius, y = body.y - body.radius, size = body.radius * 2;
            stone(g, x, y, size, size);
            g.fillStyle = '#a393b3';
            g.fillRect(body.x - 2, y + 3, 4, Math.max(2, size * .38));
        }
        else if (body.kind === 'box')
            stone(g, body.x, body.y, body.width, body.height);
        else {
            g.lineCap = 'round';
            g.lineWidth = body.radius * 2;
            g.strokeStyle = '#4b4b62';
            g.beginPath();
            g.moveTo(body.ax, body.ay);
            g.lineTo(body.bx, body.by);
            g.stroke();
        }
    }
    g.restore();
}
export function paintDeadLights(g, lights) {
    for (const light of lights) {
        const { x, y, radius, active, warning } = light;
        g.save();
        g.fillStyle = active ? '#b99ce672' : warning ? '#72608262' : '#1526379e';
        g.strokeStyle = active ? '#f3d4ff' : warning ? '#d6bfbf' : '#556778';
        g.lineWidth = active ? 2 : 1;
        if (warning)
            g.setLineDash([2, 3]);
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = active ? '#efdcff' : warning ? '#e2cbd5' : '#7f8f9b';
        for (let i = -1; i <= 1; i++) {
            const px = x + i * 6, py = y + Math.abs(i) * 4;
            g.fillRect(px - 1, py - 6, 2, 11);
            g.fillRect(px - 3, py - 3, 6, 2);
        }
        g.restore();
    }
}
