import type { CampaignChapter } from './routeGraph.js';
import type { UNWRITTEN_BOSSES } from '../content/unwrittenGuardians.js';
import type { FloorBiome } from '../content/realmCatalog.js';
import type { FirstRoom } from './firstSoul.js';

const wave=(id:string,title:string,waves:FirstRoom['waves'],artBaseId:string,accent:string,strength=2):FirstRoom=>
  ({id,title,waves,artBaseId,accent,family:'FATE',rune:'ᚱ',strength});
export const UNWRITTEN_CHAMBERS={
  midgard:[
    wave('threshold-sea','Threshold Sea',[['draugr','threshold-wasp'],['stone-mariner']],'fs-03','#ccbe95'),
    wave('under-the-door','Under the Door',[['threshold-wasp','root-lantern'],['stone-mariner']],'fs-14','#c9c8a5')
  ],
  niflheim:[
    wave('scrap-frost','Scrap Frost',[['frozen-scrapper','pale-glass-witch'],['rime-moth']],'fs-16','#c1dae0'),
    wave('ice-between-steps','Ice Between Steps',[['pale-glass-witch','white-shear'],['frozen-scrapper']],'fs-17','#d1e4e8')
  ],
  svartalfheim:[
    wave('quench-choir','Quench Choir',[['bellows-crow','quench-matron'],['anvil-hauler']],'fs-02','#d2b199'),
    wave('the-glowing-pit','The Glowing Pit',[['quench-matron','slag-rack'],['bellows-crow']],'fs-04','#e8b79e')
  ],
  alfheim:[
    wave('pearls-at-noon','Pearls at Noon',[['sun-spindle-foe','golden-gull'],['sun-moth']],'fs-17','#edd892'),
    wave('the-long-dawn','The Long Dawn',[['golden-gull','daybreak-elk'],['sun-spindle-foe']],'fs-19','#e2cda3')
  ],
  vanaheim:[
    wave('root-crossing','Root Crossing',[['briar-usher','green-wake'],['fern-buck']],'fs-13','#b5c990',1),
    wave('gathered-sap','Gathered Sap',[['green-wake','seed-tortoise'],['briar-usher']],'fs-14','#c7d3a2',1)
  ],
  muspelheim:[
    wave('dried-bellows','Dried Bellows',[['lava-reefer','scorch-rider'],['ash-hound']],'fs-03','#e8a074'),
    wave('the-hot-turn','The Hot Turn',[['scorch-rider','red-flue'],['lava-reefer']],'fs-05','#e59774')
  ],
  jotunheim:[
    wave('two-cairn-songs','Two Cairn Songs',[['scree-guardian','cairn-flutist'],['rune-hauler']],'fs-08','#d4bf9a'),
    wave('the-quiet-ridge','The Quiet Ridge',[['cairn-flutist','stone-hunter'],['scree-guardian']],'fs-09','#c9c3a6')
  ],
  helheim:[
    wave('boats-in-darkness','Boats in Darkness',[['keel-scribe','afterlight-wight'],['wake-moth']],'fs-25','#b8c7c6'),
    wave('a-lantern-returned','A Lantern Returned',[['afterlight-wight','river-wight'],['keel-scribe']],'fs-23','#c2ccd8')
  ],
  asgard:[
    wave('the-banner-room','The Banner Room',[['spire-steward','white-banners'],['sky-fetch']],'fs-12','#e2d19c'),
    wave('under-white-flags','Under White Flags',[['white-banners','vault-mirror'],['spire-steward']],'fs-16','#d9d1a3')
  ],
  serpent:[
    wave('a-spine-shifts','A Spine Shifts',[['toxin-tiller','spine-minder'],['scale-keeper']],'fs-25','#b8c191'),
    wave('water-over-ribs','Water Over Ribs',[['spine-minder','venom-weir'],['toxin-tiller']],'fs-24','#c7c398')
  ]
} as const satisfies Record<FloorBiome,readonly FirstRoom[]>;

export const UNWRITTEN_GENERATION=37;
export const UNWRITTEN_CHAMPIONS:Readonly<Partial<Record<CampaignChapter,keyof typeof UNWRITTEN_BOSSES>>>={
  rootvault:'lintel-regent',
  'ashen-vault':'brazen-jailer',
  'frost-crossing':'white-cairn-mother',
  'halls-of-hel':'cinder-ferrier',
  'shattered-causeway':'spear-of-the-gate',
  'serpent-heart':'coil-inquisitor'
};
