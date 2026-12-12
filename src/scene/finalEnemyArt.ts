import type { FINAL_ENEMIES } from '../content/finalEnemies.js';

export const FINAL_ENEMY_MASKS={
  'hinge-sentinel':['.tt...tt.','..scccs..','..scfcs..','.scccccs.','ttccccctt','.sctctcs.','..sc.cs..','.sss.sss.'],
  'sawtooth-revenant':['..t.t.t..','.tscsss..','.scfcfs..','.scccctt.','sccctctt.','.scccss..','..sc.ss..','.sss..ss.'],
  gatebeetle:['...t.t...','..tsts...','..sccfs..','.sccccs..','sccccccs.','sscccccss','.ss.s.ss.','s..s.s..s'],

  'snow-blinded-jarl':['.t..t..t.','.stststs.','.sccfcs..','sccctccs.','sccccccs.','.scctcs..','.scs.scs.','.sss.sss.'],
  'ice-latch-knight':['...ts....','..stfs...','..sccs.t.','.sccccsts','scccccttt','.sctcs.t.','..scs....','.ss.ss...'],
  'hoarfrost-tatter':['.t.s.s.t.','ttsccsstt','.sctctcs.','..scccs..','.sccsccs.','sccs.ss..','ss...s.s.','s..s....s'],

  'hammer-lamp':['....s....','...sts...','..sftfs..','.scccccs.','scctctccs','scccfcccs','.sccccc..','.ss.sss..'],
  'bronze-flue-dwarf':['...t...t.','..sts.st.','..scstt..','.scccfft.','sctctccs.','sccccccs.','.scsccs..','.sss.ss..'],
  'temper-knife':['...ts...t','..stfs.ts','..sccstt.','.sccctt..','sccctcs..','.scccs...','..scs.s..','.ss.sss..'],

  'window-of-midday':['sttttttts','sccsccscs','sctfcftcs','sctccctcs','sccctcccs','sttccctts','scccccccs','sssssssss'],
  'sunfeather-recluse':['t.s...s.t','stsf.sfts','..sccfs..','.scccccs.','scctctscs','..scccss.','...s.s...','..ss.sss.'],
  'burnished-doe':['t.....s.t','st...stts','.sccsft..','sccccfcs.','sccccccs.','.scccss..','..ss.ss..','.ss..ss..'],

  'elder-sap-miller':['..s.t.s..','.stststs.','.sftctfs.','scccccccs','scctctccs','.sctttcs.','.sccsccs.','sss...sss'],
  'thornhide-mallow':['t.t.s.t.t','ststsctst','.sccfcs..','sccccccs.','tcctctcct','.scctccs.','..sc.scs.','.sss.sss.'],
  'briar-necklace':['.t.t.t.t.','ststststs','sscsfsccs','.sccfccs.','..sctcs..','.sccsccs.','.ss...ss.','s.......s'],

  'magma-whittler':['......t..','...sts..t','..scfctt.','.sccctcs.','sccctsss.','.sccfcs..','..scs.s..','.sss.sss.'],
  'coalmouth-lamprey':['...stt...','..sctfts.','.sctftcs.','scccfcct.','scccccts.','.scccss..','..ss.s.s.','..s...ss.'],
  'ash-wheel':['...sss...','.sstctss.','sctcfccts','scctctccs','scctctccs','sctcfccts','.sstctss.','...sss...'],

  'ridges-fallow-keeper':['.t..s..t.','.sts.sts.','sctfcfcts','scccccccs','sctccctcs','ssctctcss','.sccsccs.','.sss.sss.'],
  'runefang-foal':['.t....st.','st...stfs','sccsttcs.','scccccs..','.sccccs..','..scs.s..','...s..s..','.sss..ss.'],
  'loose-cairn-singer':['...t.t...','..sctcs..','.sctftcs.','scccfcccs','.sccsccs.','..scs.s..','.ss...ss.','sss...sss'],

  'dead-sail-steward':['.t.t.t.t.','ststststs','.sctftcs.','sctccctcs','scccccccs','.sccsccs.','..sc.cs..','.ss...ss.'],
  'skein-tugger':['t.......t','st.sss.ts','.sstftss.','..scccs..','.sctctcs.','sccs.sccs','sss...sss','s.......s'],
  'oarless-fare':['...ss...t','..sffs.tt','.scccttt.','sccctcct.','scccccts.','.sccccs..','..sc.ss..','.sss..ss.'],

  'gate-bronze-cantor':['...tt....','.ttststt.','sctfcfcts','scccccccs','sccctcccs','.scctccs.','..scscs..','.sss.sss.'],
  'sky-tithe-jerfalcon':['st.....ts','stst.ssts','.stsfsts.','..sccfs..','...sfc...','..sctcs..','.ss...ss.','.......s.'],
  'valhall-runner':['...stt...','..sftfs..','..sccs...','.sccccs..','sscccts..','..scctss.','..sc.ss..','.ss...ss.'],

  'unfinished-scale':['t..t.t..t','ststfstts','.sctcccs.','sctctctcs','scccccccs','.scctscs.','..scs.s..','.sss..ss.'],
  'sideways-jaw':['s.......t','s..ss..ts','.sccfttts','sctfcctt.','scccccs..','.scccss..','..scs.ss.','..ss...s.'],
  'venom-winnower':['..t...t..','.sts.sts.','.scfcfcs.','sccctcccs','.sctctcs.','..scccs..','.sccsccs.','.sss.sss.']
} as const satisfies Record<keyof typeof FINAL_ENEMIES,readonly string[]>;
