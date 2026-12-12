import type { Infusion } from '../combat/elements.js';
import { withinRuneBlast } from '../combat/runeBomb.js';
import type { CombatProfile } from '../combat/soulbolts.js';
import type { HostileEncounter } from '../enemies/encounters.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export const HAMMER_WINDUP=.26;
export const HAMMER_RECOVERY=.77;
export const HAMMER_REACH=72;
const HAMMER_SWEET_SPOT=40;
const HAMMER_FACING=.58;
const MAX_TARGETS=3;

export type GiantHammerSave=Readonly<{windup:number;recovery:number;direction?:Vec2}>;

export class GiantHammer {
  private windup=0;
  private recovery=0;
  private direction:Vec2|undefined;

  get ready(){return this.windup===0&&this.recovery===0;}
  get braced(){return this.windup>0;}
  get aim(){return this.direction;}
  get readout(){return this.braced?'HAMMER BRACED':this.recovery>0?'HAMMER RECOVERING':'HAMMER READY';}

  wind(direction:Vec2):boolean {
    const length=Math.hypot(direction.x,direction.y);
    if(!this.ready||length<.01)return false;
    this.direction={x:direction.x/length,y:direction.y/length};
    this.windup=HAMMER_WINDUP;
    return true;
  }

  step(dt:number):Vec2|undefined {
    this.recovery=Math.max(0,this.recovery-dt);
    if(!this.braced)return;
    this.windup=Math.max(0,this.windup-dt);
    if(this.windup>0)return;
    const swing=this.direction;
    this.direction=undefined;
    this.recovery=HAMMER_RECOVERY;
    return swing;
  }

  stopSwing():void {
    if(this.braced)this.recovery=HAMMER_RECOVERY;
    this.windup=0;
    this.direction=undefined;
  }

  save():GiantHammerSave {return {windup:this.windup,recovery:this.recovery,direction:this.direction};}
  restore(saved?:GiantHammerSave):void {
    this.windup=saved?.windup??0;
    this.recovery=saved?.recovery??0;
    this.direction=saved?.direction&&{...saved.direction};
  }
}

export function sweepHammer(actor:Vec2,aim:Vec2,world:CollisionWorld,encounter:HostileEncounter,
  profile:CombatProfile,infusions:readonly Infusion[]):number {
  const maxReach=Math.min(98,HAMMER_REACH*Math.sqrt(profile.range/250));
  const candidates=encounter.enemies.flatMap(foe=>{
    if(!foe.alive||foe.state==='hidden')return [];
    const dx=foe.x-actor.x,dy=foe.y-actor.y;
    const distance=Math.hypot(dx,dy);
    const direction={x:dx/Math.max(1,distance),y:dy/Math.max(1,distance)};
    return direction.x*aim.x+direction.y*aim.y>=HAMMER_FACING&&withinRuneBlast(world,actor,foe,maxReach)?
      [{foe,direction,distance}]:[];
  }).sort((a,b)=>a.distance-b.distance);
  let hits=0;
  for(const {foe,distance,direction} of candidates.slice(0,MAX_TARGETS)){
    const tip=distance>=HAMMER_SWEET_SPOT;
    const elements:readonly Infusion[]=tip?[...infusions,{element:'lightning',stacks:1}]:infusions;
    const ignored=new Set(encounter.enemies.filter(other=>other!==foe).map(other=>other.id));
    if(encounter.hitAt(foe,0,profile.damage*(tip?2.5:1.6)+1.2,direction,elements,ignored))hits++;
  }
  return hits;
}
