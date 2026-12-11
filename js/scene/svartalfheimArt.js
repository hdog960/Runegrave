import { hashSeed } from '../core/rng.js';
import { isPress } from '../health/forgeHazards.js';
function steel(g, x, y, w, h, body) {
    g.fillStyle = body;
    g.fillRect(x, y, w, h);
    g.fillStyle = '#ad8663';
    g.fillRect(x + 2, y + 2, w - 4, 1);
    g.fillStyle = '#222326';
    g.fillRect(x + 1, y + h - 3, w - 2, 2);
}
export function paintDwarvenMachinery(g, world, identity) {
    const { width, height, minX, maxX, minY, maxY } = world;
    const seed = hashSeed(identity) % 239;
    g.fillStyle = '#302b2b';
    g.fillRect(0, 0, width, height);
    g.fillStyle = '#202225';
    g.fillRect(0, 0, width, minY - 8);
    for (let x = 0; x < width + 45; x += 47) {
        steel(g, x, 11, 43, 46, '#4d4646');
        g.strokeStyle = '#23272a';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + 22, 34, 13, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#b28861';
        for (let i = 0; i < 8; i++) {
            const angle = (i + seed % 6) * Math.PI / 4;
            g.fillRect(x + 21 + Math.round(Math.cos(angle) * 12), 33 + Math.round(Math.sin(angle) * 12), 3, 3);
        }
        g.fillRect(x + 20, 32, 5, 5);
    }
    const ledge = (y) => {
        g.fillStyle = '#522f25';
        g.fillRect(0, y, width, 6);
        g.fillStyle = '#a4512f';
        g.fillRect(0, y + 2, width, 2);
        for (let x = 16; x < width; x += 34) {
            g.fillStyle = '#df945d';
            g.fillRect(x, y + 2, 10, 1);
            g.fillStyle = '#574b45';
            g.fillRect(x + 15, y - 2, 4, 10);
        }
    };
    ledge(minY - 9);
    ledge(maxY + 6);
    for (let row = 0, y = minY; y < maxY; y += 19, row++) {
        for (let col = 0, x = minX; x < maxX; x += 31, col++) {
            const h = Math.min(19, maxY - y), w = Math.min(31, maxX - x);
            g.fillStyle = (seed + row * 13 + col * 7) % 4 ? '#3a3433' : '#483c37';
            g.fillRect(x, y, w - 1, h - 1);
            if ((row + col) % 3 === 0) {
                g.fillStyle = '#66605a';
                g.fillRect(x + 4, y + 3, 2, 2);
                g.fillRect(x + w - 6, y + h - 6, 2, 2);
            }
        }
    }
    for (const solid of world.solids) {
        if (solid.kind === 'box') {
            steel(g, solid.x, solid.y, solid.width, solid.height, '#635455');
            steel(g, solid.x + 4, solid.y + 5, solid.width - 8, solid.height - 11, '#453e40');
            g.fillStyle = '#aa7655';
            g.fillRect(solid.x + solid.width * .31, solid.y + solid.height * .45, solid.width * .37, 2);
        }
        else if (solid.kind === 'capsule') {
            g.save();
            g.lineCap = 'round';
            g.strokeStyle = '#24282d';
            g.lineWidth = solid.radius * 2;
            g.beginPath();
            g.moveTo(solid.ax, solid.ay);
            g.lineTo(solid.bx, solid.by);
            g.stroke();
            g.strokeStyle = '#72605a';
            g.lineWidth = 2;
            g.stroke();
            g.restore();
        }
    }
}
const caches = new WeakMap();
export function paintSvartalfheim(g, world, identity) {
    let found = caches.get(world);
    if (found?.identity !== identity) {
        const surface = g.canvas.ownerDocument.createElement('canvas');
        surface.width = Math.ceil(world.width);
        surface.height = Math.ceil(world.height);
        const ctx = surface.getContext('2d');
        if (!ctx) {
            paintDwarvenMachinery(g, world, identity);
            return;
        }
        paintDwarvenMachinery(ctx, world, identity);
        found = { identity, surface };
        caches.set(world, found);
    }
    g.drawImage(found.surface, 0, 0, world.width, world.height);
}
export function paintForgeHazards(g, pads) {
    for (const pad of pads) {
        g.save();
        g.translate(pad.x, pad.y);
        const color = pad.active ? '#f5a071' : pad.warning ? '#eac38b' : '#9b795f';
        g.strokeStyle = color;
        g.lineWidth = 1.5;
        if (isPress(pad)) {
            const half = pad.radius * .62;
            g.fillStyle = pad.active ? '#7b5244' : '#4d4345';
            g.fillRect(-pad.radius, -half, pad.radius * 2, half * 2);
            g.strokeRect(-pad.radius, -half, pad.radius * 2, half * 2);
            const height = pad.active ? 2 : pad.warning ? 10 : 19;
            steel(g, -5, -height - 8, 10, height + 5, '#685553');
            g.fillStyle = color;
            g.fillRect(-9, -height - 2, 18, 3);
        }
        else {
            g.fillStyle = pad.active ? '#b34b2c' : pad.warning ? '#88523b' : '#564344';
            g.beginPath();
            g.ellipse(0, 0, pad.radius, pad.radius * .71, 0, 0, Math.PI * 2);
            g.fill();
            g.stroke();
            for (let i = -8; i <= 8; i += 4) {
                g.fillStyle = color;
                g.fillRect(i, -5, 1, 10);
                if (pad.active)
                    g.fillRect(i - 1, -11 + (i % 3), 2, 4);
            }
        }
        g.restore();
    }
}
