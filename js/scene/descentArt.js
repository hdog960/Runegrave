import { rngStream } from '../core/rng.js';
import { doorEntryArrow, inwardApproach } from './doorArt.js';
const stone = (abyss, mortar, wall, slabs, edge, vein, lamp, architecture) => ({ abyss, mortar, wall, slabs, edge, vein, lamp, architecture });
const THEMES = {
    burial: stone('#10101a', '#191923', '#302b37', ['#34303b', '#373440', '#3a3540'], '#5e525a', '#8b6b55', '#ffc170', 'vault'),
    grove: stone('#0e1420', '#182026', '#29343a', ['#2d373a', '#303c3c', '#344142'], '#52635a', '#73846c', '#ffb970', 'roots'),
    forge: stone('#170f18', '#211b24', '#3f3039', ['#3b2d35', '#43343b', '#49373c'], '#745351', '#976750', '#ff9b5a', 'forge'),
    niflheim: stone('#0c1b30', '#142439', '#283c54', ['#293b50', '#304459', '#34495e'], '#658498', '#7096ab', '#bcf2ef', 'ice'),
    svartalfheim: stone('#1a1217', '#23191f', '#443038', ['#3b2e38', '#423139', '#47373c'], '#795547', '#9a6248', '#ffad70', 'forge'),
    alfheim: stone('#24162a', '#322339', '#503a4d', ['#4a354b', '#533d53', '#574259'], '#8b647a', '#a88186', '#ffe3ab', 'columns'),
    vanaheim: stone('#101d23', '#192923', '#30483b', ['#354437', '#394b3b', '#3c5044'], '#677953', '#8d8c5f', '#d9e3a3', 'roots'),
    jotunheim: stone('#151823', '#232b37', '#3c4959', ['#39434d', '#404957', '#464d5b'], '#7b8390', '#9693a2', '#d2e8ed', 'jotun'),
    muspelheim: stone('#1b0d13', '#2a1d28', '#4a303a', ['#402d37', '#49313a', '#503741'], '#835350', '#ae5b4b', '#ff845a', 'forge'),
    helheim: stone('#130f27', '#1c1c32', '#353049', ['#302a42', '#383149', '#3e354f'], '#665873', '#82719c', '#d4b6f6', 'shore'),
    asgard: stone('#181625', '#251f2c', '#49404f', ['#423843', '#49404a', '#50434b'], '#78646b', '#a6896f', '#ffe0a7', 'columns'),
    serpent: stone('#0e1724', '#1d2734', '#374251', ['#313d49', '#374652', '#3b4a57'], '#6b797c', '#8d9985', '#cde0aa', 'ribs')
};
// Each atlas contains four separate full-width painted elevations. The game
// composites them above the walking boundary so their details stay scenic.
const WALL_ART = {
    burial: ['stone', 0], grove: ['stone', 0], forge: ['wild', 0],
    niflheim: ['stone', 1], svartalfheim: ['wild', 0], alfheim: ['wild', 2], vanaheim: ['wild', 1],
    jotunheim: ['stone', 1], muspelheim: ['wild', 0], helheim: ['stone', 3], asgard: ['stone', 2], serpent: ['wild', 3]
};
const FLOOR_ART = {
    burial: 0, grove: 3, forge: 3, niflheim: 1, svartalfheim: 3, alfheim: 2, vanaheim: 3, jotunheim: 0,
    muspelheim: 3, helheim: 2, asgard: 2, serpent: 1
};
const atlases = new Map();
function environmentAtlas(document, kind) {
    let image = atlases.get(kind);
    if (!image) {
        image = document.createElement('img');
        image.src = new URL('../../art/realm-' + kind + '.webp', import.meta.url).href;
        atlases.set(kind, image);
    }
    return image;
}
const available = (image) => image.complete && image.naturalWidth > 0;
function paintWallPanorama(g, world, image, row, rng) {
    const stripe = image.naturalHeight / 4;
    const height = world.minY - 4;
    const ratio = world.width / height;
    const crop = Math.min(image.naturalWidth, Math.round((stripe - 6) * ratio));
    const offset = Math.round((image.naturalWidth - crop) * (.2 + .6 * rng.next()));
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(image, offset, row * stripe + 3, crop, stripe - 6, 0, 0, world.width, height);
    g.restore();
}
function rect(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function stroke(g, points, color, width = 1) {
    const [first, ...rest] = points;
    if (!first)
        return;
    g.beginPath();
    g.moveTo(Math.round(first.x), Math.round(first.y));
    for (const { x, y } of rest)
        g.lineTo(Math.round(x), Math.round(y));
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
}
function stoneBlock(g, x, y, w, h, p, rng) {
    rect(g, x, y, w, h, p.mortar);
    rect(g, x + 1, y, w - 2, h - 2, p.wall);
    rect(g, x + 2, y, w - 4, 1, p.edge);
    rect(g, x + w * .32, y + h - 2, w * .55, 1, p.abyss);
    const mark = 3 + rng.int(Math.max(1, Math.floor(w) - 8));
    rect(g, x + mark, y + 2, Math.min(4, w - mark - 1), 1, p.vein);
}
function carveWall(g, world, p, rng) {
    const { width, minY } = world;
    const rowHeight = Math.max(8, Math.floor((minY - 12) / 4));
    for (let row = 0, y = -2; y < minY - 9; row++, y += rowHeight) {
        for (let x = row % 2 ? -27 : -8; x < width; x += 32) {
            stoneBlock(g, x, y, 30, rowHeight, p, rng);
        }
    }
    for (let x = 32; x < width - 24; x += 71 + rng.int(23)) {
        const footing = minY - 7;
        switch (p.architecture) {
            case 'roots': {
                const bend = x + rng.int(20) - 9;
                const roots = [{ x: x - 9, y: 0 }, { x: bend, y: footing * .51 }, { x: x + 7, y: footing }, { x: x + 21, y: footing + 10 }];
                stroke(g, roots, p.abyss, 10);
                stroke(g, roots, p.mortar, 6);
                stroke(g, [{ x: x - 10, y: 0 }, { x: bend - 2, y: footing * .51 }, { x: x + 5, y: footing }, { x: x + 13, y: footing + 6 }], p.vein);
                for (let i = 0; i < 4; i++)
                    rect(g, x + rng.int(23) - 11, footing - 10 + rng.int(16), 3 + rng.int(5), 2, p.edge);
                break;
            }
            case 'ice': {
                for (let i = 0; i < 4; i++) {
                    const center = x + i * 12 - 18, height = 16 + rng.int(Math.max(8, footing));
                    const shards = [{ x: center - 8, y: footing }, { x: center - 5, y: footing - height * .55 },
                        { x: center + 1, y: footing - height }, { x: center + 7, y: footing - height * .34 }, { x: center + 8, y: footing }];
                    g.fillStyle = i % 2 ? p.edge : p.wall;
                    g.beginPath();
                    g.moveTo(shards[0].x, shards[0].y);
                    for (const point of shards.slice(1))
                        g.lineTo(point.x, point.y);
                    g.closePath();
                    g.fill();
                    stroke(g, [shards[2], { x: center + 1, y: footing }], p.vein, 1.4);
                }
                break;
            }
            case 'forge': {
                rect(g, x - 19, footing - 27, 38, 26, p.abyss);
                rect(g, x - 16, footing - 26, 32, 21, p.mortar);
                rect(g, x - 13, footing - 8, 26, 2, p.vein);
                for (const offset of [-10, -5, 0, 5, 10]) {
                    rect(g, x + offset, footing - 21, 2, 12, p.edge);
                    rect(g, x + offset + 1, footing - 21, 1, 3, p.lamp);
                }
                break;
            }
            case 'ribs':
                stroke(g, [{ x: x - 15, y: footing + 5 }, { x: x - 11, y: footing - 15 },
                    { x, y: footing - 34 }, { x: x + 17, y: footing - 43 }], p.edge, 6);
                stroke(g, [{ x: x - 14, y: footing - 2 }, { x: x - 9, y: footing - 16 }, { x: x + 4, y: footing - 35 }], p.vein, 2);
                break;
            case 'jotun':
                stoneBlock(g, x - 12, footing - 48, 23, 44, p, rng);
                stroke(g, [{ x: x - 5, y: footing - 38 }, { x: x + 2, y: footing - 24 }, { x: x - 2, y: footing - 15 }], p.abyss, 2);
                rect(g, x - 15, footing - 6, 30, 5, p.edge);
                break;
            case 'shore':
                rect(g, x - 23, footing - 22, 46, 21, p.abyss);
                stroke(g, [{ x: x - 21, y: footing - 23 }, { x: x - 2, y: footing - 29 }, { x: x + 21, y: footing - 23 }], p.edge, 3);
                for (let i = 0; i < 3; i++)
                    rect(g, x - 19 + i * 13, footing - 4, 10, 1, p.vein);
                break;
            case 'columns':
                stoneBlock(g, x - 9, 4, 18, footing - 6, p, rng);
                rect(g, x - 11, footing - 6, 21, 6, p.edge);
                rect(g, x - 4, 9, 1, footing - 18, p.vein);
                rect(g, x + 3, 9, 1, footing - 18, p.mortar);
                break;
            case 'vault':
                rect(g, x - 15, footing - 28, 30, 25, p.mortar);
                stoneBlock(g, x - 15, footing - 30, 30, 6, p, rng);
                rect(g, x - 14, footing - 24, 4, 21, p.edge);
                rect(g, x + 10, footing - 24, 4, 21, p.edge);
                stroke(g, [{ x: x - 4, y: footing - 11 }, { x, y: footing - 19 }, { x: x + 4, y: footing - 11 }, { x, y: footing - 7 }, { x: x - 4, y: footing - 11 }], p.vein);
                break;
        }
    }
    rect(g, 0, minY - 8, width, 8, p.mortar);
    rect(g, 0, minY - 8, width, 1, p.edge);
    rect(g, 0, minY - 1, width, 2, p.abyss);
}
function paintFloor(g, world, p, rng, tile, atlas) {
    const { minX, maxX, minY, maxY, width } = world;
    rect(g, minX, minY, maxX - minX, maxY - minY, p.mortar);
    const crystal = p.architecture === 'ice', wild = p.architecture === 'roots' || p.architecture === 'ribs';
    if (atlas) {
        const cellW = atlas.naturalWidth / 2, cellH = atlas.naturalHeight / 2;
        const w = maxX - minX, h = maxY - minY;
        const ratio = w / h;
        const sx = (tile % 2) * cellW + 3, sy = Math.floor(tile / 2) * cellH + 3;
        const sampleW = Math.min(cellW - 6, (cellH - 6) * ratio);
        const sampleH = sampleW / ratio;
        g.imageSmoothingEnabled = false;
        g.drawImage(atlas, sx + (cellW - 6 - sampleW) * rng.next(), sy + (cellH - 6 - sampleH) * rng.next(), sampleW, sampleH, minX, minY, w, h);
        g.globalAlpha = .52;
        rect(g, minX, minY, w, h, p.slabs[1]);
        g.globalAlpha = 1;
    }
    else {
        const interval = p.architecture === 'jotun' ? 62 : wild ? 47 : 39;
        const rise = crystal ? 31 : wild ? 23 : 19;
        for (let row = 0, y = minY + 2; y < maxY; row++, y += rise) {
            for (let x = minX - (row % 2) * Math.floor(interval * .54); x < maxX; x += interval) {
                const jog = wild ? rng.int(12) - 6 : 0;
                const left = Math.max(x + jog, minX), right = Math.min(x + interval - 2 + jog, maxX);
                if (right - left < 5)
                    continue;
                const height = Math.min(rise - 1, maxY - y);
                rect(g, left, y, right - left, height, p.slabs[rng.int(p.slabs.length)]);
                if (height < 5)
                    continue;
                g.globalAlpha = crystal ? .2 : .32;
                if (!crystal)
                    rect(g, left + 1, y + 1, Math.min(right - left - 2, 5 + rng.int(16)), 1, p.edge);
                rect(g, right - 3, y + 2, 2, 1, p.edge);
                if (crystal || rng.int(3) === 0) {
                    const tip = Math.min(right - 3, left + (crystal ? 27 : 12));
                    stroke(g, [{ x: left + 3, y: y + height - 2 }, { x: left + 8, y: y + height - 7 }, { x: tip, y: y + height - 11 }], crystal ? p.vein : p.abyss);
                }
                g.globalAlpha = 1;
            }
        }
    }
    if (p.architecture === 'columns' || p.architecture === 'shore') {
        const x = width / 2, y = (minY + maxY) / 2, extent = Math.min(58, (maxY - minY) * .36);
        g.globalAlpha = .36;
        for (const k of [.74, 1]) {
            const d = extent * k;
            stroke(g, [{ x, y: y - d }, { x: x + d, y }, { x, y: y + d }, { x: x - d, y }, { x, y: y - d }], p.vein, 1.2);
        }
    }
    else if (!crystal && !wild) {
        const walkWidth = width * .25;
        g.globalAlpha = .27;
        for (const x of [width / 2 - walkWidth / 2, width / 2 + walkWidth / 2]) {
            rect(g, x, minY + 4, 1, maxY - minY - 8, p.vein);
            for (let y = minY + 15; y < maxY - 8; y += 23) {
                stroke(g, [{ x: x - 4, y: y - 4 }, { x: x + 3, y }, { x: x - 4, y: y + 4 }], p.vein);
            }
        }
    }
    g.globalAlpha = .43;
    for (let i = 0; i < 175; i++) {
        const x = minX + 2 + rng.int(Math.max(1, Math.floor(maxX - minX - 4)));
        const y = minY + 3 + rng.int(Math.max(1, Math.floor(maxY - minY - 6)));
        rect(g, x, y, 1 + rng.int(3), 1, i % 3 ? p.mortar : p.edge);
    }
    g.globalAlpha = 1;
    rect(g, 0, maxY, width, 5, p.abyss);
    rect(g, 0, maxY + 1, width, 1, p.edge);
}
function obstacle(g, solid, p, rng) {
    if (solid.kind === 'capsule') {
        const points = [{ x: solid.ax, y: solid.ay }, { x: solid.bx, y: solid.by }];
        g.lineCap = 'round';
        stroke(g, points, p.abyss, 2 * solid.radius);
        stroke(g, points, p.wall, 1.48 * solid.radius);
        stroke(g, points, p.edge, Math.max(1, solid.radius * .38));
        return;
    }
    if (solid.kind === 'circle') {
        const { x, y, radius } = solid;
        g.fillStyle = p.abyss;
        g.beginPath();
        g.ellipse(x, y + 2, radius, radius * .62, 0, 0, 2 * Math.PI);
        g.fill();
        g.fillStyle = p.wall;
        g.beginPath();
        g.arc(x, y, radius - 1, 0, 2 * Math.PI);
        g.fill();
        rect(g, x - radius * .6, y - radius * .5, radius, 2, p.edge);
        return;
    }
    const { x, y, width, height } = solid;
    stoneBlock(g, x, y, width, height, p, rng);
    if (width > 12 && height > 9) {
        rect(g, x + 3, y + 3, width - 6, height - 6, p.slabs[0]);
        stroke(g, [{ x: x + 4, y: y + 5 }, { x: x + width * .55, y: y + 5 }, { x: x + width * .75, y: y + 8 }], p.edge);
    }
}
const backdrops = new WeakMap();
export function paintDescentRoom(g, world, biome, site, identity) {
    const theme = biome === 'midgard' ? site ?? 'burial' : biome;
    const [atlas, row] = WALL_ART[theme];
    const image = environmentAtlas(g.canvas.ownerDocument, atlas);
    const floorArt = environmentAtlas(g.canvas.ownerDocument, 'floors');
    const ready = available(image), floorReady = available(floorArt);
    const key = theme + ':' + identity + ':' + ready + ':' + floorReady;
    let layer = backdrops.get(world);
    if (layer?.key !== key) {
        const canvas = g.canvas.ownerDocument.createElement('canvas');
        canvas.width = Math.ceil(world.width);
        canvas.height = Math.ceil(world.height);
        const ink = canvas.getContext('2d', { alpha: false });
        if (!ink)
            return false;
        const p = THEMES[theme], rng = rngStream(identity, 'descent-masonry');
        rect(ink, 0, 0, world.width, world.height, p.abyss);
        carveWall(ink, world, p, rng);
        if (ready)
            paintWallPanorama(ink, world, image, row, rng);
        paintFloor(ink, world, p, rng, FLOOR_ART[theme], floorReady ? floorArt : undefined);
        const { width, height, minY } = world;
        const shade = ink.createRadialGradient(width * .50, height * .53, height * .22, width * .50, height * .53, width * .64);
        shade.addColorStop(0, '#07091200');
        shade.addColorStop(1, '#080812a6');
        ink.fillStyle = shade;
        ink.fillRect(0, 0, width, height);
        for (const x of [width * .14, width * .82]) {
            const fire = ink.createRadialGradient(x, minY - 9, 1, x, minY - 5, 48);
            fire.addColorStop(0, p.lamp + '40');
            fire.addColorStop(1, p.lamp + '00');
            ink.fillStyle = fire;
            ink.fillRect(x - 49, minY - 55, 98, 98);
            rect(ink, x - 4, minY - 8, 9, 5, p.abyss);
            rect(ink, x - 3, minY - 11, 7, 3, p.vein);
            rect(ink, x - 1, minY - 17, 3, 7, p.lamp);
            rect(ink, x + 1, minY - 20, 2, 2, p.lamp);
        }
        for (const solid of world.solids)
            obstacle(ink, solid, p, rng);
        layer = { key, canvas };
        backdrops.set(world, layer);
    }
    g.drawImage(layer.canvas, 0, 0, world.width, world.height);
    return true;
}
export function paintDescentGate(g, world, point, direction, open, time, biome, site, caption) {
    const p = THEMES[biome === 'midgard' ? site ?? 'burial' : biome];
    const x = Math.max(26, Math.min(world.width - 26, point.x));
    const pulse = open ? '#b3ebbd' : '#e3a686';
    g.save();
    g.translate(Math.round(x), Math.round(point.y));
    for (const distance of [23, 31]) {
        const step = inwardApproach(direction, distance);
        rect(g, step.x - 13, step.y - 1, 26, 2, p.mortar);
    }
    const [tip, first, last] = doorEntryArrow(direction, 36);
    g.globalAlpha = open ? .88 : .32;
    g.fillStyle = pulse;
    g.beginPath();
    g.moveTo(tip.x, tip.y);
    g.lineTo(first.x, first.y);
    g.lineTo(last.x, last.y);
    g.fill();
    g.globalAlpha = 1;
    rect(g, -22, 8, 44, 6, p.abyss);
    rect(g, -20, -18, 40, 29, p.mortar);
    rect(g, -15, -23, 30, 8, p.wall);
    rect(g, -12, -26, 24, 5, p.edge);
    rect(g, -12, -18, 24, 29, p.abyss);
    for (const jamb of [-21, 15]) {
        rect(g, jamb, -20, 6, 31, p.wall);
        rect(g, jamb, -20, 2, 29, p.edge);
        for (const y of [-13, -4, 5])
            rect(g, jamb, y, 6, 1, p.mortar);
        rect(g, jamb - 1, 10, 9, 3, p.edge);
        rect(g, jamb + 2, -9, 2, 4, pulse);
    }
    if (open) {
        rect(g, -12, -17, 24, 27, p.abyss);
        rect(g, -8, -16, 16, 25, '#385948');
        rect(g, -6, -14, 12, 22, '#253b35');
        rect(g, -11, -2, 22, 10, `rgba(143,252,167,${.38 + .17 * Math.sin(time * 3.4)})`);
        rect(g, -9, 8, 18, 3, pulse);
    }
    else {
        for (let y = -14; y < 10; y += 5)
            rect(g, -12, y, 24, 2, p.wall);
        stroke(g, [{ x: -7, y: -12 }, { x: 7, y: 4 }], p.edge, 2);
        stroke(g, [{ x: 7, y: -12 }, { x: -7, y: 4 }], p.edge, 2);
        rect(g, -2, -6, 4, 5, pulse);
    }
    const word = open ? caption : 'LOCKED';
    g.font = 'bold 8px system-ui,sans-serif';
    const width = Math.min(88, Math.ceil(g.measureText(word).width) + 10);
    rect(g, -width / 2, -36, width, 11, p.abyss);
    rect(g, -width / 2, -25, width, 1, p.edge);
    g.textAlign = 'center';
    g.fillStyle = pulse;
    g.fillText(word, 0, -28, width - 5);
    g.restore();
}
