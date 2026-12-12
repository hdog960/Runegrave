const HEROES = {
    eira: {
        cells: [
            '.....sss......', '....sfffs.....', '...spffps.....', '...spffps...t.', '....sffs....t.', '....stts...ttt',
            '...spppps...t.', '..spttppss.st.', '..spttppttst..', '...spppps..t..', '..spppppps.t..', '..sptpptps.t..',
            '.spppppppps...', '.ssssssssss...', '...ss..ss.....'
        ], palette: { s: '#1d2527', p: '#7e5043', f: '#c79771', t: '#edc981' }, light: '#f6d49a'
    },
    skadi: {
        cells: [
            '.......s......', '.....ssfs.....', '....sffffs....', '...sfptfps....', '...sffpffs....', '..sftfffs..t..',
            '...sfppps...t.', '..sfpppfss..t.', '.sfppppffstttt', '.ssfpptps...t.', '..sftpfps..t..',
            '...sppps......', '...sp.ss......', '..ss..sp......', '..ss..ss......'
        ], palette: { s: '#1a2834', p: '#466874', f: '#a6cad3', t: '#ddebcb' }, light: '#bdf3ed'
    },
    hrafn: {
        cells: [
            '....sss.......', '...spsps......', '..spppps......', '..spftfs...t..', '...pffffs..t..', '...sffps..ttt.',
            '..spspps...t..', '..spppps...t..', '.spptppsstst..', '.spppppptstt..', '..sppppps..t..', '...sppps...t..',
            '..sppsps......', '..sss.sss.....', '..ss...ss.....'
        ], palette: { s: '#232232', p: '#564f6d', f: '#a29cb4', t: '#e7c572' }, light: '#e4c5e9'
    },
    sigrun: {
        cells: [
            '...tssst......', '...sttts......', '..stfftts.....', '..stfpfps.....', '...sfffss.....', '...stpps..t...',
            '..stpppts..t..', '..sppptps..tt.', '...spppptstt..', '..sttpppsttt..', '.spppspps.t...',
            '..sppspps.....', '...spsps......', '...ss.ss......', '...ss.ss......'
        ], palette: { s: '#262c43', p: '#8d829e', f: '#d6c8be', t: '#f4e6c7' }, light: '#e8cdf6'
    },
    ulf: {
        cells: [
            '....sss.......', '...stfts......', '..stfffts.....', '..sffpffs.....', '..spppffs.....', '...stfts......',
            '..spppptts....', '.sftppppffsst.', 'sffpptppfttst.', '.sftpptpptst..', '..stppts..tt..', '..spppps...t..',
            '..spppps......', '..spssps......', '..ss..ss......'
        ], palette: { s: '#392626', p: '#874c47', f: '#c1926c', t: '#e49c70' }, light: '#f7b280'
    },
    nott: {
        cells: [
            '.....s........', '....sss.......', '...sppps......', '...spfps......', '..spttps......', '..spppps...t..',
            '...spps...t...', '..spppss.t....', '..spppppstt...', '.sppppppst....', 'spptpppps.t...', '.ssptppps.....',
            '..spspss......', '..ss.sp.......', '.....ss.......'
        ], palette: { s: '#272a49', p: '#554f83', f: '#b4a6dd', t: '#dce2f8' }, light: '#ddc7ff'
    },
    brokkr: {
        cells: [
            '....ssss......', '...stttts.....', '...stttts.....', '..stffftss....', '..spffpss.....', '...sffps..tts.',
            '..sppppss.tst.', '.sfpttpffsttt.', '.sfpttpffsst..', '..sppppps..t..', '..sptttpps.t..', '.sppppppps....',
            '.sssssssss....', '..sss.sss.....', '..sss.sss.....'
        ], palette: { s: '#362826', p: '#786854', f: '#bd8b68', t: '#e0a766' }, light: '#f4c287'
    },
    mimir: {
        cells: [
            '...t...t......', '...sstss......', '..sttttts.....', '..sfftffs.....', '..stftfts.....', '...sffss....t.',
            '....sss....t..', '....sppss.tt..', '...spttpps.t..', '..sptpptps.t..', '..spptpps..t..', '...spps....t..',
            '....sps...t...', '....ss........', '.....t........'
        ], palette: { s: '#273b34', p: '#526f52', f: '#9fb18a', t: '#d8e3ad' }, light: '#daf6ab'
    }
};
export function paintCharacter(g, hero, point, time, move, aim, firing, reduced, grace) {
    const { cells, light } = HEROES[hero];
    const palette = HEROES[hero].palette;
    const moving = Math.hypot(move.x, move.y) > .1;
    const facing = Math.abs(aim.x) > .09 ? Math.sign(aim.x) : move.x < 0 ? -1 : 1;
    const gait = reduced || !moving ? 0 : Math.floor(time * 10) % 2;
    g.save();
    g.translate(Math.round(point.x), Math.round(point.y));
    g.fillStyle = '#0c1618af';
    g.beginPath();
    g.ellipse(0, 17, 13, 3, 0, 0, Math.PI * 2);
    g.fill();
    g.scale(facing, 1);
    for (const [y, row] of cells.entries())
        for (const [x, ink] of [...row].entries()) {
            const color = palette[ink];
            if (!color)
                continue;
            const step = moving && y >= 13 && Number(x < 6) === gait ? -1 : 0;
            g.fillStyle = grace > 0 && ink === 't' ? '#ffa77e' : color;
            g.fillRect(x * 2 - 13, y * 2 - 14 + step, 2, 2);
        }
    if (firing) {
        g.strokeStyle = light;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(11, 3);
        g.lineTo(18, -2);
        g.stroke();
        g.fillStyle = light;
        g.fillRect(17, -4, 3, 3);
    }
    g.restore();
}
