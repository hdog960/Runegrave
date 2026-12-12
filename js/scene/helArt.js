import { rngStream } from '../core/rng.js';
const floorCache = new Map();
export function paintGjollLoom(g, x, y, woven) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.fillStyle = '#151c29';
    g.beginPath();
    g.ellipse(0, 9, 54, 13, 0, 0, Math.PI * 2);
    g.fill();
    stone(g, -46, -10, 92, 20);
    for (const side of [-1, 1]) {
        const post = side * 39;
        g.fillStyle = '#171a27';
        g.fillRect(post - 6, -60, 12, 57);
        g.fillStyle = '#8c799a';
        g.fillRect(post - 4, -60, 8, 54);
        g.fillStyle = '#b2a0ba';
        g.fillRect(post - 4, -57, 2, 48);
        g.fillStyle = '#cec5d2';
        g.fillRect(post - 5, -59, 10, 4);
    }
    g.fillStyle = '#6d637e';
    g.fillRect(-38, -54, 76, 5);
    g.fillRect(-38, -16, 76, 5);
    for (let i = -5; i <= 5; i++) {
        g.fillStyle = i % 2 === 0 ? '#9788a3' : '#615674';
        g.fillRect(i * 5, -49, 1, 33);
    }
    g.strokeStyle = woven ? '#d1bcdf' : '#756584';
    g.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
        g.beginPath();
        for (let index = -4; index <= 4; index++) {
            const point = [index * 6, -42 + row * 5 + Math.abs(index) % 2 * 3];
            if (index === -4)
                g.moveTo(...point);
            else
                g.lineTo(...point);
        }
        g.stroke();
    }
    g.restore();
}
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
export function paintNastrond(g, world, identity, guardian) {
    const { width, height, minY, maxY } = world;
    const key = `shore:${identity}:${width}:${height}`;
    let bitmap = floorCache.get(key);
    if (!bitmap) {
        if (floorCache.size >= 20)
            floorCache.delete(floorCache.keys().next().value);
        bitmap = document.createElement('canvas');
        bitmap.width = Math.ceil(width);
        bitmap.height = Math.ceil(height);
        const brush = bitmap.getContext('2d');
        const rng = rngStream(identity, 'nastrond-shingle');
        brush.fillStyle = '#161a24';
        brush.fillRect(0, 0, width, height);
        brush.fillStyle = '#393136';
        brush.fillRect(0, minY, width, maxY - minY);
        const shelf = (x) => minY + 20 + Math.sin(x / 43) * 5 + Math.cos(x / 96) * 10;
        const slack = (x) => maxY - 20 + Math.sin(x / 57) * 8;
        for (let x = 0; x < width; x += 3) {
            const upper = Math.round(shelf(x)), lower = Math.round(slack(x));
            brush.fillStyle = '#26323e';
            brush.fillRect(x, minY - 6, 3, upper - minY + 6);
            brush.fillRect(x, lower, 3, maxY - lower + 7);
            brush.fillStyle = '#526166';
            brush.fillRect(x, upper - 2, 3, 1);
            brush.fillRect(x, lower + 3, 3, 1);
            if (rng.int(4) === 0) {
                brush.fillStyle = '#3a4856';
                brush.fillRect(x, upper - 8 - rng.int(6), 5, 1);
            }
        }
        for (let row = 0, y = minY + 15; y < maxY - 10; y += 7, row++) {
            for (let x = 5 + row % 2 * 8; x < width - 5; x += 17) {
                if (y < shelf(x) + 5 || y > slack(x) - 3 || rng.int(4) === 0)
                    continue;
                brush.fillStyle = rng.int(3) === 0 ? '#685052' : '#514147';
                brush.fillRect(x + rng.int(5), y + rng.int(4), 2 + rng.int(4), 1);
            }
        }
        for (const x of [width * .21, width * .73]) {
            const y = shelf(x) - 6;
            for (let row = 0; row < 5; row++) {
                brush.fillStyle = row % 2 === 0 ? '#59494b' : '#4c3e46';
                brush.fillRect(x - 19, y + row * 5, 38, 4);
            }
            brush.fillStyle = '#776062';
            brush.fillRect(x - 20, y, 2, 24);
            brush.fillRect(x + 18, y, 2, 24);
        }
        if (guardian) {
            const x = width / 2, y = minY + 7;
            stone(brush, x - 20, y - 12, 40, 18);
            brush.fillStyle = '#ad9d83';
            for (let offset = -12; offset <= 12; offset += 6)
                brush.fillRect(x + offset, y - 8, 2, 8);
            brush.fillRect(x - 14, y - 5, 29, 1);
        }
        for (const body of world.solids) {
            if (body.id.startsWith('wall:'))
                continue;
            if (body.kind === 'box') {
                stone(brush, body.x, body.y, body.width, body.height);
                brush.fillStyle = '#827061';
                brush.fillRect(body.x + 3, body.y + 3, Math.max(0, body.width - 6), 2);
            }
            else if (body.kind === 'circle') {
                brush.fillStyle = '#514955';
                brush.beginPath();
                brush.arc(body.x, body.y, body.radius, 0, 2 * Math.PI);
                brush.fill();
            }
            else {
                brush.lineCap = 'round';
                brush.lineWidth = body.radius * 2;
                brush.strokeStyle = '#514955';
                brush.beginPath();
                brush.moveTo(body.ax, body.ay);
                brush.lineTo(body.bx, body.by);
                brush.stroke();
            }
        }
        floorCache.set(key, bitmap);
    }
    g.drawImage(bitmap, 0, 0);
}
export function paintUndertow(g, pools) {
    for (const { x, y, radius, warning, active } of pools) {
        g.save();
        g.fillStyle = active ? '#b488c995' : warning ? '#524561b0' : '#232936b8';
        g.strokeStyle = active ? '#f5d8ff' : warning ? '#d9b5ec' : '#697588';
        g.lineWidth = active ? 2 : 1;
        if (warning && !active)
            g.setLineDash([4, 3]);
        g.beginPath();
        g.arc(x, y, radius, 0, 2 * Math.PI);
        g.fill();
        g.stroke();
        g.setLineDash([]);
        for (const dy of [-3, 4]) {
            g.beginPath();
            g.moveTo(x - 9, y + dy);
            g.lineTo(x - 5, y + dy - 2);
            g.lineTo(x, y + dy);
            g.lineTo(x + 5, y + dy - 2);
            g.lineTo(x + 9, y + dy);
            g.stroke();
        }
        g.restore();
    }
}
export function paintSuretyCrypt(g, world, claimed) {
    const x = Math.round(world.width / 2), y = world.minY + 17;
    g.fillStyle = '#26323b';
    g.fillRect(x - 72, y - 7, 144, 38);
    g.fillStyle = '#747788';
    g.fillRect(x - 66, y - 6, 131, 4);
    g.fillRect(x - 59, y - 1, 9, 26);
    g.fillRect(x + 50, y - 1, 9, 26);
    g.fillStyle = '#a7a6b3';
    g.fillRect(x - 38, y + 23, 76, 4);
    g.fillStyle = claimed ? '#77708c' : '#a8c4ce';
    g.beginPath();
    g.ellipse(x, y + 11, 19, 9, 0, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = '#394154';
    g.beginPath();
    g.ellipse(x, y + 11, 14, 6, 0, 0, 2 * Math.PI);
    g.fill();
    if (!claimed) {
        g.fillStyle = '#d4d7ee';
        g.fillRect(x - 2, y + 2, 4, 14);
        g.fillStyle = '#8b95bc';
        g.fillRect(x - 7, y + 8, 14, 3);
    }
}
