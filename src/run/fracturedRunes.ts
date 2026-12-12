import type { Infusion } from '../combat/elements.js';
import type { ProjectileModifier } from '../combat/projectileRules.js';
import type { CombatProfile } from '../combat/soulbolts.js';
import { rngStream } from '../core/rng.js';

type RunePower=Readonly<{
  name:string;
  color:string;
  infusion:Infusion;
  projectile?:ProjectileModifier;
  damage?:number;
  cooldown?:number;
  speed?:number;
  stride?:number;
}>;

const MASKS=[
  {name:'Ash Wolf',color:'#ec9d73',infusion:{element:'fire',stacks:1},damage:.5},
  {name:'Glass Hare',color:'#b4dedf',infusion:{element:'ice',stacks:1},projectile:{kind:'bounce',amount:1},stride:1.12},
  {name:'Pale Crow',color:'#cbbbeb',infusion:{element:'spectral',stacks:1},projectile:{kind:'homing',amount:1},cooldown:.88}
] as const satisfies readonly RunePower[];

export const ASTA_RUNES=[
  {name:'Ember',color:'#f4a06f',infusion:{element:'fire',stacks:2},damage:.65},
  {name:'Rime',color:'#a8dcea',infusion:{element:'ice',stacks:1},projectile:{kind:'pierce',amount:1},speed:1.2},
  {name:'Thunder',color:'#f1df95',infusion:{element:'lightning',stacks:1},cooldown:.76}
] as const satisfies readonly RunePower[];
export const RUNE_CAPACITY=2;
export const RUNE_SECONDS=3.2;
export type RuneSpellSave=Readonly<{slot:number;charges:number;remaining:number}>;

export function lokkMask(seed:string,floor:number,room:string):RunePower {
  return MASKS[rngStream(seed,`lokk:mask:${floor}:${room}`).int(MASKS.length)]!;
}

export function runeProfile(profile:CombatProfile,power?:RunePower):CombatProfile {
  if(!power)return profile;
  return {...profile,damage:profile.damage+(power.damage??0),cooldown:profile.cooldown*(power.cooldown??1),
    speed:profile.speed*(power.speed??1)};
}

export class RuneSpells {
  private slot=0;
  private charges=RUNE_CAPACITY;
  private remaining=0;

  get next(){return ASTA_RUNES[this.slot]!;}
  get active():RunePower|undefined {
    if(this.remaining>0)return ASTA_RUNES[(this.slot+ASTA_RUNES.length-1)%ASTA_RUNES.length];
  }
  get ready(){return this.charges>0&&this.remaining===0;}
  get readout(){
    return this.active?`${this.active.name.toUpperCase()} CASTING`:`${this.next.name.toUpperCase()} · ${this.charges}/${RUNE_CAPACITY}`;
  }
  cast():boolean {
    if(!this.ready)return false;
    this.charges--;
    this.slot=(this.slot+1)%ASTA_RUNES.length;
    this.remaining=RUNE_SECONDS;
    return true;
  }
  step(dt:number):boolean {
    if(!this.remaining)return false;
    this.remaining=Math.max(0,this.remaining-dt);
    return this.remaining===0;
  }
  roomCleared():void {
    this.remaining=0;
    this.charges=Math.min(RUNE_CAPACITY,this.charges+1);
  }
  save():RuneSpellSave {return {slot:this.slot,charges:this.charges,remaining:this.remaining};}
  restore(save?:RuneSpellSave):void {
    this.slot=save?.slot??0;
    this.charges=save?.charges??RUNE_CAPACITY;
    this.remaining=save?.remaining??0;
  }
}
