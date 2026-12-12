import type { DEEP_REALM_ENEMIES } from '../content/deepRealmEnemies.js';

export const DEEP_REALM_ENEMY_ART={
  'flint-reeve':['...t.....','..ttt....','.stftss..','sccctccs.','..sctcss.','..scccs..','..scc.s..','.ss...ss.'],
  'grave-jenny':['.s...s...','..sfss...','..scs....','.sctcs..t','sccctcst.','.sctcss..','sccccc...','ss...ss..'],
  'hoarfrost-heron':['.....tt..','....sfctt','....sfc..','...scs...','s.ssfs...','.sctss...','..s..ts..','.ss..ss..'],
  'iron-cricket':['.t.....t.','..ts.st..','...sfs...','.stcccts.','stctctcts','..scccs..','.s..s..s.','s...s...s'],
  'glare-miller':['t...t...t','.s..s..s.','..sctcs..','tstcfctst','..sctcs..','.s..s..s.','t..scs..t','..ss.ss..'],
  'teasel-hound':['......s.t','.....sfss','....sccfs','..sttccst','sccctccs.','.sccscs..','..s..s...','.ss..ss..'],
  'cinder-parson':['....t....','...tft...','..scfcs..','..sctcs.t','.sctctst.','sccctccs.','.sccctcs.','ss.sss.ss'],
  'boulder-weaver':['ss.....ss','scc...ccs','.scs.scs.','..sfcfs..','sctctctcs','.sctctcs.','ss.scs.ss','s..s.s..s'],
  'toll-skein':['.t.....t.','.st...ts.','..stfts..','...scs...','..stcts..','..scfcs..','.st...ts.','ts.....st'],
  'gate-luminant':['.t..s..t.','sttssstts','sctcfctcs','sccftfccs','sctctctcs','sccctcccs','ss..s..ss','ss.sss.ss'],
  'jaw-crawler':['ss.....ss','scs...scs','.sctftcs.','..sctcs..','.sccfccs.','stsscssst','..sccc...','.ss..ss..'],
  'suture-wisp':['....s....','...sts...','..sfcts..','.sctfcts.','stctctcts','.sctctcs.','..ststs..','...s.s...']
} as const satisfies Readonly<Record<keyof typeof DEEP_REALM_ENEMIES,readonly string[]>>;
