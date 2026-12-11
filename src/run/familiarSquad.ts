import { FAMILIARS, FAMILIAR_IDS, type FamiliarId } from '../content/familiars.js';
import { withinRuneBlast } from '../combat/runeBomb.js';
import type { HostileEncounter } from '../enemies/encounters.js';
import { isPositionFree, type CollisionWorld, type Vec2 } from '../physics/world.js';

type FamiliarPose={id:FamiliarId;point:Vec2;cooldown:number;flash:number;strike?:Vec2};
export type FamiliarSave=Readonly<Partial<Record<FamiliarId,number>>>;

export function validFamiliarSave(value:unknown):value is FamiliarSave {
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  return Object.entries(value).every(([id,remaining])=>
    Object.hasOwn(FAMILIARS,id)&&typeof remaining==='number'&&Number.isFinite(remaining)&&
      remaining>=0&&remaining<=FAMILIARS[id as FamiliarId].interval);
}

export class FamiliarSquad {
  private poses:FamiliarPose[]=[];
  get visible():readonly FamiliarPose[]{return this.poses;}

  sync(ids:readonly FamiliarId[],hero:Vec2):void {
    this.poses=FAMILIAR_IDS.filter(id=>ids.includes(id)).map(id=>
      this.poses.find(pose=>pose.id===id)??{id,point:{...hero},cooldown:0,flash:0});
  }

  step(dt:number,hero:Vec2,world:CollisionWorld,encounter?:HostileEncounter):void {
    for(const pose of this.poses){
      const terms=FAMILIARS[pose.id];
      pose.flash=Math.max(0,pose.flash-dt);
      pose.cooldown=Math.max(0,pose.cooldown-dt);
      const wanted=pose.id==='raven'?{x:hero.x-19,y:hero.y-7}:{x:hero.x+19,y:hero.y+8};
      pose.point=isPositionFree(world,wanted,3)?wanted:hero;
      if(pose.cooldown>0||encounter?.snapshot.phase!=='locked')continue;
      let closest:number=terms.range;
      let target:Vec2|undefined;
      for(const enemy of encounter.enemies){
        if(!enemy.alive||enemy.state==='hidden')continue;
        const distance=Math.hypot(enemy.x-pose.point.x,enemy.y-pose.point.y);
        if(distance>=closest||!withinRuneBlast(world,pose.point,enemy,terms.range))continue;
        target=enemy;closest=distance;
      }
      if(target&&encounter.hitAt(target,0,terms.damage,{x:0,y:0},[terms.infusion])){
        pose.cooldown=terms.interval;
        pose.flash=.25;
        pose.strike={x:target.x,y:target.y};
      }
    }
  }

  save():FamiliarSave {return Object.fromEntries(this.poses.map(pose=>[pose.id,pose.cooldown]));}
  restore(saved?:FamiliarSave):void {
    for(const pose of this.poses){
      pose.cooldown=saved?.[pose.id]??0;pose.flash=0;pose.strike=undefined;
    }
  }
}
