/** Paint the same rectangles used by actor and projectile collision. */
export function paintChamberScenery(g, world) {
    for (const stone of world.solids) {
        if (stone.kind !== 'box' || !stone.id.startsWith('chamber-stone:'))
            continue;
        const { x, y, width: w, height: h } = stone;
        g.fillStyle = '#101b1a';
        g.fillRect(x, y, w, h);
        g.fillStyle = '#7e7661';
        g.fillRect(x + 1, y + 1, w - 2, h - 3);
        g.fillStyle = '#424d42';
        g.fillRect(x + 3, y + 3, w - 6, h - 8);
        g.fillStyle = '#a49671';
        g.fillRect(x + 4, y + 3, w - 8, 2);
        g.fillStyle = '#29352e';
        g.fillRect(x + 3, y + h - 8, w - 6, 4);
        g.strokeStyle = '#bbad81';
        g.lineWidth = 1;
        const midX = x + w / 2, midY = y + h / 2 - 1;
        g.beginPath();
        g.moveTo(midX, midY + 5);
        g.lineTo(midX, midY - 5);
        g.lineTo(midX + 4, midY - 2);
        g.lineTo(midX, midY + 1);
        g.stroke();
    }
}
