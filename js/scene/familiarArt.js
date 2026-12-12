import { FAMILIARS } from '../content/familiars.js';
export function paintWolfPack(g, hero, quarry, progress) {
    const direction = quarry && quarry.x < hero.x ? -1 : 1;
    const closing = quarry ? Math.sin(Math.PI * progress) : 0;
    for (const side of [-1, 1]) {
        const start = { x: hero.x + side * 19, y: hero.y + side * 8 };
        const x = quarry ? start.x + (quarry.x - start.x) * closing : start.x;
        const y = quarry ? start.y + (quarry.y + side * 8 - start.y) * closing : start.y;
        g.save();
        g.translate(Math.round(x), Math.round(y));
        g.scale(direction, 1);
        g.fillStyle = '#241d27';
        g.fillRect(-10, 4, 20, 3);
        g.fillStyle = side < 0 ? '#8b826c' : '#657d7e';
        g.beginPath();
        g.moveTo(-12, -2);
        g.lineTo(-8, -4);
        g.lineTo(3, -3);
        g.lineTo(5, -8);
        g.lineTo(7, -5);
        g.lineTo(9, -6);
        g.lineTo(12, 0);
        g.lineTo(5, 1);
        g.lineTo(4, 5);
        g.lineTo(1, 5);
        g.lineTo(1, 2);
        g.lineTo(-5, 2);
        g.lineTo(-7, 5);
        g.lineTo(-10, 5);
        g.lineTo(-8, 1);
        g.closePath();
        g.fill();
        g.fillStyle = '#eac387';
        g.fillRect(8, -3, 2, 1);
        g.restore();
    }
}
export function paintFamiliars(g, poses, time, reduced) {
    for (const { id, point, flash, strike } of poses) {
        const ink = FAMILIARS[id].ink;
        const x = Math.round(point.x), y = Math.round(point.y);
        g.save();
        g.translate(x, y);
        if (strike && flash > 0) {
            g.globalAlpha = flash * 3;
            g.strokeStyle = ink;
            g.lineWidth = id === 'raven' ? 1.5 : 2.5;
            g.beginPath();
            g.moveTo(0, -3);
            g.lineTo(strike.x - x, strike.y - y);
            g.stroke();
            g.globalAlpha = 1;
        }
        g.fillStyle = '#131924';
        g.fillRect(-6, 3, 12, 2);
        if (id === 'raven') {
            const flaps = reduced ? 0 : Math.round(Math.sin(time * 9) * 2);
            g.fillStyle = '#493b61';
            g.fillRect(-5, -3, 10, 5);
            g.fillRect(-8, -5 + flaps, 4, 3);
            g.fillRect(4, -5 - flaps, 4, 3);
            g.fillStyle = ink;
            g.fillRect(1, -4, 3, 2);
            g.fillRect(4, -3, 3, 1);
        }
        else {
            g.fillStyle = '#5b4b49';
            g.fillRect(-7, -1, 11, 5);
            g.fillRect(3, -5, 5, 7);
            g.fillRect(-9, -4, 3, 3);
            g.fillStyle = ink;
            g.fillRect(-5, 3, 2, 3);
            g.fillRect(2, 3, 2, 3);
            g.fillRect(6, -3, 2, 1);
            g.fillRect(4, -7, 2, 3);
        }
        g.restore();
    }
}
