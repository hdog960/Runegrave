const RARE_INK = {
    wyrd: { rune: 'ᛈ', line: '#c1a5d5', shade: '#352d49' },
    reversal: { rune: 'ᛊ ᛇ', line: '#e1c28b', shade: '#403a4d' },
    crawlspace: { rune: 'ᚦ', line: '#ada581', shade: '#2d3431' },
    'veiled-trader': { rune: 'ᚠ', line: '#d3ad83', shade: '#443838' },
    cistern: { rune: 'ᛚ', line: '#aad5cc', shade: '#2e4951' },
    'taxed-cache': { rune: 'ᚦ', line: '#d4b096', shade: '#4f373e' }
};
export function paintRareChamber(g, world, id) {
    const { width, minY, maxY } = world, { rune, line, shade } = RARE_INK[id];
    g.save();
    g.translate(width / 2, minY + 10);
    g.fillStyle = shade;
    g.strokeStyle = line;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-44, -8);
    g.lineTo(44, -8);
    g.lineTo(33, 15);
    g.lineTo(-33, 15);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = line;
    g.textAlign = 'center';
    g.font = 'bold 13px Georgia,serif';
    g.fillText(rune, 0, 8);
    for (const side of [-1, 1])
        for (let index = 0; index < 6; index++) {
            const x = side * (58 + index * 9), y = side * (index % 3) * 2;
            g.fillStyle = shade;
            g.fillRect(x - 4, y - 3, 8, 7);
            g.fillStyle = line;
            g.fillRect(x - 3, y - 2, 6, 1);
        }
    if (id === 'cistern') {
        for (const [x, y] of [[-36, 41], [-22, 49], [5, 45], [32, 43]]) {
            g.strokeStyle = line;
            g.globalAlpha = .55;
            g.beginPath();
            g.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2);
            g.stroke();
        }
        g.globalAlpha = 1;
    }
    if (id === 'taxed-cache') {
        g.strokeStyle = line;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-32, 63);
        g.lineTo(-32, 42);
        g.lineTo(32, 42);
        g.lineTo(32, 63);
        g.stroke();
        for (const x of [-24, -8, 8, 24])
            g.strokeRect(x - 2, 46, 4, 11);
    }
    if (id === 'wyrd' || id === 'veiled-trader') {
        g.strokeStyle = shade;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(-58, maxY - minY - 31);
        g.quadraticCurveTo(0, maxY - minY - 7, 58, maxY - minY - 31);
        g.stroke();
        g.strokeStyle = line;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-58, maxY - minY - 31);
        g.quadraticCurveTo(0, maxY - minY - 7, 58, maxY - minY - 31);
        g.stroke();
    }
    g.restore();
}
export function paintTrialMarks(g, world, gauntlet) {
    const { width, minY, maxY } = world, ink = gauntlet ? '#d79976' : '#d5b894';
    g.save();
    g.fillStyle = '#252327';
    g.fillRect(width / 2 - 44, minY - 10, 88, 11);
    g.strokeStyle = ink;
    g.strokeRect(width / 2 - 43, minY - 10, 86, 11);
    g.fillStyle = ink;
    g.font = '10px Georgia,serif';
    g.textAlign = 'center';
    g.fillText(gauntlet ? 'ᚾ  ᛏ  ᚾ' : 'ᚦ  ᛟ  ᚦ', width / 2, minY - 2);
    for (const side of [-1, 1]) {
        const x = width / 2 + side * width * .21, y = maxY + 2;
        for (let i = 0; i < 5; i++) {
            const at = x + side * i * 8;
            g.fillStyle = i % 2 === 0 ? ink : '#625255';
            g.fillRect(at, y, 4, 2);
            g.fillRect(at + side, y + 3, 3, 3);
        }
    }
    g.restore();
}
export function paintGauntletPads(g, pads) {
    for (const { x, y, radius, active, warning } of pads) {
        g.save();
        g.translate(x, y);
        g.strokeStyle = active ? '#fff0d5' : warning ? '#f2ac8c' : '#76544b';
        g.lineWidth = active ? 2 : 1;
        g.fillStyle = active ? '#d6866085' : warning ? '#95533675' : '#331f26';
        g.beginPath();
        g.arc(0, 0, radius, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        for (let i = 0; i < 4; i++) {
            g.rotate(Math.PI / 2);
            g.fillStyle = active ? '#f3c792' : warning ? '#e6957e' : '#8c6461';
            g.beginPath();
            g.moveTo(-2, 3);
            g.lineTo(0, -radius + 2);
            g.lineTo(3, 3);
            g.closePath();
            g.fill();
        }
        g.restore();
    }
}
