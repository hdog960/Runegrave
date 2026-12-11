import { hashSeed } from '../core/rng.js';
const palette = {
    alfheim: { sky: '#3a463f', floor: '#34423b', stone: '#59645a', edge: '#202d2b', leaf: '#788c65', light: '#dfd4a0' },
    vanaheim: { sky: '#24372c', floor: '#263b31', stone: '#536650', edge: '#182b23', leaf: '#52714c', light: '#b7b480' }
};
export function paintForestStonework(g, world, site, identity) {
    const p = palette[site], seed = hashSeed(identity) % 117;
    const { width, height, minY, maxY } = world;
    g.fillStyle = p.sky;
    g.fillRect(0, 0, width, height);
    g.fillStyle = p.floor;
    g.fillRect(0, minY, width, maxY - minY);
    for (let x = -20, i = 0; x < width + 20; x += 53, i++) {
        const fork = x + (i + seed) % 17;
        g.strokeStyle = p.edge;
        g.lineWidth = site === 'vanaheim' ? 14 : 7;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, minY - 3);
        g.lineTo(fork, 28);
        g.lineTo(x + 9, -6);
        g.stroke();
        g.beginPath();
        g.moveTo(fork, 35);
        g.lineTo(fork + (i % 2 ? -21 : 26), 12);
        g.stroke();
        if (site === 'alfheim') {
            const ray = g.createLinearGradient(x + 6, 4, x + 41, minY + 81);
            ray.addColorStop(0, '#e3db9a64');
            ray.addColorStop(1, '#e3db9a00');
            g.fillStyle = ray;
            g.beginPath();
            g.moveTo(x, 2);
            g.lineTo(x + 13, 2);
            g.lineTo(x + 49, minY + 86);
            g.lineTo(x + 34, minY + 86);
            g.closePath();
            g.fill();
            g.fillStyle = p.light;
            g.fillRect(x + 17, minY - 12, 3, 3);
        }
        else {
            g.fillStyle = p.leaf;
            g.beginPath();
            g.ellipse(fork + 14, 16, 24, 8, -.32, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = p.stone;
            g.beginPath();
            g.ellipse(fork - 8, 28, 15, 4, .37, 0, Math.PI * 2);
            g.fill();
        }
    }
    for (let y = minY + 10, row = 0; y < maxY - 6; y += 17, row++) {
        for (let x = world.minX + 8, col = 0; x < world.maxX - 7; x += 23, col++) {
            const leaf = (seed + row * 9 + col * 13) % 7;
            if (leaf < 3)
                continue;
            g.save();
            g.globalAlpha = site === 'alfheim' ? .43 : .62;
            g.fillStyle = leaf % 2 ? p.leaf : p.stone;
            if (site === 'alfheim') {
                g.fillRect(x, y, 9, 1);
                g.fillRect(x + 4, y - 4, 1, 9);
            }
            else {
                g.beginPath();
                g.ellipse(x + 5, y, 8, 2, .32, 0, Math.PI * 2);
                g.fill();
                g.fillRect(x + 4, y + 2, 10, 1);
            }
            g.restore();
        }
    }
    g.fillStyle = p.edge;
    g.fillRect(0, maxY, width, height - maxY);
    for (let x = 0; x < width; x += 19) {
        g.fillStyle = p.leaf;
        g.fillRect(x, maxY + 4, 17, 2);
        g.fillStyle = p.stone;
        g.fillRect(x + 3, maxY + 9, 10, 2);
    }
    for (const obstacle of world.solids) {
        if (obstacle.kind === 'capsule') {
            g.strokeStyle = p.edge;
            g.lineCap = 'round';
            g.lineWidth = obstacle.radius * 2;
            g.beginPath();
            g.moveTo(obstacle.ax, obstacle.ay);
            g.lineTo(obstacle.bx, obstacle.by);
            g.stroke();
            g.strokeStyle = p.leaf;
            g.lineWidth = 1.5;
            g.stroke();
        }
        else if (obstacle.kind === 'box') {
            const { x, y, width, height } = obstacle;
            g.fillStyle = p.edge;
            g.fillRect(x, y, width, height);
            g.fillStyle = p.stone;
            g.fillRect(x + 2, y + 2, width - 4, height - 5);
            g.fillStyle = p.light;
            g.fillRect(x + 4, y + 3, width - 8, 1);
            g.fillStyle = p.leaf;
            g.fillRect(x + 5, y + height - 7, width - 10, 3);
        }
    }
}
const caches = new WeakMap();
export function paintForest(g, world, site, identity) {
    const key = `${site}:${identity}`;
    let entry = caches.get(world);
    if (entry?.key !== key) {
        const surface = g.canvas.ownerDocument.createElement('canvas');
        surface.width = Math.ceil(world.width);
        surface.height = Math.ceil(world.height);
        const ctx = surface.getContext('2d');
        if (!ctx) {
            paintForestStonework(g, world, site, identity);
            return;
        }
        paintForestStonework(ctx, world, site, identity);
        entry = { key, surface };
        caches.set(world, entry);
    }
    g.drawImage(entry.surface, 0, 0, world.width, world.height);
}
export function paintForestHazards(g, pads, site) {
    for (const pad of pads) {
        g.save();
        g.translate(pad.x, pad.y);
        const gold = site === 'alfheim', radius = pad.radius;
        const color = gold ? (pad.active ? '#fff1a1' : pad.warning ? '#f4cb81' : '#b09b69') :
            (pad.active ? '#b8d995' : pad.warning ? '#d0c383' : '#829475');
        g.strokeStyle = color;
        g.lineWidth = 1.3;
        g.fillStyle = gold ? (pad.active ? '#dab95980' : '#917a4943') : (pad.active ? '#54764dbe' : '#4b68404b');
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        for (let i = 0; i < (gold ? 6 : 5); i++) {
            g.rotate(Math.PI * 2 / (gold ? 6 : 5));
            g.beginPath();
            g.moveTo(0, 2);
            g.lineTo(3, -radius * .25);
            g.lineTo(gold ? 0 : 5, -radius * .69);
            g.stroke();
        }
        g.restore();
    }
}
