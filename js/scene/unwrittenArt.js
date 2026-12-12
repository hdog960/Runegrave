export const UNWRITTEN_MASKS = {
    'stone-mariner': ['..ss..s..', '..sfs.st.', '.scccs.tt', 'sctccsst.', 'scccccss.', '.scscs...', '..s.s.s..', '..ss..ss.'],
    'threshold-wasp': ['t.......s', 'st..s..ss', '.scftfcs.', '..scccs..', '.sctcts..', 'ss..s.s..', '....s.s..', '...s.s...'],
    'frozen-scrapper': ['....ss..t', '..ssfcsts', '.sccccfcs', 'sctccctcs', '.sccctccs', '..ssccss.', '..ss.ss..', '.ss...ss.'],
    'pale-glass-witch': ['...sts...', '..sftfs..', '...sfs..t', '..scccs.t', '.sctctstt', 'stccctcs.', '.sccccc..', 'sss...ss.'],
    'bellows-crow': ['...ss....', 's..scf...', 'ss.sftf..', '.sctcfs..', '..sctcs..', '...sccs..', '....s.s..', '...s.....'],
    'quench-matron': ['..ss.ss..', '.stcctcs.', 'stcfcfcts', 'scccccccs', 'sccctcccs', 'sscctccss', '..scccs..', '.sss.sss.'],
    'sun-spindle-foe': ['...t.t...', 's..sts..s', 'ss.sfs.ss', '.sctctcs.', 'sctffftcs', '.sctctcs.', 'ss.sfs.ss', 's..sss..s'],
    'golden-gull': ['t.......t', 'st.....ts', '.sctctcs.', '..sccfs..', '...sft...', '...sccs..', '....s..s.', '.....s...'],
    'briar-usher': ['s.......s', '.s.ss.ss.', '..sftfs..', '.scccctss', 'sctccccts', '.sccsccs.', '..sc.cs..', '.ss..sss.'],
    'green-wake': ['...ss....', '..sccs...', '.sctfts..', 'scctctcts', 'scctctcss', '..scccs..', '.s.s.s.s.', 's...s...s'],
    'lava-reefer': ['......tts', '...ssscts', '..sccfcts', '.sccccccs', 'sctttcccs', '.scccccs.', '..scccs..', '.sss.ss..'],
    'scorch-rider': ['st....s.t', 'sct..scst', '.sccsccfs', '..scccfcs', '.scccccts', '.sctcsccs', '..ss..ss.', '.ss....ss'],
    'scree-guardian': ['..ssss..s', '.stcctsss', 'sctfcfcts', 'scctctccs', 'sccctcccs', '.sccsccs.', '..sc.cs..', '.sss.sss.'],
    'cairn-flutist': ['....t....', '...sts.t.', '..sfcts.t', '.sctcstt.', 'scccfcs..', '.scccs...', '..s.cs...', '.ss..ss..'],
    'keel-scribe': ['...sss...', '..sftfs..', '..sctcs.t', '.sctctstt', 'scctccts.', '.scccs.s.', '..scccs..', '.sss.ss..'],
    'afterlight-wight': ['....s...t', '...sfs..t', '..sctsttt', '..sctcts.', '.scccfcs.', 'sccccs.t.', '..sc.cs..', '.ss...ss.'],
    'spire-steward': ['..ss.ss..', '.sccsccs.', 'sctfcfcts', 'scccccccs', 'scctctccs', 'ssctctcss', '..scccs..', '.sss.sss.'],
    'white-banners': ['t...s...t', 'st.sfs.ts', '.sctctcs.', '..scccs..', '...sfs...', '..sctcs..', '.ss...ss.', 's...s...s'],
    'toxin-tiller': ['...ss..t.', '..sftstt.', '..sctts..', '.sctctcs.', 'sctccccts', '.stcccts.', '..scccs..', '..ss.ss..'],
    'spine-minder': ['s.s.s.s.s', '.stcctcs.', 'scfcfcfcs', 'scccccccs', '.scctccs.', '..scccs..', '.sc.s.cs.', 'ss..s..ss']
};
export const UNWRITTEN_BOSS_INK = {
    'lintel-regent': { stone: '#333b3a', body: '#6f8170', glow: '#e8d397', rows: [
            's.s.s.s.s.s.s.s', 'ssssscccsssssss', '..scccfccccs...', '...sccfctccs...', '..sctccccctcs..',
            '.sccctctctcccs.', 'sctcccctcccctcs', 'sccctcctcctcccs', '.sctccctccctcs.', '..sctccccctcs..',
            '...scccccccs...', '...scccsccs....', '..sccs.sccs....', '.ssss...ssss...', '...............'
        ] },
    'brazen-jailer': { stone: '#3b2e32', body: '#896052', glow: '#f9b282', rows: [
            '...s...s...s...', '...ss.sss.ss...', '....sscccss....', '...sccftfccs...', '..sctccccccts..',
            '.sccccctcccccs.', 'scctccctccctccs', 'sccctcctcctcccs', 'sctcccctcccctcs', '.sctccccccctcs.',
            '..sctccccctcs..', '...scccscccs...', '..sccss.sccss..', '.ssss.....ssss.', '...............'
        ] },
    'white-cairn-mother': { stone: '#29394a', body: '#69839c', glow: '#d5eef0', rows: [
            '...t...s...t...', '..sts.sfs.sts..', '.sccsctftcsccs.', 'stccctctctcccts', 'sctcctctctcctcs',
            '.sccctctctcccs.', '..sccctctcccs..', '.sctccccccctcs.', '..sctccccctcs..', '...sccctcccs...',
            '...scccscccs...', '..sccs.sccs....', '.sscs...scss...', 'sssss...sssss..', '...............'
        ] },
    'cinder-ferrier': { stone: '#352f39', body: '#846879', glow: '#ffd2a3', rows: [
            '...s...s.....t.', '..ss.s.ss...tt.', '...ssss.....tt.', '..sccftfs....t.', '..sccctcs....t.',
            '.sctccccs...tt.', 'sccctccccs.ttt.', '.sccctccccss.t.', '..sctccccs...t.', '...sccccc....t.',
            '...sctctcs...t.', '..sccscccs...t.', '..scs.sccs.....', '.sss...ssss....', '...............'
        ] },
    'spear-of-the-gate': { stone: '#3a3944', body: '#7b7b82', glow: '#f1d9a8', rows: [
            '...t...t.....t.', '..sts.sts...tt.', '..sccsccs...tt.', '..scftfcs....t.', '..sctctcs....t.',
            '..scccccs....t.', '.sctccctcs...t.', 'sccctctccssttt.', '.sccctccccs..t.', '..sccccccs...t.',
            '...sctctcs...t.', '...sccsccs...t.', '..sccs.sccs....', '.ssss...ssss...', '...............'
        ] },
    'coil-inquisitor': { stone: '#334039', body: '#738360', glow: '#e2dca0', rows: [
            's.....ttt.....s', 'ss...stfts...ss', '.sctstctctstcs.', '..sctctctctcs..', '.sctctctctctcs.',
            'sctcctctctcctcs', 'sccccctctcccccs', '.sctcctctcctcs.', '..sctccctctcs..', '...sctctctcs...',
            '..sccctctcccs..', '.sccssctcssccs.', 'sccs..scs..sccs', 'sss...sss...sss', '...............'
        ] }
};
