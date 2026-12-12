const FORMS = {
    torque: [[-4, -2], [-4, 1], [-2, 3], [0, 4], [2, 3], [4, 1], [4, -2], [2, -3], [2, 0], [0, 2], [-2, 0], [-2, -3]],
    compass: [[0, -5], [1, -2], [4, 0], [1, 1], [0, 4], [-1, 1], [-4, 0], [-1, -2]],
    knife: [[-4, 4], [-3, 1], [1, -3], [4, -5], [3, -1], [0, 3], [-2, 3], [-3, 5]],
    skein: [[-4, -3], [-2, -5], [2, -4], [4, -2], [0, 0], [-3, 2], [-1, 4], [3, 4], [4, 2], [1, 1], [-4, -1]],
    spur: [[-3, 4], [-3, 1], [-2, -1], [1, -2], [3, -5], [4, -4], [3, 1], [1, 3]],
    lantern: [[-3, -3], [3, -3], [4, 0], [4, 4], [-4, 4], [-4, 0], [-3, -3], [-1, -5], [1, -5], [3, -3]],
    pendant: [[0, -5], [4, -1], [3, 2], [0, 5], [-3, 2], [-4, -1]],
    spindle: [[-4, -3], [4, -3], [2, -1], [1, 0], [3, 3], [3, 4], [-3, 4], [-3, 3], [-1, 0], [-2, -1]],
    pin: [[-3, -4], [3, -4], [4, -2], [1, 0], [0, 5], [-1, 5], [-2, 0], [-4, -2]],
    brooch: [[-3, -4], [2, -4], [4, -2], [4, 2], [2, 4], [-3, 4], [-5, 1], [-5, -1]],
    crown: [[-4, 3], [-4, -3], [-2, 0], [0, -5], [2, 0], [4, -3], [4, 3]],
    bell: [[-2, -4], [2, -4], [3, -2], [3, 1], [5, 3], [-5, 3], [-3, 1], [-3, -2]]
};
const SETTING = [[-4, -4], [0, -6], [4, -4], [-5, 0], [5, 0], [-3, 5], [3, 5]];
export function paintRelicInk(g, relic, x = 0, y = 0, scale = 2.4) {
    const ink = relic.visuals.custom;
    if (!ink)
        return;
    const [first, ...rest] = FORMS[ink.form];
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(scale, scale);
    g.beginPath();
    g.moveTo(first[0], first[1]);
    for (const [xx, yy] of rest)
        g.lineTo(xx, yy);
    g.closePath();
    g.fillStyle = '#25383a';
    g.fill();
    g.strokeStyle = ink.color;
    g.lineWidth = .88;
    g.stroke();
    g.fillStyle = ink.color;
    g.textAlign = 'center';
    g.font = '5.4px serif';
    g.fillText(relic.rune, 0, 2, 6);
    if (ink.inlay) {
        for (const [bit, [dx, dy]] of SETTING.entries())
            if (ink.inlay & (1 << bit))
                g.fillRect(dx - .35, dy - .35, .7, .7);
    }
    g.restore();
}
