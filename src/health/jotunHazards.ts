import type { EmberPad } from './emberTrial.js';
import { placePulsePads } from './frost.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export function placeRockfalls(world:CollisionWorld,reserved:readonly Vec2[],guardian:boolean):EmberPad[] {
  return placePulsePads(world,reserved,guardian?[.30,.51,.73]:[.38,.67],19,'jotun-rockfall');
}

export function rockfallFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const period=3.6;
  const phase=((seconds+offset)%period+period)%period;
  return {warning:phase>=.7&&phase<1.78,active:phase>=1.78&&phase<2.05};
}
