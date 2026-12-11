import { BLAST_VISIBLE_SECONDS, RUNE_BOMB_FUSE, RUNE_BOMB_RADIUS } from '../combat/runeBomb.js';
import { CHESTS } from '../run/supplies.js';
const CHEST_INK = {
    wooden: '#bdc7aa', iron: '#a4babc', gilded: '#ffda91', hidden: '#9ed2cd', rune: '#a5d8d4', apothecary: '#c4aedc', saga: '#ead6a2'
};
const CHEST_SIGILS = { rune: 'ᚦ', apothecary: 'ᚨ', saga: 'ᛞ' };
export function paintSupplyProp(g, point, kind, chest, amount = 1) {
    g.save();
    g.translate(Math.round(point.x), Math.round(point.y));
    const px = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    px(-14, 8, 28, 3, '#101f20');
    const color = kind === 'key' ? '#e9c789' : kind === 'bomb' ? '#efac7c' : CHEST_INK[chest ?? 'wooden'];
    if (kind === 'key') {
        px(-10, -7, 10, 10, '#705b38');
        px(-9, -8, 9, 9, color);
        px(-6, -5, 3, 3, '#283536');
        px(-1, -2, 11, 3, color);
        px(5, 1, 2, 4, color);
        px(9, 1, 2, 3, color);
    }
    else if (kind === 'bomb') {
        px(-7, -3, 14, 12, '#49342b');
        px(-5, -6, 10, 16, '#7d5140');
        px(-3, -8, 6, 3, '#253332');
        px(0, -11, 5, 2, color);
        px(4, -14, 3, 4, '#ffdca1');
        px(-4, 0, 8, 2, color);
    }
    else {
        px(-14, -7, 28, 17, '#242e2a');
        px(-12, -9, 24, 16, '#5b513b');
        px(-11, -10, 22, 4, color);
        px(-12, -3, 24, 2, color);
        px(-9, -7, 2, 14, '#a08c65');
        px(7, -7, 2, 14, '#a08c65');
        const sigil = chest && CHEST_SIGILS[chest];
        if (sigil) {
            px(-6, -6, 12, 13, '#253735');
            g.fillStyle = color;
            g.textAlign = 'center';
            g.font = 'bold 10px Georgia,serif';
            g.fillText(sigil, 0, 4);
        }
        else {
            px(-3, -3, 6, 6, color);
            px(-1, -1, 2, 4, '#32302a');
        }
    }
    const label = kind === 'key' ? 'KEY' : kind === 'bomb' ? (amount === 1 ? 'BOMB' : `BOMB ×${amount}`) : CHESTS[chest ?? 'wooden'].label;
    px(-26, -27, 52, 11, '#142124');
    g.fillStyle = color;
    g.font = 'bold 8px system-ui,sans-serif';
    g.textAlign = 'center';
    g.fillText(label, 0, -19, 49);
    g.restore();
}
export function paintRuneBomb(g, bomb) {
    const { position, remaining } = bomb;
    g.save();
    g.strokeStyle = remaining > 0 ? '#f1be77' : '#ffe8b0';
    g.fillStyle = remaining > 0 ? '#a5784520' : '#e8ba6860';
    g.lineWidth = remaining > 0 ? 1.5 : 3;
    if (remaining > 0)
        g.setLineDash([4, 4]);
    else
        g.globalAlpha = Math.max(0, 1 + remaining / BLAST_VISIBLE_SECONDS);
    g.beginPath();
    g.arc(position.x, position.y, RUNE_BOMB_RADIUS, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.setLineDash([]);
    if (remaining > 0) {
        g.fillStyle = '#322621';
        g.fillRect(position.x - 7, position.y - 7, 14, 14);
        g.fillStyle = '#fbd695';
        g.fillRect(position.x - 6, position.y + 2, 12 * remaining / RUNE_BOMB_FUSE, 2);
    }
    g.restore();
}
