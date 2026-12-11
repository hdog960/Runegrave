import { DEPTH_ENEMIES } from '../content/deepEnemies.js';
const MASKS = {
    'ash-hound': ['......s..', '...sssss.', '..sfsfsfs', '.sccccfss', 'scccccccc', 'scsccccss', '.ss.ssss.', '.s...s...'],
    'rime-moth': ['ss.....ss', 'scs...scs', 'sccstsccs', '.sccfccs.', '..stfts..', '..stfts..', '.sccfccs.', '.ss...ss.'],
    'spear-wight': ['...sss..t', '..scfcs.t', '...scs..t', '..scccs.t', '.scsccstt', '..scccs..', '..sc.cs..', '..ss.ss..'],
    'ember-spitter': ['...f.f...', '..scccs..', '.sccfccs.', 'sccfccfcs', 'ssstttsss', '.sctttcs.', '..scccs..', '...sss...'],
    'grave-herald': ['...sss...', '..scccs..', '..stcts..', '...sfs...', '..scccs..', '.sccfccs.', '.stcccfs.', 'sccs.sccs'],
    'knot-weaver': ['ss.....ss', '.ss.s.ss.', '..scccs..', '.scfcfcs.', 'sccctcccs', '.sccfccs.', 's.ss.ss.s', 's..s.s..s'],
    'rime-bell': ['....t....', '...sts...', '..scccs..', '..sctcs..', '.scccccs.', '.sccfccs.', 'scccccccs', 'sssstssss'],
    'bone-stalker': ['...sss...', '..scfcs..', '..sftfs..', '...sts...', '..scccs..', '.sc.c.cs.', '.s..s..s.', 's..s.s..s'],
    'ash-siphon': ['..ss.ss..', '.sccsccs.', 'scfcscfcs', 'sccctcccs', '.sctttcs.', '..stfts..', '.scccccs.', 'sccs.sccs']
};
export function paintDepthEnemy(g, enemy, time, reduced) {
    if (!enemy.variant)
        return;
    const definition = DEPTH_ENEMIES[enemy.variant];
    g.save();
    g.translate(Math.round(enemy.x), Math.round(enemy.y));
    g.fillStyle = '#152024c4';
    g.beginPath();
    g.ellipse(0, 9, enemy.radius + 2, 3, 0, 0, Math.PI * 2);
    g.fill();
    const cells = MASKS[enemy.variant];
    const bob = reduced ? 0 : Math.round(Math.sin(time * (enemy.stepping ? 10 : 3)));
    const palette = { s: '#202629', c: definition.body, t: '#d6bc94', f: enemy.flash > 0 ? '#fff6cb' : definition.ink };
    for (const [y, row] of cells.entries())
        for (const [x, code] of [...row].entries()) {
            const color = palette[code];
            if (!color)
                continue;
            g.fillStyle = color;
            g.fillRect(x * 2 - 9, y * 2 - 9 + bob, 2, 2);
        }
    if (enemy.state === 'warning') {
        g.strokeStyle = definition.ink;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(0, 0, enemy.radius + 4, 0, Math.PI * 2);
        g.stroke();
        if (definition.action === 'dash') {
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(enemy.dx * 51, enemy.dy * 51);
            g.stroke();
        }
        else if (definition.action === 'heal' || definition.action === 'summon' || definition.action === 'blink') {
            g.fillStyle = definition.ink;
            g.fillRect(-1, -16, 2, 6);
            g.fillRect(-4, -14, 8, 2);
        }
        else {
            g.setLineDash([2, 4]);
            const heading = Math.atan2(enemy.dy, enemy.dx);
            for (const offset of definition.angles) {
                const angle = heading + offset;
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(Math.cos(angle) * 54, Math.sin(angle) * 54);
                g.stroke();
            }
        }
    }
    g.restore();
}
