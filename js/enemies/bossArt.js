import { FINAL_GUARDIAN_INK } from '../scene/finalGuardianArt.js';
import { UNWRITTEN_BOSS_INK } from '../scene/unwrittenArt.js';
import { CROWN_BOSS_INK } from '../scene/crownArt.js';
import { BOSS_CATALOG, bossVolley } from '../content/bossCatalog.js';
import { ELITE_BOSS_ART } from './eliteBossArt.js';
import { DEEP_REALM_BOSS_ART } from './deepRealmBossArt.js';
import { CHECKPOINT_BOSS_ART } from './checkpointBossArt.js';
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
const NEW_BOSSES = {
    ...CHECKPOINT_BOSS_ART,
    ...DEEP_REALM_BOSS_ART,
    ...ELITE_BOSS_ART,
    'forsaken-fafnir': { stone: '#39363c', body: '#80594f', glow: '#ffd0a2', rows: [
            't.t..s...s..t.t', 'stt.ss...ss.tts', '.scssstssscs..', '..sctfctcftcs..', '...scccccccs...',
            '..sctctctctcs..', '.scccttfttcccs.', 'sctctccfccctcts', '.sctccctccctcs.', '..sctctctctcs..', '...sctcsctcs...', '...sst.s.tss...'
        ] },
    fafnir: { stone: '#39443b', body: '#817052', glow: '#fae0a2', rows: [
            't..s.......s..t', 'st.sc.....cs.ts', '.sccssstsscccs.', '..stcfctcfcst..', '...stccfcccs...', '..sccctctcccs..',
            '.sccsctftcsccs.', 'sccsccctcccsccs', '.sccctccctcccs.', '..sctctctctcs..', '...sccctcccs...', '...ss.s.s.ss...'
        ] },
    'jaws-warden': { stone: '#33423b', body: '#6f8165', glow: '#d7e4ae', rows: [
            'ss...........ss', 'scs...sss...scs', '.sccsscscssccs.', '..sscfcccfcss..', '...sccfcfccs...',
            '..scccfccfccs..', '.sccsccfccsccs.', 'sccsctcctcscscc', 'ss.scccccccs.ss', '...sccs.sccs...',
            '...scss.sscs...', '..ssss...ssss..', '..sss.....sss..'
        ] },
    jormungandr: { stone: '#2e3d3c', body: '#657c62', glow: '#dce593', rows: [
            'sss............', 'sccc..........s', 'sctcc....s...ss', '.sctcs...s..scs', '..sctcsssssccs.',
            '...sccctctccs..', '...sccfccfccs..', '..scccffffcccs.', '.sctcccccctcccs', 'sccssctctcssscs',
            'ss...sscss....s', '....scctccs....', '....sssssss....'
        ] },
    'meridian-sentinel': { stone: '#403b3f', body: '#a88a61', glow: '#fff0ad', rows: [
            '.......s.......', '....sssfsss....', '...scffcffcs...', '..scfcccccfcs..', '.scccfcccfcccs.',
            'sccscfcfcfcsccs', 'sccscccfcccsccs', '.scccfcfcfcccs.', '..scfcccccfcs..', '...sccscccs....',
            '...sccs.sccs...', '...scss.sscs...', '...ssss.ssss...'
        ] },
    'vault-advocate': { stone: '#372c40', body: '#86758e', glow: '#f9d7dd', rows: [
            's......s......s', '.s....sfs....s.', '..ssssfcsssss..', '...sccfcfccs...', '..sccfcccfccs..',
            '.scccctctcccs..', 'scccfccfccfcccs', 'sccscccccccsccs', '.sccsctctcsccs.', '..scccfcccscc..',
            '...sccs.sccs...', '...scs...scs...', '...sss...sss...'
        ] },
    'ridge-father': { stone: '#2d363c', body: '#66696a', glow: '#e4bc8e', rows: [
            '...s.......s...', '...ss.sss.ss...', '....scssscs....', '...sccfcfccs...', 'sssscctctccssss',
            'scsccccfccccscs', 'scsscccccccsscs', 'sccscccfcccsccs', 'scsccctctcccsss', '.sscccccccccss.',
            '..ssccc.cccss..', '...scss.sscs...', '...ssss.ssss...'
        ] },
    'stone-matron': { stone: '#293345', body: '#606780', glow: '#e7d1a3', rows: [
            '...s...s...s...', '...s..sfs..s...', '..sfsscfcssfs..', '..ssccccfccss..',
            '.scccfcfcfcccs.', 'scsccccfccccscs', 'sscccffcffcccss', 'sccscctctccsccs',
            '.ssscctctccsss.', '..sscccccccss..', '...sscccccss...', '..ssss...ssss..', '..ssss...ssss..'
        ] },
    'cinder-thegn': { stone: '#3d2a31', body: '#884b42', glow: '#ffd19f', rows: [
            '..s....f.......', '..ss..sfs......', '...scscfcs..f..', '....sccfccs.fs.', '...sccfcfcs.fs.', '..sscccfcscsfs.',
            '.sccsccfccsccs.', 'scccscfffcscccs', 'sccccccfccscccs', '.sscccscccssss.', '..sccss.ssccs..', '...scs...scs...', '...sss...sss...'
        ] },
    'basalt-queen': { stone: '#302832', body: '#77504d', glow: '#ffc98c', rows: [
            's..f...s...f..s', '.sfs..sfs..sfs.', '..sccscfcscsf..', '...sccfcfccs...', '..sccccfcccs...', '.scsccscccsccs.',
            'scccscfcfcscccs', 'sccfcfffffcfccs', 'sccscfcfcfcsccs', '.scccccccccccs.', '.scccscccscccs.', 'scscs.....scscs', 'sssss.....sssss'
        ] },
    'fen-oath': {
        rows: ['..s.........s..', '..sc.......cs..', '...scs...scs...', '....scssscs....', '...sccfcfccs...',
            '..scccfffcccs..', '.sscscfcfcscss.', '.scccccccccccs.', 'sscccfcsfcccsss', 'sccscccscccsccs',
            'ss.scccscccs.ss', '...sccs.sccs...', '....sss.sss....', '...sss...sss...'],
        stone: '#23312b', body: '#52634c', glow: '#d7dfa0'
    },
    'winter-cairn': {
        rows: ['.......s.......', '.....sscss.....', '....scffcs.....', '...sccfcccss...', '..sscfccfcsss..',
            '..scccssccccs..', '.sccssffsscccs.', '.sccfcffcfcccs.', '.sccccsscccccs.', 'sccfccccccfcccs',
            'sccsccccccscccs', 'ssccfccccfccsss', '..sscsssscsss..', '....ss..ss.....'],
        stone: '#233240', body: '#516e85', glow: '#bde4ef'
    },
    'forge-marshal': {
        rows: ['.....ss.ss.....', '....scscscs....', '....sccfccs....', '...sccfscfcs...', '..sccfffffccs..',
            '.sscscssscscss.', 'sccscccccccsccs', 'scfsccsfccsfcfs', 'sccsccscscscccs', 'sscssccccscssss',
            '.sssccsccscss..', '...sccs.sccs...', '...sccs.sccs...', '....sss.sss....'],
        stone: '#312822', body: '#745142', glow: '#f0bd75'
    },
    'cairn-seer': {
        rows: ['......s.s......', '.....sfcfs.....', '....scffccs....', '....scfscfs....', '....sccfccs....',
            '...sccsscccs...', '..sccfcfcfccs..', '.scccfcfcfcccs.', '.sccfcsfcfcsccs',
            'sccfcccscccfccs', 'scscfcccccsccss', 'sssccscsccscsss', '..sscssscsss...', '....sssssss....'],
        stone: '#2e243a', body: '#5e5376', glow: '#ddc1f2'
    },
    'rime-thegn': {
        rows: ['..s......s.....', '..sc.....cs....', '...scs.ssccs...', '...scsscccs....', '....sfcfcfs....',
            '...sccfffccs.s.', '..scccsccscsss.', '.sscccsccccccs.', 'ssccfccccfccss.', '.sccccscccccs..',
            '...sccscsccs...', '...sccsssccs...', '...scs...scs...', '...sss...sss...'],
        stone: '#1d3042', body: '#54788e', glow: '#bdedf0'
    },
    'mist-idol': {
        rows: ['......s.s......', '.....scfcs.....', '....sccfccs....', '...sccsfsccs...',
            '..scccfffcccs..', '..scfcfffcfcs..', '.scccfsfsfcccs.', '..scscccscscs..',
            '..sccfcfcfccs..', '...scccccccs...', '..sccscccsccs..', '.scccssssscccs.', 'ssssscccsssssss', '....sssssss....'],
        stone: '#263644', body: '#5c7885', glow: '#e1eaf8'
    },
    'foundry-engine': {
        rows: ['..ss....sss.ss.', '..sccs..sccscs.', '...sccssccccs..', 'sssscccccsscsss',
            'sccscfffcfscccs', 'sccccfcfcfcccs.', 'sccscccccccsccs', 'sccsfcfcfcfsccs',
            '.sccfcccfcccs.', '.ssccccccccss..', '..sssccccss....', '...sccs.sccs...', '...sccs.sccs...', '...ssss.ssss...'],
        stone: '#332b27', body: '#705c50', glow: '#ecb77d'
    },
    'ore-reeve': {
        rows: ['......s.s......', '.....sfcfs.....', '....scccccs....', '...sfcfcfccs...',
            '...sccffffcs..s', '..sccsccsccs.ss', '.ssccfccfccsss.', 'sccscccccccs...',
            'scscccccscss...', 'sccfcfccsccs...', 'sssccsccsss...', '...sccs.cccs...', '....scc.scss...', '...sss..sss....'],
        stone: '#2c3537', body: '#616d6b', glow: '#e3c891'
    },
    'golden-hart': {
        rows: ['s.s.........s.s', 'sss.s.....s.sss', '.ssscs...scss..', '...ssccsccss...',
            '....scfffcs....', '...scfcfcfcs...', '..scccccccs....', '.sscccccccs....',
            'sscccfcccccs...', '.sccsccscsccs..', '..sssccsssccs..', '....scs...scs..', '....sss...sss..', '...sss...sss...'],
        stone: '#3b3727', body: '#7a7958', glow: '#f4dba0'
    },
    'briar-matron': {
        rows: ['s...s.s.s.s...s', '.sscscssscscs..', '..ssccccccss...', '...sccfcfccs...',
            '..sccffcffccs..', '.sccsccfcscccs.', 'ssctcccccccssss', 'sccccsccscccccs',
            'sccfccccccfcccs', 'sscccccscscccss', '.sccscccccsccs.', '..sccssccsss...', '...sss...sss...', '..sss.....sss..'],
        stone: '#29392c', body: '#5b6c48', glow: '#cdda99'
    },
    hel: {
        rows: ['...s...s...s...', '...ss.sfs.ss...', '....scfffcs....', '...sccffcscs...', '...sccfsfcfs...',
            '..scffsscfccs..', '..scfcssccfcs..', '..scfcscccfcs..', '.sccfcsscscfcs.', '.sccfccscccfcs.',
            '.scfcccssccfcs.', 'sccfccscsccccfs', 'ssscfscsccscss.', '..sss.sss.sss..'],
        stone: '#302943', body: '#655e88', glow: '#e9e3c8'
    },
    'sky-stair-keeper': {
        rows: ['.s....sss....s.', '.ss..scfcs..ss.', '.scs.scccs.scs.', '..scsccfccscs..',
            '...scccccccs...', '..scccsfscccs..', '.scccsfff scccs', 'sfccsfffffsccfs',
            'sfccsfffffsccfs', 'sscccsfffscccss', '.sscccssscccss.', '..scccccccccs..', '...ssccccc ss..', '....sss.sss....'],
        stone: '#342a43', body: '#92754f', glow: '#f8e1a4'
    },
    'odins-echo': {
        rows: ['......f.f......', '.....sf.fs.....', '....scssscs....', '...sccfccccs...',
            '...scccccccs...', '..sccccsccccs..', '..sccscfcsscs..', '.sccsccfcscccs.',
            '.scscsffcscccs.', 'sccscccfcscsscs', 'scscscccfsccscs', 'scsscccsfscsscs', 'ssccccccfscccss', '..ssssssfssss..'],
        stone: '#29203a', body: '#665e81', glow: '#fff1c5'
    },
    'oath-eater': {
        rows: ['.........ss.f..', '......ssssfsf..', '.....sccffscs..', '....sccfcfcs.s.', '...sscccsccss..',
            '..ssccsccsccs..', '.scccsssscccs..', 'sccccfssfscccs.', 'ssccfsfsfcfcs..',
            '.scccfcccfccs..', '..scccsssccs...', '...scccfccs....', '....scccss.....', '.....sss.......'],
        stone: '#2c2237', body: '#60566c', glow: '#e8b7df'
    },
    'stone-witness': {
        rows: ['......sts......', '.....stfts.....', '....stcfcfs....', '...stccsccfs...',
            '..stcfcsccffs..', '.stccccsccccfs.', 'stcccsfffccccfs', 'stccscfffccscfs',
            '.scccsfffcccss.', '..scccfcccss...', '...scccscss....', '...sccs.scs....', '...sss..sss....'],
        stone: '#372b2e', body: '#756067', glow: '#ffd1b4'
    },
    'tithe-keeper': {
        rows: ['......sss......', '.....scfcs.....', '....sccfccs....', '....scfscfs....', '...ssccfcsss...',
            's.sccccscccs.s.', 'sfscfccsccfssc.', 'sssscccsccssss.', '.sccfccscccfcs.', '.scccscccscs...',
            '..scccccccs....', '...scccsss.....', '...scs.scs.....', '...sss.sss.....'],
        stone: '#342821', body: '#70513c', glow: '#f4d592'
    },
    'hearth-pursuer': {
        rows: ['....s.....s....', '..ssc.....css..', '..sccs...sccs..', '...sccsfsscfs..', '..scffcfcffccs.',
            '.sccccsssccccs.', 'sccfccfscfcccs.', 'sccfcfccsfcccs.', 'sccccsccscccss.', 'sssccfcccfccs..',
            '.sccccscccss...', '..ssccsssccs...', '..scs...sccs...', '..sss...ssss...'],
        stone: '#392726', body: '#805447', glow: '#ffc691'
    },
    'grave-bailiff': {
        rows: ['......sfss.....', '.....sccccs....', '....sccffccs...', '....sccfcfcs...', '...scccfcccss..',
            '..sccccscccccs.', '.scccfcscfcccs.', 'sccccfcscfccccs', 'sscscssscscscss', '..sccccsccccs..',
            '..sccfcsccfcs..', '.sscscsscscss..', '...scs.scs.....', '...sss.sss.....'],
        stone: '#262d39', body: '#475c6b', glow: '#aee0d7'
    },
    'runebound-jarless': {
        rows: ['..s..s...s..s..', '..scss...sscs..', '...sccs.sccs...', '....scffccs....', '...sccfcfccs...',
            '..sccffcffccs..', '.scccfcfcfcccs.', 'sscccscccscccss', 'sccfccsfsccfccs', 'sccccscccsccccs',
            'sscscccfccscsss', '..scccssscccs..', '...sccc.sccs...', '...ssss.ssss...'],
        stone: '#3a2b3e', body: '#734d70', glow: '#ffe2c9'
    },
    garmr: {
        rows: ['..........s.s..', '......s..sc.ss.', '.....sccsscsss.', '...ssccfcffcss.', '..scccttccfffs.',
            'sscccsfcsscccs.', 'sscccsccscsss..', '.sccsccscccs...', '..scccccscs....', '...scsccscs....',
            '...scs..scs....', '...sss..sss....', '..sss...sss....', '...............'],
        stone: '#2f2639', body: '#665276', glow: '#e5cdc2'
    }
};
export function paintAlternateBoss(g, e, time, worldWidth, worldHeight, reducedMotion, descent = false) {
    if (!e.bossId || e.bossId === 'rootbound-warden')
        return;
    const data = BOSS_CATALOG[e.bossId];
    const cinder = e.bossId === 'cinder-jarl';
    const vowguard = e.bossId === 'ash-vowguard';
    const final = FINAL_GUARDIAN_INK[e.bossId];
    const form = NEW_BOSSES[e.bossId] ?? CROWN_BOSS_INK[e.bossId] ??
        UNWRITTEN_BOSS_INK[e.bossId] ??
        final;
    const stone = form?.stone ?? (vowguard ? '#2a242d' : cinder ? '#322122' : '#202d36');
    const fill = form?.body ?? (vowguard ? (e.phase === 2 ? '#8a6272' : '#5f546a') : cinder ? (e.phase === 2 ? '#a75841' : '#6b4538') : (e.phase === 3 ? '#637390' : '#536277'));
    const glow = form?.glow ?? (vowguard ? (e.phase === 2 ? '#ffd8a4' : '#dcb5ce') : cinder ? (e.phase === 2 ? '#ffdb8d' : '#ea9369') : (e.phase === 3 ? '#f2d7ff' : '#adcae1'));
    const cast = e.bossCast;
    if (e.state === 'warning' && cast) {
        const angle = Math.atan2(e.dy, e.dx);
        g.save();
        g.strokeStyle = glow;
        g.globalAlpha = .68;
        g.lineWidth = 1.5;
        g.setLineDash([4, 4]);
        for (const shot of bossVolley(cast, e.bossBurst)) {
            const aim = angle + shot.offset;
            g.beginPath();
            g.moveTo(e.x, e.y);
            g.lineTo(e.x + Math.cos(aim) * 130, e.y + Math.sin(aim) * 130);
            g.stroke();
        }
        g.setLineDash([]);
        g.restore();
    }
    g.save();
    g.translate(Math.round(e.x), Math.round(e.y));
    g.fillStyle = '#0e1719c9';
    g.beginPath();
    g.ellipse(0, 14, e.radius + 2, 5, 0, 0, Math.PI * 2);
    g.fill();
    const rows = form?.rows ?? (vowguard ? VOWGUARD : cinder ? JARL : BELL);
    const stride = reducedMotion ? 0 : e.state === 'warning' ? -1 : e.state === 'recover' ? 1 : Math.sin(time * 4) * .9;
    const palette = { s: stone, c: fill, f: e.flash > 0 ? '#fff7dd' : glow,
        ...(final || descent ? { t: descent ? glow + 'b3' : '#ad9e87' } : {}) };
    const unit = descent ? Math.min(3.6, Math.max(2.2, e.radius / 6.2)) : 2;
    const left = descent ? Math.max(...rows.map(row => row.length)) * unit / 2 : final ? 12 : 15;
    const top = descent ? 11 - rows.length * unit : (final ? -13 : -17);
    if (descent) {
        g.fillStyle = '#141320';
        rows.forEach((row, y) => [...row].forEach((pixel, x) => {
            if (palette[pixel])
                g.fillRect(Math.round(x * unit - left) - 1, Math.round(y * unit + top + stride) - 1, Math.ceil(unit) + 2, Math.ceil(unit) + 2);
        }));
    }
    for (const [y, row] of rows.entries())
        for (const [x, pixel] of [...row].entries()) {
            const color = palette[pixel];
            if (!color)
                continue;
            g.fillStyle = color;
            const px = x * unit - left, py = y * unit + top + stride;
            g.fillRect(descent ? Math.round(px) : px, descent ? Math.round(py) : py, Math.ceil(unit), Math.ceil(unit));
        }
    g.fillStyle = descent ? '#141320' : stone;
    g.fillRect(-18, 19, 36, 5);
    g.fillStyle = descent ? '#f5a28b' : glow;
    g.fillRect(-16, 20, 32 * e.hp / data.hp, 3);
    g.restore();
    if (e.state === 'warning' && cast) {
        const labelX = Math.max(45, Math.min(worldWidth - 45, e.x));
        const preferred = e.y + (descent ? top - 5 : -26);
        const labelY = Math.max(14, Math.min(worldHeight - 5, preferred < 14 && descent ? e.y + 40 : preferred));
        g.save();
        g.fillStyle = stone;
        g.fillRect(labelX - 43, labelY - 11, 86, 14);
        g.fillStyle = glow;
        g.textAlign = 'center';
        g.font = 'bold 8px system-ui';
        g.fillText(cast.label, labelX, labelY - 2, 82);
        g.restore();
    }
}
