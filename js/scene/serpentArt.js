import { serpentFlow } from '../run/serpentFlow.js';
export function paintSerpent(g, world, heart) {
    const { width, height, minY, maxY } = world;
    g.fillStyle = heart ? '#252e33' : '#263632';
    g.fillRect(0, 0, width, height);
    for (let y = minY + 3, row = 0; y < maxY; y += 19, row++) {
        g.fillStyle = row % 2 === 0 ? (heart ? '#3c454a' : '#3e5146') : (heart ? '#353d46' : '#354840');
        g.fillRect(0, y, width, 18);
        g.strokeStyle = row % 2 === 0 ? '#6c7f65' : '#465c52';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, y + 7);
        for (let x = 0; x <= width; x += 16)
            g.lineTo(x, y + 8 + Math.sin(x / 37 + row) * 5);
        g.stroke();
    }
    for (let x = -6; x < width; x += 54) {
        g.strokeStyle = heart ? '#758278' : '#78816a';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x, minY - 16);
        g.quadraticCurveTo(x + 13, minY - 6, x + 24, minY + 8);
        g.stroke();
        g.beginPath();
        g.moveTo(x, maxY + 11);
        g.quadraticCurveTo(x + 13, maxY + 6, x + 24, maxY - 5);
        g.stroke();
    }
}
export function paintSerpentCurrent(g, world, seconds, heart) {
    const { warn, direction, current } = serpentFlow(seconds, heart);
    if (!warn && current.x === 0)
        return;
    g.strokeStyle = warn ? '#dacb8b' : '#baded1';
    g.lineWidth = warn ? 2 : 1.5;
    for (const fraction of [.26, .50, .74]) {
        const x = world.width * fraction, y = world.minY + 13;
        g.beginPath();
        g.moveTo(x - direction * 10, y);
        g.lineTo(x + direction * 10, y);
        g.lineTo(x + direction * 5, y - 5);
        g.moveTo(x + direction * 10, y);
        g.lineTo(x + direction * 5, y + 5);
        g.stroke();
    }
}
export function paintSerpentPools(g, pads) {
    for (const { x, y, radius, active, warning } of pads) {
        g.fillStyle = active ? '#77965a' : warning ? '#4d634c' : '#303f3b';
        g.strokeStyle = active ? '#d6e884' : warning ? '#e2ce8e' : '#718260';
        g.lineWidth = warning ? 2 : 1;
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        if (active || warning) {
            g.fillStyle = active ? '#bace74' : '#a69263';
            g.fillRect(x - 5, y - 6, 3, 3);
            g.fillRect(x + 5, y - 1, 2, 2);
            g.fillRect(x - 2, y + 5, 3, 3);
        }
    }
}
