import { hashSeed } from '../core/rng.js';
const px = (g, x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
function crystal(g, x, y, span, height, base, facet) {
    g.fillStyle = base;
    g.beginPath();
    g.moveTo(x - span * .5, y);
    g.lineTo(x - span * .31, y - height * .63);
    g.lineTo(x + span * .14, y - height);
    g.lineTo(x + span * .43, y - height * .48);
    g.lineTo(x + span * .5, y);
    g.closePath();
    g.fill();
    g.fillStyle = facet;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + span * .14, y - height);
    g.lineTo(x + span * .37, y - height * .55);
    g.lineTo(x + span * .22, y);
    g.closePath();
    g.fill();
}
function iceObstacle(g, solid) {
    if (solid.kind === 'capsule') {
        g.save();
        g.lineCap = 'round';
        g.strokeStyle = '#223947';
        g.lineWidth = solid.radius * 2;
        g.beginPath();
        g.moveTo(solid.ax, solid.ay);
        g.lineTo(solid.bx, solid.by);
        g.stroke();
        g.lineWidth = Math.max(1, solid.radius * .67);
        g.strokeStyle = '#759eab';
        g.stroke();
        g.restore();
        return;
    }
    if (solid.kind === 'circle') {
        g.fillStyle = '#466571';
        g.beginPath();
        g.arc(solid.x, solid.y, solid.radius, 0, Math.PI * 2);
        g.fill();
        return;
    }
    const { x, y, width, height } = solid;
    px(g, x, y, width, height, '#213844');
    px(g, x + 1, y + 1, width - 2, height - 2, '#55717e');
    px(g, x + 3, y + 3, width - 6, height - 8, '#435f72');
    px(g, x + 4, y + 3, width - 8, 2, '#b4d8da');
    g.strokeStyle = '#7ca2b1';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x + width * .32, y + 4);
    g.lineTo(x + width * .48, y + height * .51);
    g.lineTo(x + width * .74, y + height - 7);
    g.stroke();
    px(g, x + width * .52, y + height * .5, 5, 1, '#b2d6d6');
}
export function paintNiflheimIce(g, world, identity) {
    const { width, height, minY, maxY, minX, maxX } = world;
    const seed = hashSeed(identity) % 154;
    px(g, 0, 0, width, height, '#1c2a36');
    px(g, minX, minY, maxX - minX, maxY - minY, '#2d4451');
    for (let n = 0, x = -4; x < width + 12; n++, x += 18) {
        const peak = 22 + (seed + n * 11) % 37;
        crystal(g, x, minY - 6, 20, peak, n % 2 ? '#395664' : '#2d4857', n % 3 ? '#557887' : '#759eab');
    }
    px(g, 0, minY - 7, width, 5, '#527888');
    px(g, 0, minY - 2, width, 1, '#87b6bf');
    for (let row = 0, y = minY + 5; y < maxY - 4; row++, y += 19) {
        for (let col = 0, x = minX + 9; x < maxX - 10; col++, x += 27) {
            const version = (seed + col * 11 + row * 7) % 6;
            if (version === 0)
                continue;
            g.strokeStyle = version % 2 ? '#3b5663' : '#4a6572';
            g.lineWidth = .75;
            g.beginPath();
            g.moveTo(x, y + 3);
            g.lineTo(x + 7, y + 5);
            g.lineTo(x + 12, y + 2);
            if (version === 4)
                g.lineTo(x + 21, y + 8);
            g.stroke();
        }
    }
    px(g, 0, maxY, width, 4, '#597b88');
    px(g, 0, maxY + 4, width, height - maxY - 4, '#243946');
    for (const solid of world.solids)
        iceObstacle(g, solid);
}
const iceCache = new WeakMap();
export function paintNiflheim(g, world, identity) {
    let layer = iceCache.get(world);
    if (layer?.identity !== identity) {
        const surface = g.canvas.ownerDocument.createElement('canvas');
        surface.width = Math.ceil(world.width);
        surface.height = Math.ceil(world.height);
        const ink = surface.getContext('2d');
        if (!ink) {
            paintNiflheimIce(g, world, identity);
            return;
        }
        paintNiflheimIce(ink, world, identity);
        layer = { identity, surface };
        iceCache.set(world, layer);
    }
    g.drawImage(layer.surface, 0, 0, world.width, world.height);
}
export function paintFrostPads(g, pads) {
    for (const pad of pads) {
        const { x, y, radius } = pad;
        g.save();
        g.translate(x, y);
        g.fillStyle = pad.active ? '#bce2e6b5' : pad.warning ? '#8ccee686' : '#4b78884b';
        g.strokeStyle = pad.active ? '#eeffff' : pad.warning ? '#bfe7f0' : '#81a9b2';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(0, -radius);
        g.lineTo(radius * .83, -radius * .48);
        g.lineTo(radius * .83, radius * .48);
        g.lineTo(0, radius);
        g.lineTo(-radius * .83, radius * .48);
        g.lineTo(-radius * .83, -radius * .48);
        g.closePath();
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(0, -radius * .64);
        g.lineTo(0, radius * .64);
        g.moveTo(-radius * .5, -radius * .38);
        g.lineTo(radius * .5, radius * .38);
        g.moveTo(-radius * .5, radius * .38);
        g.lineTo(radius * .5, -radius * .38);
        g.stroke();
        g.restore();
    }
}
