import type { EmberPad } from './emberTrial.js';
import { placePulsePads } from './frost.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export const MAX_MUSPEL_HEAT=1;
export const MUSPEL_SCALD=2;
export const HEAT_AFTER_SCALD=.30;

export function placeLavaVents(world:CollisionWorld,reserved:readonly Vec2[],guardian:boolean):EmberPad[] {
  return placePulsePads(world,reserved,guardian?[.28,.53,.75]:[.37,.68],17,'lava-vent');
}

export function lavaVentFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const period=3.45;
  const phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.55&&phase<1.58,active:phase>=1.58&&phase<2.55};
}

export function stepMuspelHeat(heat:number,seconds:number,exposed:boolean):Readonly<{heat:number;scalded:boolean}> {
  const next=heat===MAX_MUSPEL_HEAT?heat:Math.min(MAX_MUSPEL_HEAT,Math.max(0,heat+seconds*(exposed?2.1:-.28)));
  return {heat:next,scalded:next===MAX_MUSPEL_HEAT};
}
