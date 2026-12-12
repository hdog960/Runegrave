import type { FloorBiome } from '../content/realmCatalog.js';

export const DEEPER_OATHS_GENERATION=18;
export const OATH_PRICE=2;
export const OATH_GIFT=2;
export const FEATHER_SECONDS=4;
export const LAST_FEATHER='valkyries-last-feather';

export function deeperHeart(biome:FloorBiome,depth:number):Readonly<{kind:'eternal'|'golden'|'rot';amount:number}>|undefined {
  if(biome==='asgard'&&depth===4)return {kind:'eternal',amount:2};
  if(biome==='jotunheim'&&depth===7)return {kind:'golden',amount:2};
  if((biome==='helheim'||biome==='muspelheim')&&depth===7)return {kind:'rot',amount:2};
}
