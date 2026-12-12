import type { BossId } from '../content/bossCatalog.js';
import { rngStream } from '../core/rng.js';
import type { FirstRoom } from './firstSoul.js';
import { SPECIAL_GEOMETRY_IDS } from './roomGeometry.js';
import type { CampaignChapter } from './routeGraph.js';

export const SPECIAL_GUARDIANS=['tithe-keeper','hearth-pursuer','grave-bailiff','runebound-jarless'] as const satisfies readonly BossId[];
const GAUNTLET_WAVES:readonly FirstRoom['waves'][]=[
  [['sentinel','wisp'],['charger','archer'],['ash-hound','draugr','wisp']],
  [['spear-wight','bone-stalker'],['ash-hound','mire-slinger'],['shard-husk','tarn-warden']],
  [['archer','sentinel'],['shade','charger'],['ember-spitter','rift-crab']],
  [['charger','charger'],['archer','shard-husk'],['grave-herald','oath-leech']],
  [['iron-hound','slag-sprite'],['anvil-hauler','tongs-construct'],['tarn-warden','oath-leech']],
  [['prism-spirit','lantern-deer'],['briar-boar','root-mender'],['spore-satyr','root-tangler']],
  [['cold-watcher','frost-wolf'],['icicle-sower','mist-binder'],['mist-binder','rime-bell']],
  [['river-wight','lament-weaver'],['briar-boar','oath-collector'],['rift-crab','river-wight']],
  [['oath-collector','shard-husk'],['river-wight','mourning-shade'],['oath-leech','grave-lancer']]
];
export const SPECIAL_GAUNTLETS:readonly FirstRoom[]=GAUNTLET_WAVES.map((waves,index)=>({
  id:`gauntlet-${index+1}`,title:'THE GAUNTLET',family:index<3?'IRON':index<6?'ASH':'FATE',
  rune:'ᚾ',accent:'#ebac84',waves,strength:1+Math.floor(index/3)
}));

type ChapterSpecials=Readonly<{gauntlets:readonly FirstRoom[];guardian:BossId;elite?:BossId}>;
const [rootvaultChampion,ashenChampion,helheimChampion,eliteChampion]=SPECIAL_GUARDIANS;
const ashenSpecials={gauntlets:SPECIAL_GAUNTLETS.slice(3,6),guardian:ashenChampion,elite:eliteChampion};
const CHAPTER_SPECIALS:Readonly<Partial<Record<CampaignChapter,ChapterSpecials>>>={
  rootvault:{gauntlets:SPECIAL_GAUNTLETS.slice(0,3),guardian:rootvaultChampion},
  'ashen-vault':ashenSpecials,
  'frost-crossing':ashenSpecials,
  'halls-of-hel':{gauntlets:SPECIAL_GAUNTLETS.slice(6,9),guardian:helheimChampion,elite:eliteChampion}
};

export function drawSpecialChambers(seed:string,chapter:CampaignChapter){
  const config=CHAPTER_SPECIALS[chapter];
  if(!config)return;
  const rng=rngStream(seed,'special-chambers');
  const gauntlet=config.gauntlets[rng.int(config.gauntlets.length)]!;
  const boss=config.elite&&rng.int(3)===0?config.elite:config.guardian;
  const geometries=[...SPECIAL_GEOMETRY_IDS];
  const guardianGeometry=geometries.splice(rng.int(geometries.length),1)[0]!;
  return {
    gauntlet:{encounter:gauntlet,geometry:geometries[rng.int(geometries.length)]!},
    guardian:{boss,geometry:guardianGeometry}
  };
}

export function gauntletPadFlags(seconds:number,offset:number):Readonly<{warning:boolean;active:boolean}> {
  const period=2.7,phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.52&&phase<1.46,active:phase>=1.46&&phase<2.13};
}
