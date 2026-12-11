import { hashSeed } from '../core/rng.js';
const MATERIALS = {
    burial: { wall: '#263335', stone: '#4a4b40', shadow: '#101c20', floor: '#223032', tile: '#30403d', grain: '#718071', rim: '#53665d', metal: '#aa9470' },
    grove: { wall: '#263b31', stone: '#475343', shadow: '#14201b', floor: '#24362c', tile: '#304a3a', grain: '#6c8962', rim: '#618575', metal: '#aba873' },
    forge: { wall: '#3a2f29', stone: '#615044', shadow: '#251d1a', floor: '#302723', tile: '#493831', grain: '#986c52', rim: '#8b604c', metal: '#c79664' }
};
export function midgardSite(floor, family, venue) {
    if (family === 'ROOT' || venue === 'divine' || venue === 'secret')
        return 'grove';
    if (family === 'ASH' || floor === 2 && (venue === 'shop' || venue === 'boss' || venue === 'covenant'))
        return 'forge';
    return 'burial';
}
function block(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function mark(g, x, y, angle, color) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(angle);
    g.strokeStyle = color;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-3, 4);
    g.lineTo(0, -3);
    g.lineTo(3, 2);
    g.moveTo(-2, 0);
    g.lineTo(3, 0);
    g.stroke();
    g.restore();
}
function paintWall(g, w, site, p, seed) {
    const band = w.minY;
    block(g, 0, 0, w.width, band, p.shadow);
    block(g, w.minX, 5, w.maxX - w.minX, band - 13, p.wall);
    for (let row = 0; row < 4; row++) {
        const y = 9 + row * 15;
        for (let i = 0; i < 1 + w.width / 34; i++) {
            const x = i * 34 - (row % 2) * 16;
            block(g, x, y, 31, 12, (i + row + seed) % 3 === 0 ? p.stone : p.tile);
            block(g, x, y + 11, 31, 1, p.shadow);
            block(g, x + 1, y + 1, 25, 1, p.rim);
        }
    }
    if (site === 'grove') {
        const roots = [w.width * .11, w.width * .35, w.width * .67, w.width * .90];
        for (const [i, x] of roots.entries()) {
            const bend = i % 2 ? -10 : 10;
            g.lineCap = 'round';
            g.strokeStyle = p.shadow;
            g.lineWidth = 11;
            g.beginPath();
            g.moveTo(x + bend, -4);
            g.lineTo(x, 23);
            g.lineTo(x + bend * .6, 43);
            g.lineTo(x + bend * 1.5, band - 10);
            g.stroke();
            g.strokeStyle = p.grain;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(x + bend - 2, 0);
            g.lineTo(x - 1, 23);
            g.lineTo(x + bend * .6 - 2, 43);
            g.stroke();
            for (let leaf = 0; leaf < 5; leaf++) {
                block(g, x - 15 + leaf * 6, 10 + leaf % 2 * 6, 10, 3, leaf % 2 ? p.stone : p.rim);
            }
        }
    }
    block(g, 0, band - 9, w.width, 9, p.stone);
    block(g, 0, band - 3, w.width, 2, p.metal);
    for (const x of [w.width * .22, w.width * .5, w.width * .78]) {
        block(g, x - 17, 22, 34, 34, p.shadow);
        block(g, x - 13, 26, 26, 26, p.stone);
        g.strokeStyle = p.metal;
        g.lineWidth = 1.4;
        if (site === 'grove') {
            g.beginPath();
            g.moveTo(x, 48);
            g.lineTo(x, 33);
            g.moveTo(x, 44);
            g.lineTo(x - 8, 39);
            g.moveTo(x, 43);
            g.lineTo(x + 8, 36);
            g.stroke();
            block(g, x - 9, 35, 3, 3, p.grain);
            block(g, x + 7, 32, 3, 3, p.grain);
        }
        else if (site === 'forge') {
            g.beginPath();
            g.moveTo(x, 29);
            g.lineTo(x + 9, 40);
            g.lineTo(x, 49);
            g.lineTo(x - 9, 40);
            g.closePath();
            g.stroke();
            block(g, x - 3, 38, 6, 6, p.metal);
        }
        else
            mark(g, x, 39, 0, p.metal);
    }
}
function paintFloor(g, w, site, p, seed) {
    for (let row = 0, y = w.minY; y < w.maxY; y += 15, row++) {
        for (let i = 0; i < 1 + w.width / 31; i++) {
            const x = i * 31 - (row % 2) * 15;
            const stone = (seed + i * 13 + row * 17) % 7;
            const h = Math.min(15, w.maxY - y);
            block(g, x, y, 30, h, stone > 3 ? p.tile : p.floor);
            if (stone === 2 || stone === 5) {
                block(g, x + 5, y + 2, 12, 1, p.rim);
                g.save();
                g.globalAlpha = .52;
                block(g, x + 9, y + 8, 3, 1, p.grain);
                g.restore();
            }
            if (site === 'grove' && stone === 6) {
                g.save();
                g.globalAlpha = .52;
                block(g, x + 4, y + 6, 8, 2, p.grain);
                block(g, x + 9, y + 4, 6, 2, p.grain);
                block(g, x + 5, y + 9, 4, 1, p.metal);
                g.restore();
            }
        }
    }
    block(g, 0, w.minY, Math.max(0, w.minX - 2), w.maxY - w.minY, p.shadow);
    block(g, w.maxX + 2, w.minY, w.width - w.maxX - 2, w.maxY - w.minY, p.shadow);
    block(g, 0, w.maxY, w.width, w.height - w.maxY, p.wall);
    block(g, 0, w.maxY + 1, w.width, 2, p.metal);
    for (let x = 14, i = 0; x < w.width - 8; x += 24, i++) {
        if ((i + seed) % 3 !== 0)
            mark(g, x, w.maxY + 10, (i % 2) * .35, p.rim);
    }
}
function drawSolid(g, solid, site, p) {
    if (solid.kind === 'capsule') {
        g.save();
        g.lineCap = 'round';
        for (const [color, width] of [[p.shadow, solid.radius * 2], [p.stone, solid.radius * 1.25], [p.rim, 1]]) {
            g.strokeStyle = color;
            g.lineWidth = width;
            g.beginPath();
            g.moveTo(solid.ax, solid.ay);
            g.lineTo(solid.bx, solid.by);
            g.stroke();
        }
        g.restore();
        return;
    }
    if (solid.kind === 'circle') {
        g.fillStyle = p.stone;
        g.beginPath();
        g.arc(solid.x, solid.y, solid.radius, 0, Math.PI * 2);
        g.fill();
        return;
    }
    const { x, y, width, height, id } = solid;
    block(g, x, y, width, height, p.shadow);
    block(g, x + 1, y + 1, width - 2, height - 3, p.rim);
    block(g, x + 3, y + 3, width - 6, height - 8, p.stone);
    block(g, x + 4, y + 4, width - 8, 2, p.metal);
    if (id.startsWith('tomb') && site === 'burial') {
        block(g, x + 7, y + 10, width - 14, height - 19, p.wall);
        mark(g, x + width / 2, y + height * .52, 0, p.metal);
    }
    else if (site === 'grove') {
        g.strokeStyle = p.grain;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x + 4, y + height - 5);
        g.lineTo(x + width * .4, y + height * .55);
        g.lineTo(x + width * .8, y + 5);
        g.stroke();
        block(g, x + width * .5, y + height * .37, 7, 2, p.grain);
    }
    else if (site === 'forge') {
        block(g, x + 5, y + height - 7, width - 10, 3, p.shadow);
        block(g, x + 7, y + height - 7, width - 14, 1, p.metal);
        mark(g, x + width / 2, y + height * .49, .25, p.metal);
    }
    else
        mark(g, x + width / 2, y + height * .49, 0, p.metal);
}
export function paintMidgardStonework(g, world, site, identity) {
    const p = MATERIALS[site], seed = hashSeed(identity) % 189;
    g.save();
    block(g, 0, 0, world.width, world.height, p.floor);
    paintWall(g, world, site, p, seed);
    paintFloor(g, world, site, p, seed);
    for (const solid of world.solids)
        drawSolid(g, solid, site, p);
    g.restore();
}
const layers = new WeakMap();
export function paintMidgard(g, world, site, identity) {
    const key = `${site}:${identity}`;
    let layer = layers.get(world);
    if (layer?.key !== key) {
        const surface = g.canvas.ownerDocument.createElement('canvas');
        surface.width = Math.ceil(world.width);
        surface.height = Math.ceil(world.height);
        const ink = surface.getContext('2d');
        if (!ink) {
            paintMidgardStonework(g, world, site, identity);
            return;
        }
        paintMidgardStonework(ink, world, site, identity);
        layer = { key, surface };
        layers.set(world, layer);
    }
    g.drawImage(layer.surface, 0, 0, world.width, world.height);
}
