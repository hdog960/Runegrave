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
    'first-root-guard': ['sst.s.tss', 'sctststcs', '.sctftcs.', 'sccfffcct', 'sctccccts', 'stccsccts', '.sccsccs.', '.sss.sss.']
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
    'odin-unbound': { stone: '#2d363f', body: '#6e858f', glow: '#f0dfa2', rows: [
            '...s..s..s...t.', '...ss.s.ss..tt.', '....sssss...tt.', '...sccfccs...t.', '...sccfcfs...t.',
            '....sctcs....t.', '...scccccst..t.', '..ssctccccsstt.', '.sctccctccss.t.', 'ssccctccccs..t.',
            '..scccccccs..t.', '..sctcctcs...t.', '..sccscccs...t.', '...ss.sss....t.', '..sss..sss.....'
        ] }
};
export function paintCrownRoots(g, world, chapter) {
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
