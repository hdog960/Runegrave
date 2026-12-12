import { FINAL_ENEMY_MASKS } from '../scene/finalEnemyArt.js';
import { UNWRITTEN_MASKS } from '../scene/unwrittenArt.js';
import { CROWN_MASKS } from '../scene/crownArt.js';
import { DEPTH_ENEMIES, depthShotOffsets } from '../content/deepEnemies.js';
import { ENEMY_RANKS } from './enemyRanks.js';
import { ASH_DASH } from './enemyTactics.js';
import { elementalSpeed } from '../combat/elements.js';
import { ELITE_ENEMY_ART } from './eliteEnemyArt.js';
import { DEEP_REALM_ENEMY_ART } from './deepRealmEnemyArt.js';
import { CHECKPOINT_ENEMY_ART } from './checkpointEnemyArt.js';
const MASKS = {
    ...CHECKPOINT_ENEMY_ART,
    ...DEEP_REALM_ENEMY_ART,
    ...ELITE_ENEMY_ART,
    ...CROWN_MASKS,
    ...UNWRITTEN_MASKS,
    ...FINAL_ENEMY_MASKS,
    'brine-scale': ['...s.s...', '..sftfs..', '.sctctcs.', 'sccfcfccs', '.sccfcss.', '..sctcs..', '...sccs..', '....ss...'],
    'venom-tongue': ['...ssss..', '..scfcfs.', '.scccccts', 'sctccttss', '.sccctcs.', '..scccs..', '..sc.cs..', '.sss.sss.'],
    'scale-keeper': ['..sssss..', '.stcctcs.', 'stcfffcts', 'sccctcccs', 'sctctctcs', 'ssctctcss', '..scscs..', '.sss.sss.'],
    'marrow-eel': ['ss.......', 'scs..ss..', 'sccssccs.', '.sctcfcfs', '..sccctcs', '...scss..', '.sccs....', '..ss.....'],
    'undertow-singer': ['..s...s..', '..ss.ss..', '...sfs...', '..scfcs..', '.scccccst', 'sctctctss', '.sccccc..', 'sss.sss..'],
    'sun-disc': ['...sss...', '..sftfs..', '.sftttfs.', 'sftcfctfs', 'sftccctfs', '.sftttfs.', '..sftfs..', '...sss...'],
    'gilt-javelin': ['...s....t', '..sfs..tt', '..scts.tt', '.scfcs.tt', 'sccccs.t.', '..scts.t.', '..sc.sc..', '.sss.sss.'],
    'bridge-engine': ['ss.....ss', 'ssccsccss', '.sctctcs.', 'sctffftcs', 'sctctctcs', 'sscctccss', '..scccs..', '.sss.sss.'],
    'meridian-steed': ['s......ts', 'ss....scs', 'sccs.sctf', '.sctscfcs', 'sccccccs.', 'sscssccs.', '..sc.scs.', '.sss.ss..'],
    'constellation-keeper': ['...sss..t', '..sfcfs.t', '..sctcs.t', '.sctctstt', 'sctcfcsts', '.sccctcs.', '..sctcs..', '.ssscsss.'],
    'unseated-judge': ['..ss.ss..', '..sccfs..', '.sctftcs.', 'scccscccs', 'sccftfccs', '.sccsccs.', '..scccs..', '.sss.sss.'],
    'hollow-skald': ['....s....', '...sfs...', '..sctcs.t', '...sss..t', '..sccs.tt', '.scccsst.', 'scccs....', 'ssssss...'],
    'wake-moth': ['s.......s', 'scs...scs', '.sfstsfs.', '..scfcs..', '.sctftcs.', 's.ccscc.s', '..s.s.s..', '...s.s...'],
    'oarless-dead': ['...ss....', '..sccs...', '..sffs...', '.sccss.s.', 'sccctsscs', '..sctcs..', '..sc.cs..', '.sss.sss.'],
    'grave-stitcher': ['....ss...', '...scts..', '..scfcs..', '.sccscsts', 'ssctcs.t.', '..scs.t..', '..sc.cs..', '..ss.ss..'],
    'seam-rider': ['...sss..s', '..scfcs.s', '.sccsccst', 'sctcffccs', 'sccctcccs', '.scscscs.', '..scs.cs.', '.sss.sss.'],
    'scree-hound': ['....s.s..', '...sscs..', '..sccfsss', 'sscctccfs', 'sccccccss', '.scccsccs', '..ss.sss.', '.ss..ss..'],
    'ridge-tosser': ['..ss...ss', '.sccs.scs', '.sfcstscs', '..scssss.', '.sccfscs.', 'sccccs...', '..scscs..', '.sss.sss.'],
    'rune-hauler': ['...ssss..', '..scfcfs.', '..scccsc.', '.sssctsss', 'scccttccs', 'scccttccs', '.sccsccs.', '.sss.sss.'],
    'barrow-troll': ['ss.....ss', 'sccsssccs', '.scfcfcs.', '..scccct.', '.sccfcccs', 'sccsccscs', 'ss.sccs.s', '..sss.ss.'],
    'cairn-crone': ['....st...', '...scts..', '..sctcs..', '...sfcst.', '..sccs.t.', '.scccstt.', 'scccccs..', 'sssssss..'],
    'slope-wraith': ['...s...s.', '..sss.s..', '.sfcfss..', 'sccfcs...', '.sscss...', '..scccs..', '.sscs.ss.', 's.s....s.'],
    'ash-phoenix': ['s.......s', 'sf.....fs', '.scs.scs.', '..scfcs..', '..sftfs..', '...sfs...', '...sts...', '..s.s.s..'],
    'cinder-witch': ['....t....', '...sfs...', '..scccs..', '.stfcfts.', '..scfcs..', '.sctctcs.', 'sccctcccs', 'ss.sss.ss'],
    'basalt-brute': ['..ssss...', '.stcctss.', 'sctffctts', 'sccctcccs', 'ssstctsss', 'scsctcscs', '..scccs..', '.sss.sss.'],
    'firebrand-archer': ['...s...t.', '..sfts.t.', '.stfcstt.', 'scccfccts', '.sccccst.', '..sccs.t.', '..sc.cs..', '..ss.ss..'],
    'slag-boar': ['ss....s.t', 'scs..stts', 'sctssfcfs', 'scccccccs', 'sctcftccs', '.sctsccs.', '..ss.ss..', '.sss.sss.'],
    'magma-tender': ['....t....', '..sscss..', '.sctftcs.', 'sccftfccs', 'scttcttcs', 'ssstttsss', '.sctctcs.', '.sssssss.'],
    'ash-hound': ['......s..', '...sssss.', '..sfsfsfs', '.sccccfss', 'scccccccc', 'scsccccss', '.ss.ssss.', '.s...s...'],
    'rime-moth': ['ss.....ss', 'scs...scs', 'sccstsccs', '.sccfccs.', '..stfts..', '..stfts..', '.sccfccs.', '.ss...ss.'],
    'spear-wight': ['...sss..t', '..scfcs.t', '...scs..t', '..scccs.t', '.scsccstt', '..scccs..', '..sc.cs..', '..ss.ss..'],
    'ember-spitter': ['...f.f...', '..scccs..', '.sccfccs.', 'sccfccfcs', 'ssstttsss', '.sctttcs.', '..scccs..', '...sss...'],
    'grave-herald': ['...sss...', '..scccs..', '..stcts..', '...sfs...', '..scccs..', '.sccfccs.', '.stcccfs.', 'sccs.sccs'],
    'knot-weaver': ['ss.....ss', '.ss.s.ss.', '..scccs..', '.scfcfcs.', 'sccctcccs', '.sccfccs.', 's.ss.ss.s', 's..s.s..s'],
    'rime-bell': ['....t....', '...sts...', '..scccs..', '..sctcs..', '.scccccs.', '.sccfccs.', 'scccccccs', 'sssstssss'],
    'bone-stalker': ['...sss...', '..scfcs..', '..sftfs..', '...sts...', '..scccs..', '.sc.c.cs.', '.s..s..s.', 's..s.s..s'],
    'ash-siphon': ['..ss.ss..', '.sccsccs.', 'scfcscfcs', 'sccctcccs', '.sctttcs.', '..stfts..', '.scccccs.', 'sccs.sccs'],
    'shard-husk': ['...tts...', '.stfttss.', 'stcfttcfs', 'sccttccfs', 'sctttctcs', '.sctftcs.', '.stffcts.', 'ss.sss.ss'],
    'husk-shard': ['.........', '....t....', '...tft...', '..stffs..', '..sffts..', '...scs...', '....s....', '.........'],
    'thread-seer': ['...sss...', '..sfffs..', '..ctftc..', '.sccfccst', 'scccsccft', '.stctcst.', '..stcts..', '..ss.ss..'],
    'mire-slinger': ['....s.t..', '...sfft..', '..scccts.', '..scsctts', '.sccscts.', '..scccs..', '..scccs..', '..ss.ss..'],
    'grave-lancer': ['...s....t', '..sfs...t', '..sft...t', '..scs..tt', '.scccsst.', '..sctcts.', '..sc.cs..', '..ss.ss..'],
    'troll-knuckler': ['..ss.ss..', '.sccsccs.', 'scfcfcfcs', 'scccccccs', 'sstccctss', 'sstscstss', '..scccs..', '.ss...ss.'],
    'cold-watcher': ['....t....', '...tft...', '..scccs..', '.sccfccs.', '..stfts..', '...sfs...', '..scccs..', '.sssssss.'],
    'mourning-shade': ['..sssss..', '..sfffs..', '..sftfs..', '.sfccffs.', '.sfccffs.', 'sfccccffs', 'scccccccs', 'ss.ss.ss.'],
    'cairn-crow': ['...s.....', 'ss.sff...', '.scsftfs.', '..scccs..', '.sccttcs.', '....sccs.', '.....s.s.', '....ss...'],
    'rift-crab': ['s.......s', 'ss.....ss', 'scs...scs', '.sccfccs.', '.sfttfts.', '..scccs..', '.s.s.s.s.', 's..s.s..s'],
    'coal-wyrm': ['..s..ssss', '..sssfcfs', '.scccfccs', '.scccccfs', 'scccccss.', 'sccccts..', '.scccs...', '..sss....'],
    'tarn-warden': ['.sssssss.', '.scccccs.', '.sfcfcfs.', '.sccsccs.', 'ssssctsss', 'sccscts.s', 'sccsccs..', 'ssss.ss..'],
    'sable-loom': ['t.......t', 'st..s..ts', '.sfsfst..', '..scccs..', '.sctctcs.', 'stcsctcts', 'ts.s.s.st', 's..s.s..s'],
    'root-mender': ['..s.t.s..', '...sts...', '..sctcs..', '..scfcs..', '.sctctcs.', 'sctccctcs', '.sctctcs.', '..s..ss..'],
    'oath-leech': ['...ss....', '..sccss..', '.sftcfts.', '.sctftcs.', 'sccstcccs', '.scccccs.', '..sctcs..', '...s.s...'],
    'frost-wolf': ['......s.s', '...s..sfs', '..sftsfss', 'sscccccts', '.scccccss', '..scsscs.', '..ss..ss.', '.s.....s.'],
    'icicle-sower': ['....t..t.', '...tft.t.', '..ttcttt.', '..stftts.', '.sccsttts', '..scccts.', '..sctcs..', '.ss...ss.'],
    'mist-binder': ['.s.....s.', '..sctcs..', '.sccfccs.', 'sctcfccts', 'sccctcccs', '.sccsccs.', '.st...ts.', 'ss.....ss'],
    'tongs-construct': ['st.....ts', 'st..s..ts', '.s.sfs.s.', '.scsfscts', '..scccs..', '..stcts..', '.sctctcs.', '.ss...ss.'],
    'slag-sprite': ['...f.....', '..sfs.f..', '.scfcss..', 'sccfcfcs.', '.sctttcs.', '..scccs..', '...sfs...', '....s....'],
    'anvil-hauler': ['.sssssss.', 'sctcfccts', 'sscccccss', '..sfcfs..', '.scccccs.', 'ssscscss.', '..sccs...', '..ss.ss..'],
    'iron-hound': ['......sts', '..sss.sfs', '.scttscfs', 'sccccctss', 'sscsscccs', '.scttscs.', '..ss..ss.', '.ss...ss.'],
    'sun-moth': ['s.......s', 'sfs...sfs', '.sfstsfs.', '.sctftcs.', '..sfffs..', '.scstscs.', 'sfs.s.sfs', 's.......s'],
    'prism-spirit': ['....t....', '...tft...', '..tfctt..', '.stfctts.', 'sctccctcs', '.sccfccs.', '..scfcs..', '...sss...'],
    'lantern-deer': ['....s.t.t', '...ssstts', '..scsfcfs', '.scccfcss', 'sscccccs.', '.sccsccs.', '..ss..ss.', '..s....s.'],
    'spore-satyr': ['..sssss..', '.sctftcs.', 'sctttttcs', '.sccfccs.', '..stcts..', '.scccccs.', '..sc.cs..', '..ss.ss..'],
    'root-tangler': ['.t.....t.', '..t.s.t..', '.sssfsss.', '..scccs..', '.sctctcs.', 'stcccccts', 'ts.s.s.st', 's..s.s..s'],
    'briar-boar': ['..t.t.t..', '..sssss..', 'ssccfsfts', 'scccctfss', 'scccccccs', '.sctccss.', '..ss..ss.', '..s....s.'],
    'oath-collector': ['..t.s.t..', '..sctcs..', '.stfffts.', 'sttccctts', 'stcccccfs', 'stccctcfs', '.ssccctf.', '..ss.ss..'],
    'river-wight': ['....s....', '..sstss..', '.stfffts.', '.sccsccs.', '..scccs..', '...ctts..', '....cbs..', '.....ss..'],
    'lament-weaver': ['...s.s...', '..scccs..', '..sftfs..', '.sccsccs.', 'stccsccts', 'ssccsccss', '.scs.scs.', '..s...s..'],
    'rime-surveyor': ['..stfts..', '..scccs.t', '.stcccts.', 'stfcccfts', 'stccsccss', '.scccccs.', '..sc.cs..', '..ss.ss..'],
    'white-ram': ['.t..s..t.', '.tsssss.t', '..scfcs..', '.sffcffss', 'scccccccs', 'sccctcccs', '.sccsccs.', '..s...s..'],
    'rime-summoner': ['...stt...', '..stcfs..', '.sccfccs.', '.stcfccts', 'stccsccss', 'scccscccs', '.sscccss.', '...sss...'],
    'ice-midge': ['.........', '..t.s.t..', '.tfsfsft.', '..scfcs..', '...scs...', '....s....', '.........'],
    'slag-gull': ['.t.....t.', '.cc.s.cc.', 'stccfctcs', '.scffccs.', '..scccs..', '...sts...', '....c....', '...s.....'],
    'ore-tally': ['..s.ts...', '.ssscsss.', '.stsssfs.', '.stcfcfs.', 'stccsccfs', 'stcfcfcfs', '.sccccc.s', '..ss.ss..'],
    'stamp-guard': ['..sssss..', '.stcccfs.', 'stcfffcts', 'stcscscts', 'stcccccfs', 'stcssscfs', '.sccccc.s', '..ss.ss..'],
    'glass-finch': ['.f.....f.', '.cf.s.fc.', 'stcfcfcts', '.scttccs.', '..scccs..', '...sfs...', '....s....', '.........'],
    'dawn-spear': ['..s.t.s..', '..sctcs.t', '..scfcs.t', '.stcccs.t', 'stccfctft', '.sscccs.t', '..sccs..t', '..ss.ss..'],
    'mirror-satyr': ['t..s.s..t', '.tstftst.', '..scccs..', '.sfcscfs.', 'stccfctss', '..scccs..', '..sc.cs..', '..ss.ss..'],
    'sap-witch': ['....t....', '..sttts..', '..scfcs..', '.sccfccs.', 'stccsctss', 'stccfctss', '.scccccs.', '...sss...'],
    'fern-buck': ['t...s...t', 'tt.scs.tt', '.ttccctt.', '..sffcs..', '.scccscts', 'sccccccts', '.sccsccs.', '..s...s..'],
    'gjoll-reaver': ['...ts....', '..scfts..', '..sfffs.t', '.scccscft', 'stccsccft', 'stccfctfs', '.sccsccs.', '..ss.ss..'],
    'ash-midwife': ['...sts...', '..scccs..', '.stcfcst.', 'stccsccfs', 'scctfctcs', 'scccccccs', '.sccccc.s', '..s.s.s..'],
    'golden-vigil': ['.t.s.s.t.', '.stftfts.', '.scccccs.', 'ssstctsss', 'sttftftts', 'stccfccts', '.sccccc.s', '..ss.ss..'],
    'broken-valkyrie': ['s...t...s', 'ss.tft.ss', 'sctsfs.cs', '.fscscfs.', '..scccs..', '.stcccts.', 's.sctcs.s', '..ss.ss..'],
    'seat-scribe': ['...sts...', '..stfts..', '..scccs..', '.sccsccs.', 'sccsftscs', 'scsfttsss', '.sccccc.s', '..ss.ss..'],
    'drowned-rower': ['.....t...', '..sssct..', '.sfcfs.t.', '.sccscts.', 'sccctcss.', 'ssctccs..', '..scccs..', '.ss...ss.'],
    'brine-vesper': ['..f...f..', '.sf.s.fs.', 'sfcsfscfs', '.scf.fcs.', '..sctcs..', '...sts...', '....s....', '...f.....'],
    'tally-keeper': ['..sttts..', '.stcfcfs.', '.scccccs.', 'sstcscsts', 'scftsftcs', 'scctsctcs', '.sscccss.', 's.s...s.s']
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
    if (enemy.rank) {
        g.fillStyle = ENEMY_RANKS[enemy.rank].ink;
        const y = -enemy.radius - 8;
        g.fillRect(-6, y, 12, 2);
        g.fillRect(-5, y - 3, 2, 3);
        g.fillRect(3, y - 3, 2, 3);
        if (enemy.rank === 'quickened')
            g.fillRect(-1, y - 5, 2, 5);
    }
    if (enemy.state === 'warning') {
        g.strokeStyle = definition.ink;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(0, 0, enemy.radius + 4, 0, Math.PI * 2);
        g.stroke();
        if (definition.action === 'dash') {
            const reach = (definition.dashSpeed ?? ASH_DASH.speed) * ASH_DASH.duration * (enemy.rank ? ENEMY_RANKS[enemy.rank].moveSpeed : 1) * elementalSpeed(enemy.elements);
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(enemy.dx * reach, enemy.dy * reach);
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
            const lane = definition.action === 'predict' ? 94 : 54;
            if (definition.action === 'ward') {
                g.setLineDash([]);
                g.lineWidth = 2;
                g.beginPath();
                g.arc(0, 0, enemy.radius + 6, heading - .58, heading + .58);
                g.stroke();
                g.setLineDash([2, 4]);
                g.lineWidth = 1.5;
            }
            for (const offset of depthShotOffsets(definition, enemy.variantUses)) {
                const angle = heading + offset;
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(Math.cos(angle) * lane, Math.sin(angle) * lane);
                g.stroke();
            }
        }
    }
    g.restore();
}
