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
