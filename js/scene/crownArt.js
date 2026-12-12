export const CROWN_MASKS = {
    'drowned-root': ['s...s...s', 'ss..s..ss', '.sccfccs.', '..scccs..', '.sscscxs.', 's.ss.ss.s', 's...s...s', '...s.s...'],
    'ferry-stump': ['...ttt...', '..sfffs..', '.sccctcs.', 'scccccccs', 'sctctctcs', 'sccctcccs', '.sss.sss.', 's...s...s'],
    'unwritten-dead': ['..s...s..', '.sfs.sfs.', '..scccs..', '...sts...', '..scccss.', '.sccscccs', 'sss..s.ss', '..s......'],
    'root-water-moth': ['t.......t', 'st.....ts', '.cscscsc.', '...fcf...', '..sctcs..', '.st.s.ts.', '...s.s...', '....s....'],
    'ember-memory': ['...t..s..', '..tfs.st.', '..scts.t.', '.sccs.tt.', 'sctcstt..', '.sccccs..', '..ss.ss..', '...s..s..'],
    'unfired-hound': ['s..s...s.', 'scs..ssfs', 'sccsscfcs', '.scccccft', '..sctccs.', '..scccss.', '.ss..ss..', 'ss....ss.'],
    'ashes-collector': ['...ttt...', '..sftfs..', '..scccs.t', '.sctctstt', 'sctcctcs.', '.sscccss.', '..scccs..', '.ss...ss.'],
    'banked-idol': ['ss.s.s.ss', 'sccstsccs', '.sccfccs.', 'sctfffcts', 'sccctcccs', 'sscctccss', '..scccs..', '.sss.sss.'],
    'crown-hornet': ['t..s.s..t', 'st.sfs.ts', '.sccfccs.', '..stcts..', '...scs...', '..s.t.s..', '.s..s..s.', '....t....'],
    'twig-oracle': ['s...s.s..', 'st..fs.ts', '..sfcfs..', '..stcts..', '.scccccst', 'sccctccss', '.scccs.s.', 'sss.ss...'],
    'riven-hart': ['s..tt..s.', 'st.sfs.ss', '..sscccts', '.sccfccfs', 'scccccccs', '.sccsccs.', '..ss.ss..', '..s...s..'],
    'first-root-guard': ['sst.s.tss', 'sctststcs', '.sctftcs.', 'sccfffcct', 'sctccccts', 'stccsccts', '.sccsccs.', '.sss.sss.'],
    'minute-keeper': ['..s...t..', '..sts.t..', '..sfs.tt.', '.sctcs.t.', 'sccfccts.', '.sccccs..', '..scscs..', '.sss.ss..'],
    'heatless-draugr': ['s..s.s..s', 'ss.scscss', '.scftfcs.', '..scccs..', '.sctctcs.', 'scccccccs', '.scs.scs.', 's.s...s.s'],
    'seam-breaker': ['s..st...s', 'ss.sfs.ss', '.sccccss.', 'sstsctfcs', 'scccccct.', '.sccccs..', '..ss.ss..', '.sss..ss.'],
    'forge-acolyte-shade': ['...sss...', '..scccs..', '.stftfts.', '.sctctcs.', 'scccscccs', '.scccccs.', '..scccs..', '.ss...ss.'],
    'bloom-before-dawn': ['s.t...t.s', 'st.s.s.ts', '.scfcfcs.', '..sctcs..', '.stctcts.', 'stccsccts', '.s.s.s.s.', '....s....'],
    'slumbering-sap': ['..s...s..', '..ss.ss..', '.sctftcs.', 'scccccccs', 'sccctctcs', 'sccscccss', '.sss.sss.', 'ss.....ss'],
    'beforelight-wasp': ['t.......t', 'st.s.s.ts', '.scfcfcs.', '..sctcs..', '...scs...', '..scfcs..', '...sts...', 's...s...s'],
    'choirless-seed': ['....s....', '..stfts..', '.scftfcs.', 'sctctctcs', '.sctctcs.', '..scccs..', '..s.s.s..', '.s..s..s.']
};
export const CROWN_BOSS_INK = {
    'root-of-gjoll': { stone: '#233c3c', body: '#668e78', glow: '#c5dfbf', rows: [
            's......s......s', 'ss.....s...s.ss', '.sss.sss..sscs.', '..sscccsssccss.', '...sccfcccss...',
            '..stccfctccs...', '.scccccctccss..', 'sctccctccccs.s.', '.sccctctcccss..', '..sccccccccss..',
            '..sscccccss....', '...sccsccs.....', '..sscs.sccs....', '.sscs...sccss..', 'sscs......sssss'
        ] },
    'furnace-of-memory': { stone: '#3d3037', body: '#8c6255', glow: '#ffbf84', rows: [
            '..s.........s..', '..ss.sssss.ss..', '...sscccssss...', '...sccfcccs....', '..sctfcftccs...',
            '.sscccccccsss..', 'sctcccfcctccss.', 'sccctfffccctcs.', 'sscttcccttccts.', '.ssctctctccss..',
            '..scccccccs....', '..scccccccs....', '..ssccsccss....', '..sccs.sccs....', '.ssss...ssss...'
        ] },
    'ash-vowguard-awakened': { stone: '#392d37', body: '#87515b', glow: '#fed19c', rows: [
            '..st.......ts..', '...st.....ts...', '...sst...tss...', '....stsssts....', '...sccftfccs...',
            '..sccctctcccs..', '.sctccctccctcs.', 'sccccccfcccccts', '.sctccctccctcs.', '..scccccccccs..',
            '...scctctccs...', '...scccscccs...', '..sccs.sccs....', '.ssss...ssss...', 'ss.........ss..'
        ] },
    'hel-unveiled': { stone: '#233944', body: '#5a738c', glow: '#c2dbed', rows: [
            '..s.....s......', '..ss.s.ss......', '...sss.s.......', '....sftfs......', '...sccfccs.....',
            '..sctctctcs....', '.stcccccctcs...', 'stctccctctcts..', '.stctctctcts...', '..stccctcts....',
            '...stcccts.....', '...sctctcs.....', '..sctcsccs.....', '.ss...s..ss....', 'ss........ss...'
        ] },
    'storm-throne-echo': { stone: '#353343', body: '#7a7494', glow: '#eecf95', rows: [
            '.s.....t.....s.', '.ss..sts..ss...', '..scsftfscs....', '...sccfccs.....', '...scftfcs.....',
            '..scctctccs....', '.sctctctctcs...', 'sctcccfccctcs..', '.sctctctctcs...', '..sctccctcs....',
            '...scccccs.....', '...sctctcs.....', '..sscs.scss....', '..scs...scs....', '.ssss...ssss...'
        ] },
    'odin-last-root': { stone: '#283832', body: '#557e6b', glow: '#e3e8ad', rows: [
            's.t....s....t.s', 'ssst...s...tsss', '.sststsssts.t..', '..sccfctccs.t..', '...sctfcfs..t..',
            '...sccctcs..t..', '..sctccccss.t..', '.sccctcctcsst..', 'sctctctctcss...',
            '.sctctctccs....', '..sccccccs.....', '..scccsccs.....', '.ssccs.sccss...', 'sccs.....sccs..', 'sss.......sss..'
        ] },
    'keeper-of-the-first-anvil': { stone: '#2b3940', body: '#68868c', glow: '#d5ede6', rows: [
            '...s..st..s....', '..sss.s..sss...', '..sccsssssccs..', '.sctccccccctcs.', 'stctcfcfctctcts',
            'sccccctctcccccs', '.sctccctcccts..', '..stcccccccs...', '...scccsccs....', '..ssccsccss....',
            '..sccs.sccs....', '.ssss...ssss...', 'ss.........ss..', 's...........s..', '...............'
        ] },
    'seed-without-shadow': { stone: '#283c37', body: '#658368', glow: '#eedca9', rows: [
            't......s......t', 'st....sts....ts', '.st..stfts..ts.', '..ststftftsts..', '...sstftftss...',
            '..stccctcccts..', '.stcccctccccts.', 'sctccctctccctcs', '.stctctctctcts.', '..sstcctcts....',
            '...sctctcs.....', '..ssctccss.....', '.ss.sccs.ss....', 's...s..s...s...', '...ss..ss......'
        ] },
    'unbound-weaver': { stone: '#362c4c', body: '#947c9c', glow: '#f5d5a3', rows: [
            't......s......t', 'st.t..sss..t.ts', '.stt.sfffs.tts.', '..stscftfcs...t', '...sccctcccstt.',
            '...sctcfctcs.t.', '..sccccfccctts.', '.sttccctccctcs.', 'stccctctctcccts', '.ssccctctcccss.',
            '...sccctcccs...', '..scct.s.tccs..', '.sccs.tst.sccs.', 'sscs.ts.st.scss', 's.ss.s...s.ss.s'
        ] },
    'odin-unbound': { stone: '#2d363f', body: '#6e858f', glow: '#f0dfa2', rows: [
            '...s..s..s...t.', '...ss.s.ss..tt.', '....sssss...tt.', '...sccfccs...t.', '...sccfcfs...t.',
            '....sctcs....t.', '...scccccst..t.', '..ssctccccsstt.', '.sctccctccss.t.', 'ssccctccccs..t.',
            '..scccccccs..t.', '..sctcctcs...t.', '..sccscccs...t.', '...ss.sss....t.', '..sss..sss.....'
        ] }
};
export function paintCrownRoots(g, world, chapter) {
    if (chapter === 'unwritten-loom') {
        const { width, height } = world;
        g.save();
        g.globalAlpha = .36;
        g.strokeStyle = '#e1bf94';
        g.lineWidth = 1.5;
        for (let index = 0; index < 7; index++) {
            const y = height * (.18 + index * .11), rise = (index % 3 - 1) * height * .14;
            g.beginPath();
            g.moveTo(width * .08, y);
            g.bezierCurveTo(width * .37, y + rise, width * .59, y - rise, width * .91, y);
            g.stroke();
        }
        g.restore();
        return;
    }
    if (chapter === 'unspun-forge' || chapter === 'green-before-light') {
        const { width, height } = world;
        g.save();
        g.globalAlpha = .45;
        g.strokeStyle = chapter === 'unspun-forge' ? '#95bfc2' : '#d0bd7b';
        g.lineWidth = 2;
        for (let i = 0; i < 7; i++) {
            const x = width * (.1 + i * .13), y = height * .28 + (i % 4) * height * .12;
            g.beginPath();
            g.moveTo(x - 11, y - 7);
            g.lineTo(x, y);
            g.lineTo(x + 15, y - 4);
            g.lineTo(x + 26, y + 6);
            g.stroke();
        }
        g.restore();
        return;
    }
    if (chapter !== 'unwoven-halls' && chapter !== 'fading-vault' && chapter !== 'yggdrasil-crown')
        return;
    const { width, height, minY, maxY } = world;
    const drowned = chapter === 'unwoven-halls', ember = chapter === 'fading-vault';
    g.save();
    g.globalAlpha = .35;
    g.strokeStyle = drowned ? '#42695e' : ember ? '#8b514d' : '#717e47';
    for (let index = 0; index < 6; index++) {
        const x = width * (.08 + index * .17), edge = index % 2 === 0 ? minY : maxY;
        const bend = edge + (index % 2 === 0 ? 1 : -1) * (height * .23 + index * 2);
        g.lineWidth = 3 + index % 3;
        g.beginPath();
        g.moveTo(x, edge);
        g.bezierCurveTo(x + 16, edge + (bend - edge) * .2, x - 28, bend, x - 4, bend);
        g.stroke();
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(x - 9, bend - 5);
        g.lineTo(x - 25, bend + 8);
        g.lineTo(x - 40, bend + 4);
        g.stroke();
    }
    if (ember) {
        g.fillStyle = '#bd8b66';
        g.fillRect(width * .3, minY + 9, width * .4, 2);
    }
    else {
        g.strokeStyle = drowned ? '#779e8e' : '#c1c78a';
        g.lineWidth = 1;
        for (let index = 0; index < 7; index++) {
            const x = width * (.12 + index * .12), y = height * .51 + (index % 3 - 1) * 15;
            g.beginPath();
            g.moveTo(x - 7, y);
            g.lineTo(x, y + 3);
            g.lineTo(x + 13, y - 4);
            g.stroke();
        }
    }
    g.restore();
}
