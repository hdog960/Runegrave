import { TALISMANS, type TalismanEffect, type TalismanSource, type TalismanTrigger } from '../content/talismans.js';
import type { CombatProfile } from '../combat/soulbolts.js';
import type { SeededRng } from '../core/rng.js';
import type { MortalHearts } from '../health/mortalHearts.js';
import type { FirstSoulInventory } from './firstSoul.js';
import type { TalismanEquipment } from './loadout.js';
import type { RunSupplies } from './supplies.js';

const EMPTY:readonly TalismanEffect[]=[];
export const talismanEffects=(item:TalismanEquipment|undefined)=>item?TALISMANS[item.id]!.effects:EMPTY;

export function drawTalisman(source:TalismanSource,generation:number,rng:SeededRng,held?:string):TalismanEquipment|undefined {
  const eligible=Object.entries(TALISMANS).filter(([id,item])=>id!==held&&item.source===source&&item.minGeneration<=generation);
  if(!eligible.length)return;
  return {slot:'talisman',id:eligible[rng.int(eligible.length)]![0]};
}

export function talismanPrice(price:number,venue:string,effects:readonly TalismanEffect[]):number {
  const discount=effects.find(effect=>effect.kind==='discount'&&effect.venue===venue);
  return discount?.kind==='discount'?Math.max(Math.min(1,price),price-discount.amount):price;
}

export function talismanProfile(profile:CombatProfile,effects:readonly TalismanEffect[]):CombatProfile {
  const next={...profile};
  for(const effect of effects)if(effect.kind==='stat'){
    next[effect.stat]=Math.min(1000,Math.max(effect.stat==='cooldown'?.04:.01,next[effect.stat]*effect.multiplier));
  }
  return next;
}
export function applyTalismanReward(effects:readonly TalismanEffect[],trigger:TalismanTrigger,health:MortalHearts,
  inventory:FirstSoulInventory,supplies:RunSupplies):void {
  for(const effect of effects){
    if(!('trigger' in effect)||effect.trigger!==trigger)continue;
    switch(effect.kind){
      case 'income':inventory.awardSilver(effect.amount);break;
      case 'mend':health.heal(effect.amount);break;
      case 'protection':health.grantProtection(effect.heart,effect.amount);break;
      case 'supply':supplies.collect(effect.supply,effect.amount);break;
    }
  }
}
