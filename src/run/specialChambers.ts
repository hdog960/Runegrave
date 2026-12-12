import { FINAL_GUARDIAN_GENERATION } from '../content/finalGuardians.js';
import { FINAL_CHAPTER_GUARDIANS } from './guardianSources.js';
import { FINAL_CHAMBERS } from './finalChambers.js';
import { UNWRITTEN_CHAMBERS, UNWRITTEN_CHAMPIONS, UNWRITTEN_GENERATION } from './unwrittenChambers.js';
import type { BossId } from '../content/bossCatalog.js';
import { rngStream } from '../core/rng.js';
import type { FirstRoom } from './firstSoul.js';
import { SPECIAL_GEOMETRY_IDS, type RoomGeometryId } from './roomGeometry.js';
import type { CampaignChapter } from './routeGraph.js';
import { CAMPAIGN_CHAPTERS } from './routeGraph.js';
import { CHECKPOINT_GENERATION, checkpointGeometry } from './checkpointChambers.js';

import { ELITE_CHAMPIONS } from '../content/eliteBosses.js';
import { ELITE_CHAMBERS, ELITE_GENERATION } from './eliteChambers.js';
import { DEEP_REALM_GEOMETRY } from './deepRealmChambers.js';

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
type SpecialDraw=Readonly<{guardian:{boss:BossId;geometry:RoomGeometryId};gauntlet:{encounter:FirstRoom;geometry:RoomGeometryId}}>;
const [rootvaultChampion,ashenChampion,helheimChampion,eliteChampion]=SPECIAL_GUARDIANS;
const ashenSpecials={gauntlets:SPECIAL_GAUNTLETS.slice(3,6),guardian:ashenChampion,elite:eliteChampion};
const CHAPTER_SPECIALS:Readonly<Partial<Record<CampaignChapter,ChapterSpecials>>>={
  rootvault:{gauntlets:SPECIAL_GAUNTLETS.slice(0,3),guardian:rootvaultChampion},
  'ashen-vault':ashenSpecials,
  'frost-crossing':ashenSpecials,
  'halls-of-hel':{gauntlets:SPECIAL_GAUNTLETS.slice(6,9),guardian:helheimChampion,elite:eliteChampion}
};
const CHECKPOINT_GUARDIANS:Readonly<Partial<Record<CampaignChapter,BossId>>>={
  rootvault:'moss-lord','ashen-vault':'kiln-matron','frost-crossing':'white-reaver','halls-of-hel':'censer-keeper',
  'shattered-causeway':'sun-judge',valaskjalf:'gold-harbinger','nastrond-shore':'wreck-king'
};
const CHECKPOINT_WAVES:Readonly<Partial<Record<CampaignChapter,FirstRoom['waves']>>>={
  'shattered-causeway':[['gilded-orb','sky-fetch'],['spearlight','gilded-orb'],['sky-fetch','spearlight']],
  valaskjalf:[['gilded-orb','gilded-orb'],['spearlight','sky-fetch'],['spearlight','gilded-orb','sky-fetch']],
  'nastrond-shore':[['dead-censer','river-wight'],['shore-crusher','mire-reclaimer'],['dead-censer','shore-crusher']]
};

export function drawSpecialChambers(seed:string,chapter:CampaignChapter,generation=4):SpecialDraw|undefined {
  const finalGuardian=FINAL_CHAPTER_GUARDIANS[chapter];
  if(finalGuardian&&generation>=FINAL_GUARDIAN_GENERATION){
    const rng=rngStream(seed,'final:guardian');
    if(rng.int(4)===0){
      const {biome}=CAMPAIGN_CHAPTERS[chapter];
      const geometries=DEEP_REALM_GEOMETRY[biome];
      const index=rng.int(2);
      return {guardian:{boss:finalGuardian,geometry:geometries[index]!},
        gauntlet:{encounter:FINAL_CHAMBERS[biome][index]!,geometry:geometries[1-index]!}};
    }
  }
  const unwritten=UNWRITTEN_CHAMPIONS[chapter];
  if(unwritten&&generation>=UNWRITTEN_GENERATION){
    const rng=rngStream(seed,'unwritten:champion');
    if(rng.int(3)===0){
      const {biome}=CAMPAIGN_CHAPTERS[chapter];
      const geometries=DEEP_REALM_GEOMETRY[biome];
      const index=rng.int(2);
      return {guardian:{boss:unwritten,geometry:geometries[index]!},
        gauntlet:{encounter:UNWRITTEN_CHAMBERS[biome][index]!,geometry:geometries[1-index]!}};
    }
  }
  const bosses=ELITE_CHAMPIONS[chapter];
  if(generation>=ELITE_GENERATION&&bosses){
    const rng=rngStream(seed,'elite-champions');
    if(rng.int(4)!==0||chapter==='serpent-gullet'||chapter==='serpent-heart'){
      const biome=CAMPAIGN_CHAPTERS[chapter].biome;
      const encounters=ELITE_CHAMBERS[biome],geometries=DEEP_REALM_GEOMETRY[biome];
      const index=rng.int(2);
      const encounter=encounters[rng.int(encounters.length)]!;
      return {guardian:{boss:bosses[index]!,geometry:geometries[index]!},
        gauntlet:{encounter:{...encounter,id:`elite-${encounter.id}`,strength:2},geometry:geometries[1-index]!}};
    }
  }
  const config=CHAPTER_SPECIALS[chapter];
  if(generation>=CHECKPOINT_GENERATION){
    const boss=CHECKPOINT_GUARDIANS[chapter];
    if(!boss)return;
    const rng=rngStream(seed,'checkpoint-champion');
    const extra=CHECKPOINT_WAVES[chapter];
    const geometries=checkpointGeometry(CAMPAIGN_CHAPTERS[chapter].biome);
    const index=rng.int(geometries.length);
    const guardian={boss,geometry:geometries[index]!};
    if(extra){
      const encounter:FirstRoom={id:`gauntlet-${chapter}`,title:'THE GAUNTLET',family:'FATE',rune:'ᚾ',accent:'#d4c1ae',waves:extra,strength:2};
      return {guardian,gauntlet:{encounter,geometry:geometries[1-index]!}};
    }
    const legacy=drawSpecialChambers(seed,chapter,4);
    if(legacy&&rng.int(3)!==0)return {...legacy,guardian};
    return legacy;
  }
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
