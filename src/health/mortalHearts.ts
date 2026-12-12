/** v0.07 — Mortal Hearts, tracked as half-heart units (2 units per container).
 * No browser clock or DOM access: only the fixed-step simulation advances grace time.
 * Spirit, Cursed, and Bone protection are resolved before Mortal containers.
 */
import { HeartProtection, type ProtectionKind, type ProtectionState } from './protection.js';

export const HALF_HEARTS_PER_CONTAINER = 2;
export const STARTING_MORTAL_CONTAINERS = 3;
export const DAMAGE_GRACE_SECONDS = 1.0;
const HEALTH_EPS = 1e-9;
export type HurtResult = 'ignored' | 'blocked' | 'hurt' | 'dead' | 'converted';
export type HeartState = Readonly<{
  units:number;maxUnits:number;containers:number;grace:number;dead:boolean;
  hits:number;blocked:number;healed:number;source:string|null;
}>;
export type HeartSave=Readonly<{mortal:HeartState;protection:ProtectionState}>;
export function validateHalfHearts(value:number):void {
  if (!Number.isSafeInteger(value)||value<1||value>100) throw new RangeError('Health changes must be 1–100 positive half-hearts');
}
export type MortalRecovery='ordinary'|'ritual-only';

export class MortalHearts {
  maxUnits:number;
  private readonly initialMaxUnits:number;
  private units:number;
  private grace=0;
  private dead=false;
  private hits=0;
  private blocked=0;
  private healed=0;
  private source:string|null=null;
  private readonly shield=new HeartProtection();
  constructor(containers=STARTING_MORTAL_CONTAINERS,private readonly recovery:MortalRecovery='ordinary'){
    if(!Number.isSafeInteger(containers)||containers<1||containers>12)throw new RangeError('Invalid mortal-heart capacity');
    this.maxUnits=containers*HALF_HEARTS_PER_CONTAINER;
    this.initialMaxUnits=this.maxUnits;
    this.units=this.maxUnits;
  }
  get state():HeartState {return {
    units:this.units,maxUnits:this.maxUnits,containers:this.maxUnits/2,
    grace:this.grace,dead:this.dead,hits:this.hits,blocked:this.blocked,healed:this.healed,source:this.source
  };}
  step(dt:number):void {
    if(!Number.isFinite(dt)||dt<=0||dt>1/30)throw new RangeError('Health requires a bounded fixed tick');
    if(!this.dead)this.grace=Math.max(0,this.grace-dt);
    if(this.grace<HEALTH_EPS)this.grace=0;
  }
  guard():'blocked' {this.blocked++;return 'blocked';}
  hurt(halfHearts:number,source:string,kind:'normal'|'curse-spirit'='normal'):HurtResult {
    validateHalfHearts(halfHearts);
    if(!source||source.length>64)throw new Error('Damage needs a specific source');
    if(this.dead)return 'ignored';
    if(this.grace>0)return this.guard();
    if(kind==='curse-spirit'&&this.shield.convertSpiritToCursed(halfHearts)){
      this.source=source;
      this.grace=DAMAGE_GRACE_SECONDS;
      return 'converted';
    }
    this.units=Math.max(0,this.units-this.shield.absorb(halfHearts));
    this.hits++;this.source=source;
    if(this.units===0){this.dead=true;this.grace=0;return 'dead';}
    this.grace=DAMAGE_GRACE_SECONDS;
    return 'hurt';
  }
  revive(halfHearts:number):boolean {
    validateHalfHearts(halfHearts);
    if(!this.dead)return false;
    this.units=Math.min(halfHearts,this.maxUnits);
    this.dead=false;
    this.grace=DAMAGE_GRACE_SECONDS;
    return true;
  }
  heal(halfHearts:number,source:'ordinary'|'ritual'='ordinary'):number {
    validateHalfHearts(halfHearts);
    if(this.dead||this.recovery==='ritual-only'&&source!=='ritual')return 0; // a normal healing pickup is never a revival
    const mortalHealed=Math.min(this.maxUnits-this.units,halfHearts);
    this.units+=mortalHealed;
    const restored=mortalHealed+this.shield.heal(halfHearts-mortalHealed);
    this.healed+=restored;
    return restored;
  }
  get protection(){return this.shield.state;}
  get totalUnits():number {return this.units+this.shield.totalUnits;}
  get canHeal():boolean {return this.recovery==='ordinary'&&!this.dead&&(this.units<this.maxUnits||this.shield.canHeal);}
  canGrantProtection(kind:ProtectionKind):boolean{return !this.dead&&this.shield.canGrant(kind);}
  grantProtection(kind:ProtectionKind,units:number):number {
    validateHalfHearts(units);
    return this.dead?0:this.shield.grant(kind,units);
  }
  healWithOverflow(halfHearts:number):Readonly<{healed:number;converted:number}> {
    const healed=this.heal(halfHearts);
    const leftover=this.recovery==='ordinary'?halfHearts-healed:0;
    return {healed,converted:leftover?this.grantProtection('spirit',leftover):0};
  }
  takeCurseRetaliation():number {return this.shield.takeRetaliation();}
  takeSpecialBreaks():ReturnType<HeartProtection['takeSpecialBreaks']>{return this.shield.takeSpecialBreaks();}
  carryEternalForward():boolean {
    if(this.dead)return false;
    const eternal=this.shield.takeEternal();
    if(eternal===0)return false;
    if(eternal===2&&this.addContainer())return true;
    this.shield.grant('spirit',eternal);
    return false;
  }
  /** Genuinely increases both maximum and current health; capped to twelve Mortal containers. */
  addContainer():boolean {
    if(this.dead||this.maxUnits>=24)return false;
    this.maxUnits+=2;this.units=Math.min(this.maxUnits,this.units+2);return true;
  }
  spendContainer():boolean {
    if(this.dead||this.maxUnits<=HALF_HEARTS_PER_CONTAINER)return false;
    this.maxUnits-=HALF_HEARTS_PER_CONTAINER;
    this.units=Math.min(this.units,this.maxUnits);
    return true;
  }
  offerMortalHearts(halfHearts:number):boolean {
    validateHalfHearts(halfHearts);
    if(this.dead||this.units<=halfHearts)return false;
    this.units-=halfHearts;
    return true;
  }
  exportSave():HeartSave {return {mortal:this.state,protection:this.protection};}
  restore({mortal,protection}:HeartSave):void {
    const {units,maxUnits,grace,dead,hits,blocked,healed,source}=mortal;
    if(!Number.isSafeInteger(maxUnits)||maxUnits<2||maxUnits>24||maxUnits%2!==0||
      !Number.isSafeInteger(units)||units<0||units>maxUnits||!Number.isFinite(grace)||grace<0||grace>1||
      typeof dead!=='boolean'||dead!==(units===0)||[hits,blocked,healed].some(value=>!Number.isSafeInteger(value)||value<0)||
      source!==null&&(typeof source!=='string'||source.length>64))throw new RangeError('Invalid saved Mortal Hearts');
    this.shield.restore(protection);
    this.units=units;this.maxUnits=maxUnits;this.grace=grace;this.dead=dead;
    this.hits=hits;this.blocked=blocked;this.healed=healed;this.source=source;
  }
  reset():void {
    this.maxUnits=this.initialMaxUnits;
    this.units=this.maxUnits;this.grace=0;this.dead=false;
    this.hits=0;this.blocked=0;this.healed=0;this.source=null;
    this.shield.reset();
  }
}
/** Full, half-full and empty container states; there are no fake extra hearts. */
export function heartSlots(units:number,maxUnits:number):readonly ('full'|'half'|'empty')[] {
  if(!Number.isSafeInteger(units)||!Number.isSafeInteger(maxUnits)||maxUnits<2||maxUnits%2!==0||units<0||units>maxUnits)
    throw new RangeError('Invalid mortal heart display state');
  return Array.from({length:maxUnits/2},(_,i)=>units>=2*i+2?'full':units===2*i+1?'half':'empty');
}
