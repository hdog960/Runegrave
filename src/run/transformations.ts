import { FINAL_FORMS, FINAL_FORM_GENERATION, TRANSFORMATION_IDS, TRANSFORMATIONS, type TransformationId } from '../content/transformations.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export function countTransformations(items:readonly Readonly<{id:string;forms?:readonly TransformationId[]}>[]):
  Readonly<Record<TransformationId,number>> {
  const counted=new Set<string>(),counts=Object.fromEntries(TRANSFORMATION_IDS.map(id=>[id,0])) as Record<TransformationId,number>;
  for(const item of items){
    if(counted.has(item.id))continue;
    counted.add(item.id);
    for(const tag of new Set(item.forms??[]))counts[tag]++;
  }
  return counts;
}

export function activeTransformations(items:readonly Readonly<{id:string;forms?:readonly TransformationId[]}>[],
  generation=Infinity):TransformationId[] {
  const counts=countTransformations(items);
  return TRANSFORMATION_IDS.filter(id=>counts[id]>=TRANSFORMATIONS[id].required&&
    (generation>=FINAL_FORM_GENERATION||!FINAL_FORMS.includes(id)));
}

const flightWorlds=new WeakMap<CollisionWorld,CollisionWorld>();
export function airborneWorld(world:CollisionWorld):CollisionWorld {
  const cached=flightWorlds.get(world);
  if(cached)return cached;
  let previous=world.solids;
  let passable=previous.filter(solid=>!solid.id.startsWith('chamber-stone:'));
  const flight={...world,get solids(){
    const current=world.solids;
    if(current!==previous){
      previous=current;
      passable=current.filter(solid=>!solid.id.startsWith('chamber-stone:'));
    }
    return passable;
  }};
  flightWorlds.set(world,flight);
  return flight;
}

export const EMBER_WAKE_RADIUS=24;
const INTERVAL=.33;
const ARM_TIME=.17;
const LIFETIME=.88;
type EmberWakeSpot={point:Vec2;life:number;struck:boolean;sweep:number};

export class EmberWake {
  private spots:EmberWakeSpot[]=[];
  private cooldown=0;
  get live():readonly Readonly<EmberWakeSpot>[]{return this.spots;}
  reset():void{this.spots=[];this.cooldown=0;}
  step(dt:number,previous:Vec2,moving:boolean,burn:(point:Vec2)=>number):void {
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(moving&&this.cooldown===0&&this.spots.length<6){
      this.spots.push({point:{...previous},life:LIFETIME,struck:false,sweep:ARM_TIME});
      this.cooldown=INTERVAL;
    }
    for(let i=this.spots.length-1;i>=0;i--){
      const spot=this.spots[i]!;
      spot.life-=dt;
      if(spot.life<=0){this.spots.splice(i,1);continue;}
      if(spot.struck)continue;
      spot.sweep-=dt;
      if(spot.sweep>0)continue;
      spot.sweep=.09;
      spot.struck=burn(spot.point)>0;
    }
  }
}
