export function paintChamberProp(g, prop) {
    const { point, kind, radius, hp, maxHp } = prop;
    const ward = kind === 'wardstone';
    g.save();
    g.translate(Math.round(point.x), Math.round(point.y));
    g.fillStyle = '#101d1c';
    g.fillRect(-radius, -radius + 2, 2 * radius, 2 * radius);
    if (hp > 0) {
        g.fillStyle = ward ? '#544b4d' : '#7d6344';
        g.fillRect(-radius + 2, -radius + 1, 2 * radius - 4, 2 * radius - 4);
        g.strokeStyle = ward ? '#dbb985' : '#d0a86a';
        g.lineWidth = 2;
        g.strokeRect(-radius + 2, -radius + 1, 2 * radius - 4, 2 * radius - 4);
        g.beginPath();
        if (ward) {
            g.moveTo(0, -8);
            g.lineTo(0, 6);
            g.moveTo(-6, -2);
            g.lineTo(6, -2);
        }
        else {
            g.moveTo(-7, -7);
            g.lineTo(7, 7);
            g.moveTo(7, -7);
            g.lineTo(-7, 7);
        }
        g.stroke();
        if (hp < maxHp) {
            g.strokeStyle = '#201a1b';
            g.beginPath();
            g.moveTo(-5, -10);
            g.lineTo(-3, -2);
            g.lineTo(3, 1);
            g.lineTo(5, 8);
            g.stroke();
        }
    }
    else {
        g.fillStyle = '#655845';
        g.fillRect(-8, 3, 4, 3);
        g.fillRect(1, 2, 6, 3);
        g.fillRect(7, 5, 4, 2);
    }
    g.restore();
}
/** The masonry cue sits at the same location as its discoverable doorway. */
export function paintCrackedPassage(g, point) {
    g.save();
    g.translate(Math.round(point.x), Math.round(point.y));
    g.fillStyle = '#303736';
    g.fillRect(-20, -15, 40, 26);
    g.strokeStyle = '#736759';
    g.strokeRect(-19, -14, 38, 24);
    g.beginPath();
    g.moveTo(-18, -6);
    g.lineTo(18, -6);
    g.moveTo(-18, 2);
    g.lineTo(18, 2);
    g.stroke();
    g.strokeStyle = '#c4a475';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(1, -14);
    g.lineTo(-4, -5);
    g.lineTo(3, -1);
    g.lineTo(-2, 5);
    g.lineTo(4, 10);
    g.stroke();
    g.restore();
}
