const ink = (stone, body, glow, rows) => ({ stone, body, glow, rows });
export const FINAL_GUARDIAN_INK = {
    'cedar-hinge': ink('#302c29', '#716451', '#e2ba84', [
        '.sss.....sss.', '.stcs...scts.', '..ssccsccss..', '...sctftcs...', '.ssscccccsss.',
        'ssctctctctcss', 'stcccccccccts', 'scccctctccccs', '.scccccccccs.', '..sccc.scs...',
        '..stcs.scts..', '.sssss.sssss.'
    ]),
    'furnace-widow': ink('#392a32', '#81504e', '#efb991', [
        '...t..s..t...', '..sts.s.sts..', '.stctssstcts.', '.sccctftcccs.', '..sctccctcs..',
        '.sctctctctcs.', 'stctccccctcts', 'sccccctcccccs', 'sctctctctctcs', '.scccccccccs.',
        '..scscccsss..', '.sss.....sss.'
    ]),
    'shrouded-iceherd': ink('#29354a', '#5e7c96', '#c5e8ed', [
        '.ts.......st.', 'stts.....stts', 'sctts...sttcs', '.sctcsssctcs.', '..sctftftcs..',
        '.sscccccccss.', 'sctctctctctcs', 'sccctccctcccs', 'sccccctcccccs', '.scccctccccs.',
        '..scs...scs..', '.ssss...ssss.'
    ]),
    'hall-warden-of-wax': ink('#382b38', '#85735f', '#fad9a6', [
        '.t..t..t..t..', '.st.st.st.st.', '..sctsctsts..', '..stcftfcts..', '.scttctcttcs.',
        'stccctctcccts', 'sctccccccctcs', 'sccccctcccccs', '.sctctctctcs.', '..sccctctcs..',
        '...scs.scs...', '..ssss.ssss..'
    ]),
    'sky-altar-witness': ink('#333443', '#716d86', '#d5c6ee', [
        'st.........ts', 'stts.....stts', '.sctssssscts.', '..sccftfccs..', '.scccccccccs.',
        'scttcccttcccs', 'sccctftccctcs', '.sctccctcccs.', '..scccccccs..', '...sccsccs...',
        '..sct.s.tcs..', '.ssss...ssss.'
    ]),
    'silver-eye-valkyrie': ink('#2e3546', '#727586', '#f2dcbb', [
        't.....s.....t', 'st...sts...ts', 'scts.sfs.stcs', '.sctsscssctc.', '..sctcftcts..',
        '.sccctctcccs.', 'sccttcccttccs', '.sccctctcccs.', '..scccccccs..', '...sccsccs...',
        '..sct.s.tcs..', '..sss...sss..'
    ]),
    'gullet-glassback': ink('#253b3d', '#5b7063', '#ced6a6', [
        't...s.s.s...t', 'st.stststs.ts', '.stcsctsccts.', '..sctftftcs..', '.sccctctcccs.',
        'scctccccctccs', 'sctccccccctcs', 'scccccccccccs', '.sccctctcccs.', '..scccccccs..',
        's..scs.scs..s', 'sss.s...s.sss'
    ]),
    'crown-of-a-thousand-scales': ink('#2f3b31', '#678857', '#ead68f', [
        '.t.t.t.t.t.t.', 'ststststststs', 'sctcftctftcts', 'sccccctcccccs', '.sctctctctcs.',
        '..sccctcccs..', '.sctccccctcs.', 'scctctctctccs', 'sctccccccctcs', '.sccctctcccs.',
        '.sccs.s.sccs.', 'sssss...sssss'
    ]),
    'lantern-at-the-ferry': ink('#2c3544', '#687486', '#efd1a2', [
        '..s....stts..', '.sts...scfs..', '..sfs..sccs..', '..scs...ss...', '.scccs..ss...',
        'sctctcssst...', 'scccccttcs...', 'sctcccccs....', '.scccccs.....', '..scccs......',
        '..scs.sc.....', '.sss...ss....'
    ]),
    'white-river-jarl': ink('#273b48', '#61809a', '#c3e9e9', [
        '...t.t.t.t...', '..sts.s.sts..', '.stccsssccts.', 'sctctftctctcs', 'sccccccccccts',
        '.sctccccccts.', '..sccctcccs..', '.scccccccccs.', 'sctctctctctcs', '.scccccccccs.',
        '..scs...scs..', '..sss...sss..'
    ]),
    'hammer-of-the-deep': ink('#3d302d', '#87624d', '#f8ce97', [
        '.....s..stttt', '....sts.sccct', '...sctsssttts', '...sftfcsst..', '.sscccccst...',
        'stctcccttts..', 'sccccccccs...', '.sccctcccs...', '..scccccs....', '..sccsccs....',
        '..sct.s.tcs..', '..sss...sss..'
    ]),
    'midsummer-queen': ink('#443a36', '#93734d', '#ffe0a1', [
        't..t..t..t..t', 'ststs.s.ststs', '.sctssssscts.', '..sctftftcs..', '.scccccccccs.',
        '.sctctctctcs.', 'scctccccctccs', 'stcccctccccts', '.scccccccccs.', '..scccsccs...',
        '..sct...tcs..', '.ssss...ssss.'
    ]),
    'antlers-in-the-weir': ink('#273934', '#536e5a', '#c9dab0', [
        't...t...t...t', 'st.sts.sts.ts', 'ststctstctsts', '.sctccscccts.', '..sccftfccs..',
        '.scccccccccs.', 'sctctctctctcs', 'scccccccccccs', '.sctccccctcs.', '..sccscccs...',
        '..scs...scs..', '.ssss...ssss.'
    ]),
    'surturs-kindling-rite': ink('#3d2c37', '#8b5a50', '#f7c38c', [
        't.t.t.t.t.t.t', 'ststststststs', '.sctctctctcs.', 'sctcfcfcfctcs', 'sccccctcccccs',
        'stctcccccctts', '.scccctccccs.', '..sctccctcs..', '..scccccccs..', '.sctccccccts.',
        '.sccscccsccs.', 'sssss...sssss'
    ]),
    'stone-hewn-jotunn': ink('#35303d', '#777581', '#eccda7', [
        'stt.......tts', 'stts.sss.stts', '.sctstctstcs.', 'scccctftccccs', 'sctccccccctcs',
        'ssccctctcccss', 'stcccccccccts', 'sctctctctctcs', 'scccscccscccs', '.scccs.scccs.',
        '.sctcs.sctcs.', 'ssssss.ssssss'
    ])
};
