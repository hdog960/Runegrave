import { reachableFloor } from '../enemies/encounters.js';
import { safeSpawn, type CollisionWorld, type Vec2 } from '../physics/world.js';
import type { EmberPad } from '../health/emberTrial.js';

export const FROST_DURATION=1.18;
export const FROST_SPEED_FACTOR=.58;
const FROST_PERIOD=2.65;
const RADIUS=13;
export const frostSpeed=(remaining:number):number=>remaining>0?FROST_SPEED_FACTOR:1;

export function frostPadFlags(seconds:number,offset:number):Pick<EmberPad,'active'|'warning'>{
  const phase=((seconds+offset)%FROST_PERIOD+FROST_PERIOD)%FROST_PERIOD;
  return {warning:phase>=.48&&phase<1.05,active:phase>=1.05&&phase<1.87};
}

export function placeFrostPads(world:CollisionWorld,reserved:readonly Vec2[],strong:boolean):EmberPad[]{
  const reachable=reachableFloor(world,safeSpawn(world));
  const pads:EmberPad[]=[];
  const targets=strong?[world.width*.41,world.width*.66]:[world.width*.54];
  for(const [index,x] of targets.entries()){
    const y=(world.minY+world.maxY)/2+(index===0?9:-13);
    const points=reachable.filter(point=>reserved.every(other=>Math.hypot(point.x-other.x,point.y-other.y)>35)&&
      pads.every(other=>Math.hypot(point.x-other.x,point.y-other.y)>48));
    points.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    if(points[0])pads.push({...points[0],id:`frost-pad:${index}`,radius:RADIUS,phase:-index*1.13,active:false,warning:false});
  }
  return pads;
}
