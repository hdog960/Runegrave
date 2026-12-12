import { placePulsePads } from './frost.js';
import type { EmberPad } from './emberTrial.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export function deadLightFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const period=3.6;
  const phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.62&&phase<1.67,active:phase>=1.67&&phase<2.29};
}

export function placeDeadLights(world:CollisionWorld,reserved:readonly Vec2[]):EmberPad[] {
  return placePulsePads(world,reserved,[.43,.67],17,'dead-light');
}

export function undertowFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const period=4.5;
  const phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.72&&phase<1.92,active:phase>=1.92&&phase<2.58};
}

export function placeUndertow(world:CollisionWorld,reserved:readonly Vec2[],guardian:boolean):EmberPad[] {
  return placePulsePads(world,reserved,guardian?[.29,.49,.72]:[.37,.68],18,'gjoll-undertow');
}

export function hollowChoirFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const period=4.2;
  const phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.53&&phase<1.38||phase>=1.70&&phase<2.54,
    active:phase>=1.38&&phase<1.70||phase>=2.54&&phase<2.94};
}
