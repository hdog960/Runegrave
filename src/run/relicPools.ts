import { RARITY_WEIGHTS, RELIC_REGISTRY, type RelicDefinition, type RelicId, type RelicSource } from '../content/relicRegistry.js';
import type { CharacterId } from '../content/characters.js';
import type { ChallengeId } from '../content/challenges.js';
import type { SeededRng } from '../core/rng.js';
import { pickWeighted } from './encounterSelection.js';

export type RelicEligibility = Readonly<{floor:number;character:CharacterId;veteran:boolean;owned:readonly RelicId[];
  challenges?:readonly ChallengeId[]}>;
export const RELIC_SOURCE_LABELS:Readonly<Record<RelicSource,string>>={
  treasure:'HOARD',boss:'GUARDIAN',shop:'MERCHANT',secret:'SECRET CACHE',divine:'DIVINE SHRINE',covenant:'COVENANT',
  specialty:'RANK TROPHY',forge:'FORGE',light:'LIGHTWELL',growth:'GROVE SHRINE',miniboss:'CHAMPION TROPHY',gauntlet:'GAUNTLET PRIZE'
};
const QUALITY_WEIGHTS=[8,7,6,5,4] as const;

export function relicPoolWeight(relic:RelicDefinition):number {
  return RARITY_WEIGHTS[relic.rarity]*QUALITY_WEIGHTS[relic.quality]!;
}

export function eligibleRelics(source:RelicSource,context:RelicEligibility):RelicDefinition[] {
  const owned=new Set(context.owned);
  const groups=new Set(context.owned.map(id=>RELIC_REGISTRY.get(id)?.eligibility?.exclusiveGroup).filter(Boolean));
  return RELIC_REGISTRY.forPool(source).filter(relic=>{
    if(owned.has(relic.id))return false;
    const rule=relic.eligibility;
    return !rule||context.floor>=(rule.minFloor??1)&&(!rule.character||rule.character===context.character)&&
      (!rule.veteran||context.veteran)&&(!rule.exclusiveGroup||!groups.has(rule.exclusiveGroup))&&
      (!rule.challenge||context.challenges?.includes(rule.challenge)===true);
  });
}

export function drawRelicFromPool(source:RelicSource,context:RelicEligibility,rng:SeededRng):RelicDefinition|undefined {
  const eligible=eligibleRelics(source,context);
  return eligible.length?pickWeighted(eligible,relicPoolWeight,rng):undefined;
}

export function relicOfferPrice(source:RelicSource,relic:RelicDefinition):number {
  if(source==='shop')return 10+relic.quality*4;
  if(source==='covenant')return 6+relic.quality*3;
  if(source==='forge')return relic.id==='dwarf-forged-edge'?17:13;
  return 0;
}
