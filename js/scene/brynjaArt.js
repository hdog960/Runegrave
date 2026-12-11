const SHIELD_BEARER = [
    '......aaaa......',
    '.....ajbbja.....',
    '....ajbbbbja....',
    '....abfbbfba....',
    '....abbffbba....',
    '..aaaabbbbaaaa..',
    '.ajccajbbjaccc..',
    '.acccajbbjacac..',
    '.acafccccjajaa..',
    '.acfcfccccjca...',
    '..afccccccaa....',
    '...aaccbccaa....',
    '....ajbajba.....',
    '....aca.aca.....',
    '....aaa.aaa.....'
];
const armor = { a: '#151e21', b: '#b2a288', c: '#5c6b70', j: '#d7be90', f: '#a86d55' };
export function paintBrynja(g, point, time, move, aim, firing, reduced, grace) {
    const facing = Math.abs(aim.x) > .1 ? Math.sign(aim.x) : move.x < 0 ? -1 : 1;
    const moving = Math.hypot(move.x, move.y) > .1;
    const gait = reduced || !moving ? 0 : Math.floor(time * 10) % 2;
    g.save();
    g.translate(Math.round(point.x), Math.round(point.y));
    g.fillStyle = '#0c1618af';
    g.beginPath();
    g.ellipse(0, 17, 16, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.scale(facing, 1);
    for (const [y, row] of SHIELD_BEARER.entries())
        for (const [x, ink] of [...row].entries()) {
            const color = armor[ink];
            if (!color)
                continue;
            const stride = y >= 13 && ((x < 8 ? 0 : 1) === gait) && moving ? -1 : 0;
            g.fillStyle = grace > 0 && ink === 'j' ? '#f1a38a' : color;
            g.fillRect(x * 2 - 16, y * 2 - 15 + stride, 2, 2);
        }
    g.strokeStyle = '#b29e75';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(7, 3);
    g.lineTo(firing ? 19 : 15, -4);
    g.stroke();
    g.fillStyle = firing ? '#fff0ae' : '#658d89';
    g.fillRect(firing ? 17 : 13, -6, 5, 4);
    g.restore();
}
