import { CharacterTactics, REVENANT_SECONDS, type CharacterAbilitySave } from '../combat/characterTactics.js';
import type { ReleaseWindow, SoulboltCombat } from '../combat/soulbolts.js';
import { CHARACTER_CATALOG, grantCharacterProtection, type CharacterId } from '../content/characters.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { MortalHearts, type HeartSave, type MortalRecovery } from '../health/mortalHearts.js';
import { isPositionFree, moveCircle, HERO_RADIUS, type CollisionWorld, type Vec2 } from '../physics/world.js';
import { FirstSoulInventory, type RuneResource } from './firstSoul.js';
import { FRACTURED_HEROES, isFracturedHero } from './fracturedHeroes.js';
import { airborneWorld } from './transformations.js';

export type HeroRules=Readonly<{
  relicCapacity?:number;
  recovery?:MortalRecovery;
  releaseWindow?:ReleaseWindow;
  travel?:'ground'|'airborne'|'spectral-step';
  revival?:false|Readonly<{units:number;seconds:number}>;
  twinBodies?:Readonly<{switchSeconds:number;tether?:number}>;
}>;
const STANDARD_REVIVAL={units:2,seconds:REVENANT_SECONDS};

export function createHeroSystems(character:CharacterId,seeded:boolean,arenaHearts?:number,overrides:HeroRules={}){
  const identity=seeded?character:'wayfarer';
  const definition=CHARACTER_CATALOG[identity];
  const rules=seeded?{...(isFracturedHero(identity)?FRACTURED_HEROES[identity].rules:{}),...overrides}:{};
  const revival=rules.revival??(identity==='runa'?STANDARD_REVIVAL:false);
  if(revival!==false&&(!Number.isSafeInteger(revival.units)||revival.units<1||revival.units>24||
    !Number.isFinite(revival.seconds)||revival.seconds<=0||revival.seconds>30))throw new RangeError('Invalid hero revival');
  const health=new MortalHearts(arenaHearts??definition.hearts,rules.recovery);
  grantCharacterProtection(definition,health);
  const inventory=new FirstSoulInventory(RELIC_REGISTRY,definition.profile,rules.relicCapacity);
  const tactics=new CharacterTactics(seeded?definition.ability:undefined,revival===false?0:revival.units);
  const spectral=rules.travel==='spectral-step';
  const movement=new HeroMovement(spectral||rules.travel==='airborne'||(rules.travel!=='ground'&&identity==='sigrun'),rules.twinBodies,spectral);
  return {
    definition,health,inventory,tactics,movement,
    revivalSeconds:revival===false?0:revival.seconds,
    configureCombat(combat:SoulboltCombat):void {if(rules.releaseWindow)combat.setReleaseWindow(rules.releaseWindow);},
    restore(saved:Readonly<{health:HeartSave;inventory:RuneResource;tactics?:CharacterAbilitySave}>):void {
      health.restore(saved.health);inventory.restore(saved.inventory);tactics.restore(saved.tactics);
    }
  };
}

export type HeroBodiesSave=Readonly<{resting:Vec2;active:'body'|'echo';delay:number}>;

export const SPECTRAL_STEP_PERIOD=.48;
const SPECTRAL_STEP_TRAVEL=.16;

export class HeroMovement {
  private resting:Vec2|undefined;
  private active:'body'|'echo'='body';
  private delay=0;
  private pulse=0;
  constructor(readonly airborne:boolean,private readonly twin?:HeroRules['twinBodies'],readonly spectral=false){
    if(twin&&(!Number.isFinite(twin.switchSeconds)||twin.switchSeconds<=0||twin.switchSeconds>10||
      twin.tether!==undefined&&(!Number.isFinite(twin.tether)||twin.tether<32||twin.tether>300)))
      throw new RangeError('Invalid body-switch cooldown');
  }
  get pulseState():number|undefined {return this.spectral&&this.pulse>0?this.pulse:undefined;}
  get spectralReadout():string|undefined {
    if(this.spectral)return this.pulse===0?'SPECTRAL STEP READY':this.pulse>SPECTRAL_STEP_PERIOD-SPECTRAL_STEP_TRAVEL?'SPECTRAL DASH':'STEP RECOVERING';
  }
  restorePulse(pulse=0):void {
    if(!Number.isFinite(pulse)||pulse<0||pulse>(this.spectral?SPECTRAL_STEP_PERIOD:0))throw new RangeError('Invalid spectral recovery');
    this.pulse=pulse;
  }
  step(world:CollisionWorld,point:Vec2,velocity:Vec2,dt:number,flying=false,ambient:Vec2={x:0,y:0}):Vec2 {
    this.delay=Math.max(0,this.delay-dt);
    let scale=1;
    if(this.spectral){
      this.pulse=Math.max(0,this.pulse-dt);
      if(this.pulse===0&&Math.hypot(velocity.x,velocity.y)>.01)this.pulse=SPECTRAL_STEP_PERIOD;
      scale=this.pulse>SPECTRAL_STEP_PERIOD-SPECTRAL_STEP_TRAVEL?2.3:0;
    }
    const next=moveCircle(this.airborne||flying?airborneWorld(world):world,point,
      {x:velocity.x*scale+ambient.x,y:velocity.y*scale+ambient.y},dt,HERO_RADIUS);
    if(this.twin?.tether&&this.active==='echo'&&this.resting){
      const radius=this.twin.tether;
      const distance=(target:Vec2)=>Math.hypot(target.x-this.resting!.x,target.y-this.resting!.y);
      if(distance(next)>radius&&distance(next)>=distance(point))return point;
    }
    return next;
  }
  get activeBody():HeroBodiesSave['active'] {return this.active;}
  get restingPosition():Vec2|undefined {return this.resting;}
  get bodyReady():boolean {return !!this.resting&&this.delay===0;}
  switchBodies(world:CollisionWorld,current:Vec2,forcedReturn=false):Vec2|undefined {
    if(!this.twin||!this.resting||!isPositionFree(world,this.resting,HERO_RADIUS)||
      (forcedReturn?this.active!=='echo':this.delay>0))return;
    const next=this.resting;
    this.resting={...current};this.active=this.active==='body'?'echo':'body';this.delay=this.twin.switchSeconds;
    return {...next};
  }
  reset(resting?:Vec2,active:HeroBodiesSave['active']='body'):void {
    this.resting=this.twin&&resting?{...resting}:undefined;this.active=this.resting?active:'body';this.delay=0;this.pulse=0;
  }
  save():HeroBodiesSave|undefined {
    if(this.resting)return {resting:{...this.resting},active:this.active,delay:this.delay};
  }
  restore(world:CollisionWorld,state?:HeroBodiesSave):boolean {
    if(!state){this.reset();return true;}
    if(!this.twin||!(state.active==='body'||state.active==='echo')||!Number.isFinite(state.delay)||state.delay<0||
      state.delay>this.twin.switchSeconds||![state.resting.x,state.resting.y].every(Number.isFinite)||
      !isPositionFree(world,state.resting,HERO_RADIUS))return false;
    this.resting={...state.resting};this.active=state.active;this.delay=state.delay;
    return true;
  }
}
