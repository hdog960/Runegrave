const flagstones = ['#455362', '#4d5b65', '#576369', '#47575c'];
export function paintJotunheim(g, world) {
    const { width, height, minY, maxY } = world;
    g.fillStyle = '#202a36';
    g.fillRect(0, 0, width, height);
    for (let y = minY + 3, row = 0; y < maxY - 3; y += 36, row++) {
        for (let x = -(row % 2) * 25, col = 0; x < width; x += 54, col++) {
            g.fillStyle = flagstones[(row * 11 + col * 7 + (col >> 1)) % flagstones.length];
            g.fillRect(x, y, 53, 35);
            g.fillStyle = '#6a7679';
            g.fillRect(x + 1, y + 1, 45, 2);
            g.fillStyle = '#35424d';
            g.fillRect(x + 49, y + 8, 3, 26);
        }
    }
    g.fillStyle = '#343f4b';
    g.fillRect(0, minY - 17, width, 14);
    g.fillStyle = '#819296';
    g.fillRect(0, minY - 16, width, 2);
    for (let x = 29; x < width; x += 82) {
        g.fillStyle = '#222c36';
        g.fillRect(x - 5, minY - 45, 34, 40);
        g.fillStyle = '#5a6870';
        g.fillRect(x, minY - 45, 22, 32);
        g.fillStyle = '#97a2a0';
        g.fillRect(x, minY - 45, 17, 2);
        g.fillRect(x + 2, minY - 27, 4, 10);
        g.fillStyle = '#273440';
        g.fillRect(x - 8, minY - 13, 38, 6);
    }
    g.fillStyle = '#748488';
    g.fillRect(0, maxY + 3, width, 4);
}
export function paintRockfalls(g, pads, time, reduced) {
    for (const pad of pads) {
        const { x, y, radius, warning, active } = pad;
        if (!warning && !active)
            continue;
        g.save();
        g.translate(x, y);
        g.fillStyle = active ? '#b89c75' : '#3f4651';
        g.strokeStyle = active ? '#f6d7a2' : '#e0ba83';
        g.lineWidth = warning ? 2 : 1.5;
        if (warning)
            g.setLineDash([5, 4]);
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.setLineDash([]);
        if (active) {
            const bounce = reduced ? 0 : Math.round(Math.abs(Math.sin(time * 22)) * 5);
            g.fillStyle = '#726b64';
            g.beginPath();
            g.moveTo(-12, 6 - bounce);
            g.lineTo(-7, -9 - bounce);
            g.lineTo(6, -13 - bounce);
            g.lineTo(14, -1 - bounce);
            g.lineTo(10, 9 - bounce);
            g.closePath();
            g.fill();
            g.strokeStyle = '#eee0bd';
            g.stroke();
        }
        g.restore();
    }
}
export function paintCairnGate(g, world, operationCount) {
    const y = world.minY + 8, x = world.width / 2;
    g.fillStyle = '#293541';
    g.fillRect(x - 84, y - 3, 168, 43);
    g.fillStyle = '#717675';
    g.fillRect(x - 82, y - 2, 19, 41);
    g.fillRect(x + 63, y - 2, 19, 41);
    g.fillStyle = '#b9bab0';
    g.fillRect(x - 80, y - 2, 160, 5);
    const base = y + 32 - operationCount * 9;
    g.fillStyle = '#4a565d';
    g.fillRect(x - 60, y + 3, 120, Math.max(0, base - y));
    g.fillStyle = '#ba9a71';
    g.fillRect(x - 60, base, 120, 3);
    for (let index = 0; index < 3; index++) {
        const chainX = x - 36 + 36 * index;
        g.fillStyle = index < operationCount ? '#e6c297' : '#828d96';
        g.fillRect(chainX - 2, y + 2, 4, 31);
        for (let offset = 6; offset < 29; offset += 6)
            g.fillRect(chainX - 4, y + offset, 8, 2);
    }
}
