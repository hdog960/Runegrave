import type { CharacterAbility } from '../content/characters.js';
import type { MortalHearts } from '../health/mortalHearts.js';
import type { Vec2 } from '../physics/world.js';

export const FOCUS_SECONDS=.42;
export const GUARD_COOLDOWN=2.6;
export const FRENZY_SECONDS=5.5;
export const FRENZY_CAP=3;
export type CharacterAbilitySave=Readonly<{focus:number;guardCooldown:number;counter:boolean;rage?:number;rageTime?:number}>;
const fresh=()=>({focus:0,guardCooldown:0,counter:false,rage:0,rageTime:0});

export class CharacterTactics {
  private state=fresh();
  constructor(private readonly ability?:CharacterAbility){}

  step(dt:number,moving:boolean):void {
    if(this.ability==='focus')this.state.focus=moving?0:Math.min(FOCUS_SECONDS,this.state.focus+dt);
    if(this.ability==='guard')this.state.guardCooldown=Math.max(0,this.state.guardCooldown-dt);
    if(this.state.rageTime>0){
      this.state.rageTime=Math.max(0,this.state.rageTime-dt);
      if(this.state.rageTime===0)this.state.rage=0;
    }
  }
  boost(moving:boolean):number {
    if(this.ability==='stride'&&moving)return 1.15;
    if(this.ability==='focus'&&this.state.focus>=FOCUS_SECONDS)return 2;
    if(this.ability==='guard'&&this.state.counter)return 1.5;
    if(this.ability==='frenzy')return 1+this.state.rage*.22;
    return 1;
  }
  fired():void {
    if(this.ability==='focus'&&this.state.focus>=FOCUS_SECONDS)this.state.focus=0;
    if(this.ability==='guard')this.state.counter=false;
  }
  guard(actor:Vec2,aim:Vec2,source:Vec2,firing:boolean):boolean {
    if(this.ability!=='guard'||firing||this.state.guardCooldown>0)return false;
    const dx=source.x-actor.x,dy=source.y-actor.y;
    const length=Math.hypot(dx,dy)*Math.hypot(aim.x,aim.y);
    if(length<1e-8||(dx*aim.x+dy*aim.y)/length<Math.SQRT1_2)return false;
    this.state.guardCooldown=GUARD_COOLDOWN;
    this.state.counter=true;
    return true;
  }
  wounded():void {
    if(this.ability!=='frenzy')return;
    this.state.rage=Math.min(FRENZY_CAP,this.state.rage+1);
    this.state.rageTime=FRENZY_SECONDS;
  }
  roomCleared(health:MortalHearts):void {
    if(this.ability==='hearth')health.heal(1);
  }
  get readout():string {
    if(this.ability==='hearth')return 'HEARTH MENDING';
    if(this.ability==='focus')return this.state.focus>=FOCUS_SECONDS?'SHOT FOCUSED':'STAND TO FOCUS';
    if(this.ability==='guard')return this.state.counter?'COUNTER READY':this.state.guardCooldown>0?'SHIELD RECOVERING':'SHIELD READY';
    if(this.ability==='stride')return 'STRIDE POWER';
    if(this.ability==='foresight')return 'FORESIGHT';
    if(this.ability==='flight')return 'SPECTRAL FLIGHT';
    if(this.ability==='frenzy')return this.state.rage?`FRENZY ${this.state.rage}/${FRENZY_CAP}`:'FRENZY READY';
    if(this.ability==='shade')return 'SPECTRAL RETURN';
    if(this.ability==='runeforge')return 'TEMPER AT A MERCHANT';
    if(this.ability==='oracle')return 'ORACLE SEEKING';
    return 'FATEBREAKER';
  }
  exportSave():CharacterAbilitySave{return {...this.state};}
  restore(state?:CharacterAbilitySave):void{this.state=state?{...state,rage:state.rage??0,rageTime:state.rageTime??0}:fresh();}
}
