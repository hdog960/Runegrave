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
