import type { EmberPad } from '../health/emberTrial.js';
import { placePulsePads } from '../health/frost.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

const FLOW_PERIOD=5.6;
export function serpentFlow(seconds:number,heart:boolean):{warn:boolean;direction:1|-1;current:Vec2} {
  const phase=seconds%FLOW_PERIOD;
  const direction=Math.floor(seconds/FLOW_PERIOD)%2===0?1:-1;
  const warn=phase>=1.25&&phase<2.35;
  const force=phase>=2.35&&phase<4.60?(heart?43:32):0;
  return {warn,direction,current:{x:direction*force,y:0}};
}

export function placeSerpentPools(world:CollisionWorld,reserved:readonly Vec2[],guardian:boolean):EmberPad[] {
  return placePulsePads(world,reserved,guardian?[.27,.52,.73]:[.35,.69],18,'serpent-venom');
}

export function serpentPoolFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'> {
  const phase=((seconds+offset)%4.2+4.2)%4.2;
  return {warning:phase>=.87&&phase<1.78,active:phase>=1.78&&phase<2.49};
}
