export function paintRealityLoom(g, world, rewritten, time, reduced) {
    const x = world.width / 2, y = world.minY + 28;
    g.save();
    g.translate(x, y);
    g.fillStyle = '#2e2f3b';
    g.fillRect(-77, -20, 154, 47);
    g.fillStyle = '#716355';
    g.fillRect(-74, -20, 11, 46);
    g.fillRect(63, -20, 11, 46);
    g.fillRect(-74, -20, 148, 4);
    g.fillStyle = '#aba28a';
    g.fillRect(-66, -18, 132, 2);
    const bend = reduced ? 0 : Math.sin(time * 1.7) * 3;
    for (let i = -7; i <= 7; i++) {
        g.strokeStyle = rewritten ? (i % 2 === 0 ? '#d9be91' : '#8f646b') : (i % 2 === 0 ? '#cfb3dc' : '#8b7f9f');
        g.lineWidth = i === 0 ? 1.8 : 1.1;
        g.beginPath();
        g.moveTo(i * 8, -15);
        g.quadraticCurveTo(i * 6 + bend, 3, i * 8, 23);
        g.stroke();
    }
    g.fillStyle = rewritten ? '#ead0a4' : '#b5c5da';
    g.fillRect(-4, -1, 8, 8);
    g.restore();
}
