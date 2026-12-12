export const isHeartPickup = (kind) => kind === 'spirit' || kind === 'cursed' || kind === 'eternal' || kind === 'golden' || kind === 'rot' || kind === 'oath' || kind === 'bone' || kind === 'balm';
const CHAMBER_HEARTS = {
    2: { kind: 'spirit', amount: 2 },
    3: { kind: 'bone', amount: 1 },
    4: { kind: 'cursed', amount: 2 },
    6: { kind: 'balm', amount: 3 }
};
export const chamberHeart = (depth) => CHAMBER_HEARTS[depth];
export const HEART_PICKUP_NAMES = {
    spirit: 'SPIRIT HEART', cursed: 'CURSED HEART', oath: 'OATH HEART', eternal: 'ETERNAL HEART', golden: 'GOLDEN HEART', rot: 'ROT HEART', bone: 'BONE HEART', balm: 'WYRD BALM'
};
const HEART_PALETTE = {
    spirit: ['#293e57', '#9ddcfc', '◇'], cursed: ['#382941', '#db9be2', '◆'],
    oath: ['#4d3a4b', '#efb7a0', 'ᚺ'], eternal: ['#3c4a58', '#dce7ff', '✧'], golden: ['#4f3f29', '#f5d280', '¤'],
    rot: ['#3a4b38', '#c4dd83', '✹'], bone: ['#4b4b42', '#e7dec6', '♧'], balm: ['#3a4c41', '#e6d88c', '✚']
};
export function paintHeartPickup(g, at, kind) {
    const [shade, light, glyph] = HEART_PALETTE[kind];
    const x = Math.round(at.x), y = Math.round(at.y);
    g.save();
    g.fillStyle = '#132223';
    g.fillRect(x - 28, y - 30, 56, 12);
    g.fillStyle = shade;
    g.fillRect(x - 12, y - 13, 24, 20);
    g.strokeStyle = light;
    g.lineWidth = 1.5;
    g.strokeRect(x - 11, y - 12, 22, 18);
    g.fillStyle = light;
    g.textAlign = 'center';
    g.font = 'bold 15px system-ui,sans-serif';
    g.fillText(glyph, x, y + 2);
    g.font = 'bold 8px system-ui,sans-serif';
    g.fillText(HEART_PICKUP_NAMES[kind], x, y - 21, 52);
    g.restore();
}
