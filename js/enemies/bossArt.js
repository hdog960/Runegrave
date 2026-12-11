import { BOSS_CATALOG } from '../content/bossCatalog.js';
const JARL = [
    '.....s...s.....',
    '....sc...cs....',
    '...sccc.cccs...',
    '..scccfcfcccs..',
    '.sscsfffffscss.',
    'ssscffsfscfcsss',
    'ssscffffffffcss',
    '.scfcscccsfcfs.',
    '..scsccsccscs..',
    '..scccssscccs..',
    '.sccscfscscccs.',
    '.sscsscscsscss.',
    '..sssscscssss..',
    '...sss...sss...'
];
const BELL = [
    '.......s.......',
    '......sfs......',
    '.....sfcfs.....',
    '....sccccccs...',
    '...ssccfccss...',
    '...sccfcfccs...',
    '..scccsfscccs..',
    '..scccsfscccs..',
    '.scccscfccsccs.',
    '.sccscsfscsccs.',
    '.scccccccccccs.',
    'scsccsssssccscs',
    'sssssssssssssss',
    '......sfs......',
    '.......s.......'
];
const VOWGUARD = [
    '....s.....s....',
    '...sc.....cs...',
    '...sccsssccs...',
    '..sccscfscsccs.',
    '.ssccfffffccss.',
    'ssccsfcfcfsccss',
    'scsccfffffccscs',
    'scccsccsccscccs',
    '.sccscfscfsccs.',
    'scccsfcsfcscccs',
    'sscscfcsfcscsss',
    '.sscsscsscssss.',
    '..scsss.sssccs.',
    '...sss...sss...'
];
export function paintAlternateBoss(g, e, time, worldWidth, worldHeight, reducedMotion) {
    if (!e.bossId || e.bossId === 'rootbound-warden')
        return;
    const data = BOSS_CATALOG[e.bossId];
    const cinder = e.bossId === 'cinder-jarl';
    const vowguard = e.bossId === 'ash-vowguard';
    const stone = vowguard ? '#2a242d' : cinder ? '#322122' : '#202d36';
    const fill = vowguard ? (e.phase === 2 ? '#8a6272' : '#5f546a') : cinder ? (e.phase === 2 ? '#a75841' : '#6b4538') : (e.phase === 3 ? '#637390' : '#536277');
    const glow = vowguard ? (e.phase === 2 ? '#ffd8a4' : '#dcb5ce') : cinder ? (e.phase === 2 ? '#ffdb8d' : '#ea9369') : (e.phase === 3 ? '#f2d7ff' : '#adcae1');
    const cast = e.bossCast;
    if (e.state === 'warning' && cast) {
        const angle = Math.atan2(e.dy, e.dx);
        g.save();
        g.strokeStyle = glow;
        g.globalAlpha = .68;
        g.lineWidth = 1.5;
        g.setLineDash([4, 4]);
        for (const shot of cast.shots) {
            const aim = angle + shot.offset;
            g.beginPath();
            g.moveTo(e.x, e.y);
            g.lineTo(e.x + Math.cos(aim) * 130, e.y + Math.sin(aim) * 130);
            g.stroke();
        }
        g.setLineDash([]);
        const labelX = Math.max(45, Math.min(worldWidth - 45, e.x));
        const labelY = Math.max(20, Math.min(worldHeight - 20, e.y - 26));
        g.globalAlpha = 1;
        g.fillStyle = stone;
        g.fillRect(labelX - 43, labelY - 11, 86, 14);
        g.fillStyle = glow;
        g.textAlign = 'center';
        g.font = 'bold 8px system-ui';
        g.fillText(cast.label, labelX, labelY - 2, 82);
        g.restore();
    }
    g.save();
    g.translate(Math.round(e.x), Math.round(e.y));
    g.fillStyle = '#0e1719c9';
    g.beginPath();
    g.ellipse(0, 14, e.radius + 2, 5, 0, 0, Math.PI * 2);
    g.fill();
    const rows = vowguard ? VOWGUARD : cinder ? JARL : BELL;
    const stride = reducedMotion ? 0 : e.state === 'warning' ? -1 : e.state === 'recover' ? 1 : Math.sin(time * 4) * .9;
    const palette = { s: stone, c: fill, f: e.flash > 0 ? '#fff7dd' : glow };
    for (const [y, row] of rows.entries())
        for (const [x, pixel] of [...row].entries()) {
            const color = palette[pixel];
            if (!color)
                continue;
            g.fillStyle = color;
            g.fillRect(x * 2 - 15, y * 2 - 17 + stride, 2, 2);
        }
    g.fillStyle = stone;
    g.fillRect(-18, 19, 36, 5);
    g.fillStyle = glow;
    g.fillRect(-16, 20, 32 * e.hp / data.hp, 3);
    g.restore();
}
