import { placePulsePads } from './frost.js';
import type { EmberPad } from './emberTrial.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export type ForestSite='alfheim'|'vanaheim';
export const ROOT_SNARE_SECONDS=1.3;
export const rootSlow=(time:number):number=>time>0?.52:1;

export function forestHazardFlags(seconds:number,offset:number,site:ForestSite):Pick<EmberPad,'active'|'warning'> {
  const period=site==='alfheim'?3.1:2.8;
  const phase=((seconds+offset)%period+period)%period;
  return site==='alfheim'?{warning:phase>=.52&&phase<1.4,active:phase>=1.4&&phase<1.77}:
    {warning:phase>=.68&&phase<1.21,active:phase>=1.21&&phase<2.25};
}
export function placeForestHazards(world:CollisionWorld,reserved:readonly Vec2[],site:ForestSite):EmberPad[]{
  return placePulsePads(world,reserved,site==='alfheim'?[.47,.67]:[.36,.61],site==='alfheim'?13:15,`${site}-bloom`);
}
