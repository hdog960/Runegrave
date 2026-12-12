import { rngStream } from '../core/rng.js';
const basalts = ['#3b3030', '#433636', '#493837', '#513a37'];
const lava = ['#7c3a31', '#a74a2b', '#b9582f', '#da783a', '#edaa5b'];
const layoutCache = new Map();
function paintBasalt(g, world, identity) {
    const { width, height, minY, maxY } = world, rng = rngStream(identity, 'muspel-tiles');
    g.fillStyle = '#251c24';
    g.fillRect(0, 0, width, height);
    for (let y = minY + 3, row = 0; y < maxY - 3; y += 13, row++)
        for (let x = -11 * (row % 2); x < width; x += 23) {
            g.fillStyle = basalts[rng.int(basalts.length)];
            g.fillRect(x, y, 22, 12);
            if (rng.int(4) === 0) {
                g.fillStyle = '#68483c';
                g.fillRect(x + 3, y + 2, 7, 1);
                g.fillRect(x + 8, y + 3, 7, 1);
            }
        }
    for (let x = 0; x < width; x += 2) {
        const top = Math.round(minY - 6 + Math.sin(x / 31) * 5), bottom = Math.round(maxY + 4 + Math.cos(x / 41) * 4);
        const band = 4 + rng.int(7);
        for (const y of [top, bottom]) {
            g.fillStyle = lava[rng.int(lava.length)];
            g.fillRect(x, y, 2, band);
            g.fillStyle = '#f6bf78';
            if (rng.int(5) === 0)
                g.fillRect(x, y + 2, 1, 3);
        }
        if (rng.int(19) === 0) {
            g.strokeStyle = '#8c4a3a';
            g.beginPath();
            g.moveTo(x, top + band);
            g.lineTo(x - 5, top + band + 6);
            g.lineTo(x + 3, top + band + 12);
            g.stroke();
        }
    }
    for (const side of [-1, 1])
        for (let index = 0; index < 5; index++) {
            const x = side === -1 ? 8 + index * 12 : width - 17 - index * 12, y = minY + 6 + (index % 2) * 4;
            g.fillStyle = '#2b2427';
            g.fillRect(x - 2, y - 6, 11, 18);
            g.fillStyle = '#775047';
            g.fillRect(x, y - 6, 9, 2);
            g.fillStyle = '#5b403c';
            g.fillRect(x, y + 1, 7, 11);
        }
}
export function paintMuspelheim(g, world, identity) {
    const key = `${identity}:${world.width}:${world.height}`;
    let layer = layoutCache.get(key);
    if (!layer) {
        layer = document.createElement('canvas');
        layer.width = Math.ceil(world.width);
        layer.height = Math.ceil(world.height);
        const ink = layer.getContext('2d');
        if (!ink)
            return;
        paintBasalt(ink, world, identity);
        if (layoutCache.size >= 12)
            layoutCache.delete(layoutCache.keys().next().value);
        layoutCache.set(key, layer);
    }
    g.drawImage(layer, 0, 0);
}
export function paintLavaVents(g, pads, seconds, reduced) {
    for (const { x, y, radius, active, warning } of pads) {
        g.save();
        g.translate(x, y);
        g.fillStyle = active ? '#c35431' : warning ? '#7c4032' : '#30262c';
        g.strokeStyle = active ? '#ffe2a4' : warning ? '#ecc279' : '#775a50';
        g.lineWidth = warning ? 2.4 : 1.4;
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        for (let i = -2; i <= 2; i++) {
            const flare = active ? (reduced ? 11 : 9 + Math.sin(seconds * 12 + i) * 4) : warning ? 5 : 2;
            g.fillStyle = active ? '#f0a553' : '#aa6e4c';
            g.fillRect(i * 5 - 1, -flare, 3, flare + 2);
        }
        g.restore();
    }
}
