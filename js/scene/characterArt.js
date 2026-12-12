import { HAMMER_REACH } from '../run/giantHammer.js';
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
    },
    lokk: {
        cells: [
            '...s..s.......', '...stts.......', '..stffts......', '..sffffs...t..', '...sffs...st..', '..sspts..stt..',
            '.sptpps.stt...', '..spppsstt....', '...stppsts....', '..sptpps......', '..sppppps.....', '...sppsps.....',
            '....s.ss......', '...ss.ss......', '..ss...ss.....'
        ], palette: { s: '#272737', p: '#64547d', f: '#d2ad95', t: '#d8b9e7' }, light: '#edc4f5'
    },
    asta: {
        cells: [
            '.....sts......', '...sstts......', '..sptttts.....', '..spfffts...t.', '...sfffs...tt.', '...stts...ttt.',
            '..sptpps..st..', '.sptttpps.st..', '.sppptpptst...', '..stttppts....', '..sptptps.....', '..sppppps.....',
            '.sppppppps....', '.sssssssss....', '...ss.ss......'
        ], palette: { s: '#382628', p: '#795247', f: '#d49b76', t: '#f4ba77' }, light: '#ffc58a'
    },
    fen: {
        cells: [
            '...t...t......', '...ststs......', '..sptftps.....', '..sffpffs.....', '...sfffss.....', '..sstts....t..',
            '.sppspps...t..', 'sppssppsst.t..', '.sppppsptstt..', '..sppptts.s...', '..sppppps.....', '..spppsts.....',
            '...ss.ps......', '..ss..ss......', '..ss..ss......'
        ], palette: { s: '#222d32', p: '#586763', f: '#c9b39a', t: '#cee4c2' }, light: '#c6e0bb'
    },
    ivar: {
        cells: [
            '....ssss......', '...stttts.....', '..stffftss....', '..sftfftss....', '...sffps...tt.',
            '.sssptpss.sst.', 'sfttpppttsttt.', 'sfttpppttst...', '.sppptpps.t...', '..sptttps.t...',
            '..sppppps.....', '.sppppppps....', '.sssssssss....', '..sss.sss.....', '..sss.sss.....'
        ], palette: { s: '#292b31', p: '#777469', f: '#c6aa94', t: '#eddbb9' }, light: '#f4e1be'
    },
    dagr: {
        cells: [
            '.......t......', '....sstss.....', '...sptppts....', '...spffpts....', '....sffs...t..', '...stptss.st..',
            '..stpptps.tt..', '.sttpptpsstt..', '.sptptptstt...', '..stpppts.....', '..sptptps.....', '.sptptptps....',
            '..stptpts.....', '...ss.ss......', '...ss.ss......'
        ], palette: { s: '#2c3540', p: '#6d596d', f: '#c8a68d', t: '#ead8a4' }, light: '#e9c99d'
    },
    runa: {
        cells: [
            '....t.........', '...sstss......', '..stpppts.....', '..spftfps.....', '...sftfs...t..', '...sffps...t..',
            '..sppsps..tt..', '.sppssppsstt..', '.spppsppstt...', '..sppppss.t...', '..sppspps.....', '.sppspppps....',
            '..sss.sss.....', '...ss..ss.....', '.....s........'
        ], palette: { s: '#242b3c', p: '#536273', f: '#c1b7ba', t: '#bed8ea' }, light: '#b0dce5'
    },
    hroth: {
        cells: [
            '...t...t......', '...sstss......', '..sttttts.....', '..sffstfs.....', '..sffpffs.....', '...sptss...t..',
            '..spttps..ttt.', '.sppptpsssttt.', '.spttppstst...', '..sppppts.t...', '..sptppps.t...', '..sppppps.....',
            '.spppsppps....', '..sss.sss.....', '..ss...ss.....'
        ], palette: { s: '#2a3541', p: '#546e83', f: '#c0a08b', t: '#f2d885' }, light: '#ffdf90'
    },
    'fractured-vargr': {
        cells: ['...t..s.......', '...stsss......', '..stpffss.....', '..spfffts..t..', '..sftpps....t.', '...sstss...tt.',
            '..ssppps..tst.', '.sptppstsstt..', 'sptpttpps.t...', '.spppspps.t...', '..spppspsts...', '..spsppps.....',
            '.stpsppps.....', '.sss.sss......', '..ss..ss......'], palette: { s: '#282334', p: '#5f5369', f: '#d8a98e', t: '#e0c5f1' }, light: '#ecceff'
    },
    'fractured-eira': {
        cells: ['...t..t.......', '...stts.......', '..stfftss.....', '..spffftss..t.', '...spffps...t.', '....stfs...ttt',
            '...sptps..tft.', '..sptfpsssttt.', '.sptffptttst..', '..sppppps..t..', '..spptpps..t..', '.spptttpps.t..',
            '.sppptppps....', '..sssssss.....', '..ss...ss.....'], palette: { s: '#302326', p: '#82445b', f: '#d9a890', t: '#eead90' }, light: '#ffb292'
    },
    'fractured-skadi': {
        cells: ['.....t.t......', '....stfts.....', '...sfptfps....', '...sfttffs....', '...sffpfs.....', '...stfts...t..',
            '..stppps..ttt.', '..sptpps..tft.', '.spppstsstst..', '..spptppttt...', '..spppssp.....', '...sp.p.s.....',
            '...sp..ss.....', '..ss...ss.....', '..ss...ss.....'], palette: { s: '#283449', p: '#57718b', f: '#c0d9da', t: '#d9b7ef' }, light: '#ebcbf7'
    },
    'fractured-brynja': {
        cells: ['..t......t....', '..st....ts....', '...sttstts....', '..stffftts....', '..sfftffss....', '...sfpps...t..',
            '..sspttps..tt.', '.spppppts.stt.', '.sptptppssts..', '.sppptppst....', '..sptppps.....', '..spsppps.....',
            '.stpssppts....', '.sss..ssss....', '..ss..ss......'], palette: { s: '#292b3d', p: '#685773', f: '#c19780', t: '#eccea6' }, light: '#ffd6ad'
    },
    'fractured-hrafn': {
        cells: ['.t....t.......', '..ststs.......', '..spttss......', '..sffpfs...t..', '...sffts..tt..', '...sppss..tft.',
            '..sptppss.st..', '.sptpppsstt...', '..stpptppt....', '..sppppps.....', '...sppppps....', '..sptppsps....',
            '..sspppsss....', '...ss..ss.....', '...ss...s.....'], palette: { s: '#252838', p: '#634e72', f: '#c798ad', t: '#e8cc9d' }, light: '#ffdf9d'
    },
    'fractured-sigrun': {
        cells: ['..t.s..s.t....', '..sttss.tts...', '...stfftss....', '..ttffpftts...', '...sfpffs..t..', '...sst.ts..t..',
            '..sptpps..tt..', '..tspptssst...', '...stppptt....', '..tspppps.....', '.tspptpts.....', '..stppts......',
            '..spptss......', '...ss.s.......', '....t.........'], palette: { s: '#30334f', p: '#605c7e', f: '#d6c3cf', t: '#d9e9c9' }, light: '#e5fccc'
    },
    'fractured-ulf': {
        cells: ['..t..s..t.....', '..stsss.ts....', '...sftfs......', '..sftfftss....', '...sfffpps.t..', '..sttpss..ttt.',
            '.sptppps.stt..', 'sppptsppsttt..', '.sptpptpstt...', '..sppptpps....', '..sppppps.....', '.sptpppsps....',
            '..sppspss.....', '..ss..sss.....', '...ss...s.....'], palette: { s: '#38243c', p: '#884b54', f: '#d4916e', t: '#f2ba89' }, light: '#ffc696'
    },
    'fractured-nott': {
        cells: ['......s.......', '....ssts......', '...stppts.....', '..stffptts....', '...sftfs...t..', '...sftps..tt..',
            '..sppsfs..tft.', '..stpfpssttt..', '.sppstppstt...', '..sptppps.....', '...sppps......', '..sppsp.s.....',
            '...ss.sss.....', '...ss..ss.....', '....s...s.....'], palette: { s: '#252638', p: '#575779', f: '#bcafce', t: '#d6d3f9' }, light: '#e3d9ff'
    },
    'fractured-brokkr': {
        cells: ['....t..t......', '...ststts.....', '..stfftts.....', '..sfffftss..t.', '..spftpsss.tt.', '...sppps..tft.',
            '..ssptpssttt..', '.sptptppttt...', '.sppptpptst...', '..stpppps.t...', '..sppppps.....', '.sppptppps....',
            '.ssstsssss....', '...ss..ss.....', '..ss...sss....'], palette: { s: '#342c32', p: '#775c52', f: '#cb9c78', t: '#f5c384' }, light: '#ffcb85'
    },
    'fractured-mimir': {
        cells: ['..t....t......', '..stss.ts.....', '...sttts......', '..sftptfs.....', '...sftps...t..', '...ssps...ttt.',
            '..sstppt.tft..', '..sppptsstt...', '..sptppptt....', '..spppps......', '...spsts......', '..spppss......',
            '...ssps.......', '...sss........', '....t.........'], palette: { s: '#283a48', p: '#516c69', f: '#b9c8ab', t: '#d0efbf' }, light: '#e5ffd3'
    },
    'fractured-lokk': {
        cells: ['..t.....t.....', '..st...ts.....', '...ststs......', '...sfpfss.....', '...stpts...t..', '...ssps...ttt.',
            '..spttps.tst..', '.spptpstst....', '.spptpps.t....', '..sptpps......', '..spppsps.....', '..sptps.ps....',
            '...ssps..ps...', '...ss.....s...', '..ss..........'], palette: { s: '#243344', p: '#536989', f: '#cadadd', t: '#d3addf' }, light: '#ebd5f4'
    },
    'fractured-asta': {
        cells: ['....t.........', '...stst.......', '..stffts......', '..sftfts......', '..sffpts..t.t.', '...ssts...tst.',
            '..spttps..tft.', '.spttpptsstst.', '.sppptpps.t...', '..sppppps.t...', '..sptptps.t...', '..stpspts.t...',
            '.spppppps.....', '..sss.sss.....', '..ss...ss.....'], palette: { s: '#342a35', p: '#83566e', f: '#daa887', t: '#f6ca7b' }, light: '#ffe0a6'
    },
    'fractured-fen': {
        cells: ['..s.....s.....', '..st...ts.....', '..sptstps.....', '..sffpffs.....', '...sptps...t..', '...sstss..st..',
            '..sptpps..tts.', '.sptpps.sstt..', '.spptppst.t...', '..sptpps..t...', '..sppppp......', '...sppsp......',
            '...ss.ss......', '..ss...ss.....', '..s.....s.....'], palette: { s: '#293732', p: '#567260', f: '#c1b69e', t: '#e6ce96' }, light: '#fce1a2'
    },
    'fractured-ivar': {
        cells: ['...t...t......', '...ststs......', '..sttttts.....', '..sfttfts.....', '..spffpts.tt..', '...sptps..ttt.',
            '.sstpptssstt..', '.spttpptssst..', '.sptpppts..t..', '..stpptts..t..', '..sptptps..t..', '..sppppps.....',
            '.spppsppps....', '.sss...sss....', '..ss...ss.....'], palette: { s: '#33333d', p: '#64698a', f: '#b6ab9d', t: '#e4d5bc' }, light: '#f7e3c2'
    },
    'fractured-dagr': {
        cells: ['...t..t.......', '...stts.......', '..stfftss.....', '..sfttfts..t..', '...sftfs...tt.', '...ssps...ttt.',
            '..spttps.tft..', '.spttppsstt...', '.sptptps.t....', '..sptpps.t....', '..spppps.t....', '..spttps......',
            '.spptpps......', '.sss.sss......', '..ss..ss......'], palette: { s: '#352b36', p: '#965c65', f: '#d9a484', t: '#f5c976' }, light: '#ffd585'
    },
    'fractured-runa': {
        cells: ['....t.........', '...stss.......', '..sttfts......', '..sfttfs...t..', '...sffts..tft.', '...sstss..ttt.',
            '..spttps.tst..', '.sppttpssst...', '.sptpptst.t...', '..sptpps..t...', '..stpptps.t...', '.sppptpps.....',
            '.spppspps.....', '..sss.sss.....', '..ss...ss.....'], palette: { s: '#343044', p: '#6d5586', f: '#bfbdca', t: '#d7bae9' }, light: '#f0dbff'
    },
    'fractured-hroth': {
        cells: ['...t....t.....', '...st..ts.....', '..sttttts.....', '..sftftts..tt.', '..sfftfs...tt.', '...stpts...tt.',
            '..spttps..t...', '.sptptpssst...', '.sptpptss.t...', '..sppppps.t...', '..sptptps.t...', '..sppppps.....',
            '.spppspps.....', '.sss..sss.....', '..ss...ss.....'], palette: { s: '#303343', p: '#637495', f: '#c6a48f', t: '#e9c684' }, light: '#f5df9b'
    }
};
export function paintGiantHammer(g, at, aim, braced, striking) {
    g.save();
    g.translate(at.x, at.y);
    g.rotate(Math.atan2(aim.y, aim.x) + (braced ? -.58 : 0));
    const reach = striking ? HAMMER_REACH : braced ? 38 : 25;
    g.fillStyle = '#493848';
    g.fillRect(0, -2, reach - 8, 4);
    g.fillStyle = '#9db5c4';
    g.fillRect(reach - 17, -10, 18, 20);
    g.strokeStyle = '#e1c984';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(reach - 12, -6);
    g.lineTo(reach - 4, 0);
    g.lineTo(reach - 12, 6);
    g.stroke();
    if (striking) {
        g.globalAlpha = .7;
        g.beginPath();
        g.arc(0, 0, reach, -.96, .96);
        g.stroke();
    }
    g.restore();
}
export function paintCharacter(g, hero, point, time, move, aim, firing, reduced, grace, dusk = false) {
    const { cells } = HEROES[hero];
    const palette = dusk ? { s: '#272a3d', p: '#595879', f: '#c2b0ba', t: '#adbce8' } : HEROES[hero].palette;
    const light = dusk ? '#cfcbf2' : HEROES[hero].light;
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
