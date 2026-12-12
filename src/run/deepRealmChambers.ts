import type { FloorBiome } from '../content/realmCatalog.js';
import type { FirstRoom } from './firstSoul.js';
import type { RoomGeometryId } from './roomGeometry.js';

export const DEEP_REALM_GENERATION=20;

type Battle=readonly [id:string,title:string,waves:FirstRoom['waves']];
function encounters(family:FirstRoom['family'],accent:string,artBaseId:string,entries:readonly Battle[]):FirstRoom[] {
  return entries.map(([id,title,waves])=>({id,title,waves,artBaseId,family,accent,rune:'ᛝ',strength:1}));
}

export const DEEP_REALM_CHAMBERS:Readonly<Record<FloorBiome,readonly FirstRoom[]>>={
  midgard:encounters('ROOT','#c9bba1','fs-03',[
    ['flint-benches','Flint Benches',[['flint-reeve']]],
    ['jennys-lintel','Jenny’s Lintel',[['grave-jenny','draugr']]],
    ['grave-offertory','Grave Offertory',[['flint-reeve','skull-hornet'],['grave-jenny','wisp']]],
    ['root-tomb','Root Tomb',[['grave-jenny','mound-sapper'],['flint-reeve','moss-sentinel']]]
  ]),
  niflheim:encounters('SPIRIT','#c5e5eb','fs-16',[
    ['heron-banks','Heron Banks',[['hoarfrost-heron','rime-moth']]],
    ['still-marsh','Still Marsh',[['hoarfrost-heron','snow-echo'],['frost-wolf']]],
    ['white-crossing','White Crossing',[['hoarfrost-heron','hail-miser'],['white-lancer','rime-moth']]]
  ]),
  svartalfheim:encounters('IRON','#d7ae8b','fs-02',[
    ['singing-gears','Singing Gears',[['iron-cricket','slag-sprite']]],
    ['quenched-rail','Quenched Rail',[['iron-cricket','tongs-construct'],['forge-midge']]],
    ['last-bellows','Last Bellows',[['iron-cricket','anvil-knuckle'],['copper-shade','iron-cricket']]]
  ]),
  alfheim:encounters('FATE','#f1dbab','fs-17',[
    ['glare-mill','Glare Mill',[['glare-miller','solar-finch']]],
    ['broken-prism','Broken Prism',[['glare-miller','prism-spirit'],['sun-moth']]],
    ['glass-millrace','Glass Millrace',[['glare-miller','bright-chaser'],['glass-echo','solar-finch']]]
  ]),
  vanaheim:encounters('ROOT','#b7d4a1','fs-13',[
    ['teasel-drift','Teasel Drift',[['teasel-hound','sap-asp']]],
    ['dogrose-den','Dogrose Den',[['teasel-hound','root-mender'],['fennel-witch']]],
    ['hounds-warren','Hounds’ Warren',[['teasel-hound','teasel-hound'],['loam-guard','bramble-crab']]]
  ]),
  muspelheim:encounters('ASH','#efab83','fs-12',[
    ['parsons-chapel','Parson’s Chapel',[['cinder-parson','ember-spitter']]],
    ['cold-braziers','Cold Braziers',[['cinder-parson','firebrand-archer'],['ash-hound']]],
    ['coal-choir','Coal Choir',[['cinder-parson','slag-boar'],['cinder-witch','ash-phoenix']]]
  ]),
  jotunheim:encounters('IRON','#d9c5ad','fs-02',[
    ['boulder-loom','Boulder Loom',[['boulder-weaver','scree-hound']]],
    ['loom-stair','Loom Stair',[['boulder-weaver','seam-rider'],['ridge-tosser']]],
    ['spindle-pass','Spindle Pass',[['boulder-weaver','rune-hauler'],['slope-wraith','scree-hound']]]
  ]),
  helheim:encounters('SPIRIT','#cbbce7','fs-25',[
    ['toll-threads','Toll Threads',[['toll-skein','river-wight']]],
    ['unmoored-skein','Unmoored Skein',[['toll-skein','grave-stitcher'],['hollow-skald']]],
    ['burial-net','Burial Net',[['toll-skein','dead-censer'],['mourning-shade','oarless-dead']]]
  ]),
  asgard:encounters('FATE','#efdfaf','fs-21',[
    ['lamps-at-the-gate','Lamps at the Gate',[['gate-luminant','spearlight']]],
    ['golden-porch','Golden Porch',[['gate-luminant','gilded-orb'],['meridian-steed']]],
    ['lamplit-watch','Lamplit Watch',[['gate-luminant','gilt-javelin'],['constellation-keeper','sun-disc']]]
  ]),
  serpent:encounters('SPIRIT','#bdd0ab','fs-25',[
    ['gullet-crawl','Gullet Crawl',[['jaw-crawler','brine-scale']]],
    ['stitched-web','Stitched Web',[['suture-wisp','venom-tongue'],['jaw-crawler']]],
    ['marrow-seam','Marrow Seam',[['jaw-crawler','scale-keeper'],['suture-wisp','marrow-eel']]]
  ])
};

export const DEEP_REALM_GEOMETRY:Readonly<Record<FloorBiome,readonly RoomGeometryId[]>>={
  midgard:['flint-hall','riven-mound'],niflheim:['frost-fen','ice-cloister'],svartalfheim:['quench-yard','rail-lock'],
  alfheim:['glare-terrace','glass-race'],vanaheim:['burr-cut','dogrose-pool'],muspelheim:['ember-chapel','coal-basin'],
  jotunheim:['loom-terraces','stone-spindles'],helheim:['toll-weir','broken-net'],asgard:['lamp-porch','golden-nave'],
  serpent:['jaw-step','suture-walk']
};
