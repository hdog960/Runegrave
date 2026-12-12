import { EMBER_WAKE_RADIUS } from '../run/transformations.js';
export function paintEmberWake(g, wake) {
    g.save();
    for (const { point, life, struck } of wake.live) {
        g.globalAlpha = Math.min(.65, life);
        g.fillStyle = struck ? '#92563f' : '#c96b3e';
        g.beginPath();
        g.ellipse(point.x, point.y, EMBER_WAKE_RADIUS * .74, 7, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#f2b46e';
        for (let i = -2; i <= 2; i++)
            g.fillRect(Math.round(point.x + i * 6), Math.round(point.y + (i % 2) * 3), 3, 2);
    }
    g.restore();
}
export function paintTransformation(g, at, forms, time, moving, reduced) {
    if (!forms.length)
        return;
    g.save();
    g.translate(Math.round(at.x), Math.round(at.y));
    if (forms.includes('valkyrie')) {
        const lift = reduced ? 0 : Math.round(Math.sin(time * (moving ? 8 : 3)) * 3);
        for (const side of [-1, 1]) {
            g.save();
            g.scale(side, 1);
            g.beginPath();
            g.moveTo(7, 2);
            g.lineTo(16, -7 + lift);
            g.lineTo(30, -14 + lift);
            g.lineTo(28, -3 + lift);
            g.lineTo(21, -1 + lift);
            g.lineTo(20, 5);
            g.lineTo(13, 6);
            g.closePath();
            g.fillStyle = '#6a8888';
            g.fill();
            g.strokeStyle = '#d5dec3';
            g.lineWidth = 1.2;
            g.stroke();
            g.fillStyle = '#ece2b0';
            g.fillRect(18, -5 + lift, 7, 2);
            g.fillRect(22, -8 + lift, 6, 2);
            g.fillRect(12, 1, 7, 2);
            g.restore();
        }
    }
    if (forms.includes('muspel')) {
        g.fillStyle = '#673a2d';
        g.beginPath();
        g.ellipse(0, 16, 18, 5, 0, 0, Math.PI * 2);
        g.fill();
        for (const side of [-1, 1]) {
            g.save();
            g.scale(side, 1);
            g.beginPath();
            g.moveTo(8, -11);
            g.lineTo(13, -25);
            g.lineTo(14, -16);
            g.lineTo(19, -20);
            g.lineTo(17, -12);
            g.lineTo(12, -7);
            g.closePath();
            g.fillStyle = '#ba623d';
            g.fill();
            g.strokeStyle = '#f4a76b';
            g.lineWidth = 1.2;
            g.stroke();
            g.restore();
        }
    }
    if (forms.includes('norn')) {
        g.strokeStyle = '#e4d296';
        g.lineWidth = 1.5;
        for (const offset of [-7, 0, 7]) {
            g.beginPath();
            g.moveTo(offset - 5, -20);
            g.lineTo(offset, -26);
            g.lineTo(offset + 5, -20);
            g.lineTo(offset, -16);
            g.closePath();
            g.stroke();
        }
    }
    if (forms.includes('helbound')) {
        g.strokeStyle = '#caabdd';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(0, 13, 21, 6, 0, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#693d76';
        g.fillRect(-13, -12, 4, 19);
        g.fillRect(9, -12, 4, 19);
        g.fillStyle = '#dfa6df';
        g.fillRect(-14, -17, 2, 8);
        g.fillRect(12, -17, 2, 8);
    }
    if (forms.includes('storm')) {
        g.strokeStyle = '#b9c4ee';
        g.lineWidth = 1.3;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(8 * side, -10);
            g.lineTo(14 * side, -17);
            g.lineTo(13 * side, -10);
            g.lineTo(20 * side, -12);
            g.stroke();
        }
    }
    if (forms.includes('rootkeeper')) {
        g.strokeStyle = '#b1c083';
        g.lineWidth = 1.4;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(side * 8, 15);
            g.lineTo(side * 16, 10);
            g.lineTo(side * 21, 12);
            g.moveTo(side * 16, 10);
            g.lineTo(side * 19, 5);
            g.stroke();
        }
    }
    if (forms.includes('runic')) {
        g.fillStyle = '#5f7079';
        g.fillRect(-17, -9, 7, 18);
        g.fillRect(10, -9, 7, 18);
        g.fillStyle = '#e1c6a0';
        g.fillRect(-17, -8, 6, 2);
        g.fillRect(11, -8, 6, 2);
    }
    if (forms.includes('allseeing')) {
        g.strokeStyle = '#e8e1ab';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-9, -15);
        g.quadraticCurveTo(0, -29, 9, -15);
        g.quadraticCurveTo(0, -9, -9, -15);
        g.stroke();
        g.fillStyle = '#c5d4a0';
        g.fillRect(-1, -19, 3, 5);
    }
    if (forms.includes('frostblood')) {
        g.strokeStyle = '#c9e8ed';
        g.lineWidth = 1.5;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(7 * side, -12);
            g.lineTo(15 * side, -22);
            g.lineTo(19 * side, -12);
            g.lineTo(14 * side, -6);
            g.stroke();
            g.fillStyle = '#7ca5b9';
            g.fillRect(side < 0 ? -16 : 12, -12, 4, 11);
        }
    }
    if (forms.includes('gilded')) {
        g.strokeStyle = '#eccf80';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-21, 8);
        g.lineTo(-19, -6);
        g.lineTo(-12, -13);
        g.moveTo(12, -13);
        g.lineTo(19, -6);
        g.lineTo(21, 8);
        g.stroke();
        g.fillStyle = '#b3864a';
        g.fillRect(-20, 1, 6, 8);
        g.fillRect(14, 1, 6, 8);
    }
    if (forms.includes('ferryman')) {
        g.strokeStyle = '#99c9c1';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-22, 12);
        g.lineTo(-16, 18);
        g.quadraticCurveTo(3, 27, 20, 14);
        g.stroke();
        g.strokeStyle = '#b09368';
        g.beginPath();
        g.moveTo(-22, 12);
        g.lineTo(-13, -18);
        g.stroke();
        g.fillStyle = '#d3dfaa';
        g.fillRect(-15, -21, 6, 6);
    }
    if (forms.includes('oathkeeper')) {
        g.fillStyle = '#95694c';
        g.strokeStyle = '#e7ad71';
        g.lineWidth = 1.3;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(11 * side, -8);
            g.lineTo(20 * side, -9);
            g.lineTo(22 * side, 3);
            g.lineTo(16 * side, 11);
            g.lineTo(12 * side, 5);
            g.closePath();
            g.fill();
            g.stroke();
        }
    }
    if (forms.includes('stormstride')) {
        g.strokeStyle = '#aabfff';
        g.lineWidth = 1.5;
        for (const side of [-1, 1]) {
            const offset = moving && !reduced ? Math.round(Math.sin(time * 10) * 2) : 0;
            g.beginPath();
            g.moveTo(side * 7, 7);
            g.lineTo(side * 18, 9 + offset);
            g.lineTo(side * 14, 13 + offset);
            g.lineTo(side * 24, 13 + offset);
            g.stroke();
        }
    }
    if (forms.includes('thorncrown')) {
        g.strokeStyle = '#b6cb79';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-16, -14);
        g.lineTo(-10, -22);
        g.lineTo(-7, -16);
        g.lineTo(0, -26);
        g.lineTo(7, -16);
        g.lineTo(11, -22);
        g.lineTo(16, -14);
        g.stroke();
        g.fillStyle = '#796d50';
        g.fillRect(-17, 1, 3, 8);
        g.fillRect(13, 1, 3, 8);
    }
    if (forms.includes('ironchorus')) {
        g.strokeStyle = '#bfced0';
        g.lineWidth = 1.4;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(side * 13, -5);
            g.lineTo(side * 23, -12);
            g.lineTo(side * 19, 6);
            g.closePath();
            g.stroke();
            g.fillStyle = '#e0ba8d';
            g.fillRect(side * 19, -5, 2, 4);
        }
    }
    if (forms.includes('dawnward')) {
        g.strokeStyle = '#f7d391';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(0, -10, 16, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
        g.fillStyle = '#ffedab';
        g.fillRect(-2, -29, 4, 4);
    }
    if (forms.includes('hoardwright')) {
        g.strokeStyle = '#d6be82';
        g.lineWidth = 2;
        g.strokeRect(-15, -7, 9, 6);
        g.strokeRect(6, -7, 9, 6);
        g.fillStyle = '#f0cf91';
        g.fillRect(-11, -5, 2, 2);
        g.fillRect(10, -5, 2, 2);
    }
    if (forms.includes('moonstep')) {
        g.strokeStyle = '#c4d0ef';
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(0, -18, 12, Math.PI * .95, Math.PI * 1.75);
        g.stroke();
        g.beginPath();
        g.arc(0, 7, 16, Math.PI * .05, Math.PI * .85);
        g.stroke();
    }
    if (forms.includes('furnaceheart')) {
        g.fillStyle = '#854847';
        g.fillRect(-8, 1, 16, 7);
        g.strokeStyle = '#e8a273';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-6, 3);
        g.lineTo(-2, 6);
        g.lineTo(2, 2);
        g.lineTo(6, 4);
        g.stroke();
    }
    if (forms.includes('threadbearer')) {
        g.strokeStyle = '#e4c1c1';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-14, -13);
        g.bezierCurveTo(22, -14, -20, 12, 16, 12);
        g.moveTo(14, -13);
        g.bezierCurveTo(-22, -14, 20, 12, -16, 12);
        g.stroke();
    }
    g.restore();
}
