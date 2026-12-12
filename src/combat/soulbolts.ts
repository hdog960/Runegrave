/** RUNEGRAVE v0.06 — deterministic first combat foundation.
 * The rune effigies/urns are non-hostile training destructibles, NOT distinct enemies.
 * Projectile lifetime, hit ordering, target damage and knockback advance exclusively
 * on fixed simulation steps. No DOM or browser time appears in this module.
 */
import { isPositionFree, moveCircle, overlapsSolid, type CollisionWorld, type Vec2, type Solid } from '../physics/world.js';
import type { Infusion } from './elements.js';
import { CHARGE_FULL, CHARGE_MIN, MAX_PROJECTILE_SECONDS, RETURN_START, rotateProjectile, spawnChildRules, startProjectile,
  turnTowards, type ProjectileRules, type ProjectileRuntime } from './projectileRules.js';

export const SOULBOLT_STATS=Object.freeze({ damage:2, cooldown:0.20, speed:258, range:274, radius:3, knockback:10 });
export type CombatProfile=Readonly<{damage:number;cooldown:number;speed:number;range:number;knockback:number}>;
export const MAX_BOLTS=48;
const COMBAT_EPS=1e-8;

export type TargetKind='effigy'|'urn';
export type TrainingTarget={id:string;kind:TargetKind;x:number;y:number;radius:number;hp:number;maxHp:number;alive:boolean;respawn:number;flash:number};
export type Soulbolt= {id:number;active:boolean;x:number;y:number;dx:number;dy:number;travel:number;damage:number;
  infusions?:readonly Infusion[];flight?:ProjectileRuntime};
export type BeamTrace={from:Vec2;to:Vec2;life:number;cleave?:boolean};
type SoulboltTarget=Readonly<Vec2&{id:string;alive:boolean;state?:string}>;
export type CombatEvent=
  | Readonly<{type:'shot';bulletId:number;x:number;y:number}>
  | Readonly<{type:'impact';bulletId:number;x:number;y:number;targetId:string|null;damage:number}>
  | Readonly<{type:'break';targetId:string;x:number;y:number;kind:TargetKind}>
  | Readonly<{type:'expire';bulletId:number;reason:'range'|'boundary'|'wall'}>;
export type CombatEventType=CombatEvent['type'];
export type EventOf<T extends CombatEventType>=Extract<CombatEvent,{type:T}>;
export type CombatState=Readonly<{shots:number;hits:number;shattered:number;activeBolts:number;liveTargets:number;pooledSlots:number}>;

/** Avoid spawning urns behind solid scenery or on top of the hero. */
export function makeTrainingTargets(world:CollisionWorld,hero:Vec2):TrainingTarget[] {
  const candidates:Array<{id:string;kind:TargetKind;x:number;y:number;radius:number;hp:number}>=[
    {id:'ash-ward-left',kind:'effigy',x:world.width*.30,y:world.height*.48,radius:12,hp:6},
    {id:'ash-ward-right',kind:'effigy',x:world.width*.70,y:world.height*.49,radius:12,hp:6},
    {id:'oath-urn',kind:'urn',x:world.width*.48,y:world.height*.77,radius:10,hp:4}
  ];
  return candidates.map((def,i)=>{
    let found:Vec2|undefined;
    // Search a deterministic small ring if the decorative geometry changes with camera height.
    for(let ring=0;ring<=12&&!found;ring++){
      for(let step=0;step<(ring===0?1:16);step++){
        const a=step*Math.PI/8;
        const p={x:def.x+Math.cos(a)*ring*6,y:def.y+Math.sin(a)*ring*6};
        const away=Math.hypot(p.x-hero.x,p.y-hero.y)>def.radius+24;
        const awayFromOthers=i===0||candidates.slice(0,i).every(c=>Math.hypot(p.x-c.x,p.y-c.y)>def.radius+c.radius+15);
        if(away&&awayFromOthers&&isPositionFree(world,p,def.radius+4)) {found=p;break;}
      }
    }
    if(!found)throw new Error('No safe training-target placement at current camera geometry');
    return {id:def.id,kind:def.kind,x:found.x,y:found.y,radius:def.radius,hp:def.hp,maxHp:def.hp,alive:true,respawn:0,flash:0};
  });
}

/** Fixed-capacity object pool: projectile slots are reused instead of allocated per shot. */
export type ReleaseWindow=Readonly<{opens:number;closes:number;multiplier:number}>;

export class SoulboltCombat {
  readonly bolts:Soulbolt[]=Array.from({length:MAX_BOLTS},()=>({id:0,active:false,x:0,y:0,dx:0,dy:0,travel:0,damage:0}));
  readonly targets:TrainingTarget[];
  readonly beams:BeamTrace[]=[];
  private nextBulletId=1;
  private profile:CombatProfile={...SOULBOLT_STATS};
  private infusions?:readonly Infusion[];
  private rules?:ProjectileRules;
  private charge=0;
  private releaseWindow:ReleaseWindow|undefined;
  private cooldown=0;
  private shots=0;
  private hits=0;
  private shattered=0;
  private listeners=new Map<CombatEventType,Set<(event:CombatEvent)=>void>>();
  private emitting=false;
  private sceneryHit:((point:Vec2,radius:number,damage:number)=>Readonly<{id:string;damage:number}>|null)|null=null;
  private hostileHit:((p:Vec2,radius:number,damage:number,direction:Vec2,infusions?:readonly Infusion[],
    ignored?:ReadonlySet<string>)=>string|null)|null=null;
  private blastHandler?: (point:Vec2,radius:number,damage:number)=>void;
  private hostileTargets?:()=>readonly SoulboltTarget[];
  constructor(private world:CollisionWorld,hero:Vec2,trainingTargets=true){this.targets=trainingTargets?makeTrainingTargets(world,hero):[];}
  setProfile(profile:CombatProfile):void {
    for(const value of Object.values(profile))if(!Number.isFinite(value)||value<=0||value>1000)throw new RangeError('Invalid Soulbolt relic modifier');
    this.profile={...profile};
  }
  get combatProfile():CombatProfile {return {...this.profile};}
  setInfusions(infusions:readonly Infusion[]):void {this.infusions=infusions.length?infusions.map(infusion=>({...infusion})):undefined;}
  setProjectileRules(rules?:ProjectileRules):void {
    if(rules?.charge!==this.rules?.charge)this.charge=0;
    this.rules=rules;
  }
  setReleaseWindow(window?:ReleaseWindow):void {
    if(window&&(![window.opens,window.closes,window.multiplier].every(Number.isFinite)||
      window.opens<=0||window.closes<=window.opens||window.closes>3||window.multiplier<=0||window.multiplier>4))
      throw new RangeError('Invalid charge release window');
    this.releaseWindow=window&&{...window};
    this.charge=0;
  }
  get charging():number{return this.charge;}
  get precisionReadout():string|undefined {
    const window=this.releaseWindow;
    if(!window||this.charge===0)return;
    if(this.charge+COMBAT_EPS<window.opens)return 'HOLD';
    return this.charge<=window.closes+COMBAT_EPS?'RELEASE NOW':'MISSED · RELEASE';
  }
  reflectShot(origin:Vec2,aim:Vec2,damage:number):boolean {
    const length=Math.hypot(aim.x,aim.y);
    if(!Number.isFinite(length)||length<.04||!Number.isFinite(damage)||damage<=0)return false;
    const direction={x:aim.x/length,y:aim.y/length};
    const point={x:origin.x+direction.x*13,y:origin.y+direction.y*13};
    const bolt=this.spawnBolt(point,direction,damage);
    if(!bolt)return false;
    this.shots++;
    this.emit({type:'shot',bulletId:bolt.id,x:point.x,y:point.y});
    return true;
  }
  /** External hostile hit adapter. Damage still originates in this pooled Soulbolt pipeline. */
  setHostileHitHandler(handler:((p:Vec2,radius:number,damage:number,direction:Vec2,infusions?:readonly Infusion[],
    ignored?:ReadonlySet<string>)=>string|null)|null,targets?:()=>readonly SoulboltTarget[]):void {
    this.hostileHit=handler;this.hostileTargets=targets;
  }
  setBlastHandler(handler:(point:Vec2,radius:number,damage:number)=>void):void {
    this.blastHandler=handler;
  }
  setSceneryHitHandler(handler:(point:Vec2,radius:number,damage:number)=>Readonly<{id:string;damage:number}>|null):void {
    this.sceneryHit=handler;
  }
  on<T extends CombatEventType>(type:T,listener:(event:EventOf<T>)=>void):()=>void {
    let set=this.listeners.get(type);
    if(!set){set=new Set();this.listeners.set(type,set);}
    const handler=listener as (event:CombatEvent)=>void;
    set.add(handler);return ()=>set?.delete(handler);
  }
  private emit(e:CombatEvent){
    if(this.emitting)throw new Error('Reentrant combat events are forbidden');
    this.emitting=true;
    try{for(const cb of this.listeners.get(e.type)||[])cb(e);}finally{this.emitting=false;}
  }
  get state():CombatState {return {shots:this.shots,hits:this.hits,shattered:this.shattered,activeBolts:this.bolts.filter(b=>b.active).length,liveTargets:this.targets.filter(t=>t.alive).length,pooledSlots:MAX_BOLTS};}
  /** Dynamic scenery is solid to the hero, but removed immediately on destruction. */
  getMovementWorld():CollisionWorld {
    const extras:Solid[]=this.targets.filter(t=>t.alive).map(t=>({id:`training-${t.id}`,kind:'circle' as const,x:t.x,y:t.y,radius:t.radius}));
    return {...this.world,solids:[...this.world.solids,...extras]};
  }
  fire(origin:Vec2,aim:Vec2,damageMultiplier=1):boolean {
    if(this.cooldown>COMBAT_EPS||!Number.isFinite(aim.x+aim.y))return false;
    if(!Number.isFinite(damageMultiplier)||damageMultiplier<=0)throw new RangeError('Invalid Soulbolt damage multiplier');
    const magnitude=Math.hypot(aim.x,aim.y);
    if(magnitude<=.04)return false;
    const heading={x:aim.x/magnitude,y:aim.y/magnitude};
    const melee=Boolean(this.rules?.cleave);
    const count=Math.max(melee?3:1,1+(this.rules?.multishot??0));
    const damage=Math.min(1000,this.profile.damage*damageMultiplier*(melee?.82:1));
    let fired=false;
    for(let i=0;i<count;i++){
      const direction=rotateProjectile(heading,(i-(count-1)/2)*(melee?.35:.19));
      const point={x:origin.x+direction.x*13,y:origin.y+direction.y*13};
      const bolt=this.spawnBolt(point,direction,damage,this.infusions,this.rules);
      if(!bolt)continue;
      if(!fired)this.cooldown=this.profile.cooldown;
      fired=true;this.shots++;
      this.emit({type:'shot',bulletId:bolt.id,x:point.x,y:point.y});
    }
    return fired;
  }
  private spawnBolt(point:Vec2,direction:Vec2,damage:number,infusions?:readonly Infusion[],rules?:ProjectileRules,
    ignore?:string):Soulbolt|undefined {
    const slot=this.bolts.find(b=>!b.active);
    if(!slot||!isPositionFree(this.world,point,SOULBOLT_STATS.radius))return;
    slot.active=true;slot.id=this.nextBulletId++;slot.x=point.x;slot.y=point.y;slot.dx=direction.x;slot.dy=direction.y;
    slot.travel=0;slot.damage=damage;slot.infusions=infusions;slot.flight=rules?startProjectile(rules,ignore):undefined;
    return slot;
  }
  private splitAt(b:Soulbolt,point:Vec2,ignore?:string):void {
    const flight=b.flight;
    if(!flight?.rules.split||flight.split)return;
    flight.split=true;
    const rules=spawnChildRules(flight.rules),count=flight.rules.split*2;
    for(let i=0;i<count;i++){
      const spread=(i-(count-1)/2)*.55;
      const direction=rotateProjectile({x:b.dx,y:b.dy},spread);
      this.spawnBolt(point,direction,b.damage*.56,b.infusions,rules,ignore);
    }
  }
  private steer(b:Soulbolt,hero:Vec2,dt:number):boolean {
    const flight=b.flight;
    if(!flight||flight.rules.beam||flight.rules.cleave)return true;
    if(flight.rules.return&&b.travel>=this.profile.range*RETURN_START)this.turnBack(flight);
    if(flight.returning){
      const x=hero.x-b.x,y=hero.y-b.y,distance=Math.hypot(x,y);
      if(distance<=8)return false;
      b.dx=x/distance;b.dy=y/distance;return true;
    }
    if(flight.rules.orbit&&flight.elapsed<=.34){
      const curved=rotateProjectile({x:b.dx,y:b.dy},dt*5.4);
      b.dx=curved.x;b.dy=curved.y;
      return true;
    }
    if(!flight.rules.homing)return true;
    let target:SoulboltTarget|undefined,distance=120;
    const targets:readonly SoulboltTarget[]=this.hostileTargets?.()??this.targets;
    for(const candidate of targets){
      const x=candidate.x-b.x,y=candidate.y-b.y,reach=Math.hypot(x,y);
      if(!candidate.alive||candidate.state==='hidden'||flight.hits.has(candidate.id)||reach>=distance||
        x*b.dx+y*b.dy<0)continue;
      const steps=Math.ceil(reach/10);
      let blocked=false;
      for(let i=1;i<=steps&&!blocked;i++){
        blocked=!isPositionFree(this.world,{x:b.x+x*i/steps,y:b.y+y*i/steps},SOULBOLT_STATS.radius);
      }
      if(!blocked){target=candidate;distance=reach;}
    }
    if(target){
      const direction=turnTowards({x:b.dx,y:b.dy},{x:target.x-b.x,y:target.y-b.y},dt*(3+flight.rules.homing*2));
      b.dx=direction.x;b.dy=direction.y;
    }
    return true;
  }
  private turnBack(flight:ProjectileRuntime):void {
    if(flight.returning)return;
    flight.returning=true;
    flight.hits.clear();
  }
  private collisionAt(x:number,y:number):'boundary'|'wall'|undefined {
    if(x<this.world.minX||x>this.world.maxX||y<this.world.minY||y>this.world.maxY)return 'boundary';
    if(this.world.solids.some(s=>overlapsSolid({x,y},SOULBOLT_STATS.radius,s)))return 'wall';
  }
  private burstBolt(bolt:Soulbolt,point:Vec2):void {
    const flight=bolt.flight;
    if(!flight?.rules.burst||flight.burst)return;
    flight.burst=true;
    this.blastHandler?.(point,26+flight.rules.burst*8,Math.min(7,1+bolt.damage*.30));
  }
  private strike(b:Soulbolt,point:Vec2,targetId:string,damage:number):boolean {
    this.hits++;
    this.emit({type:'impact',bulletId:b.id,x:point.x,y:point.y,targetId,damage});
    this.splitAt(b,point,targetId);
    this.burstBolt(b,point);
    const flight=b.flight;
    if(flight&&flight.pierces>0){
      flight.hits.add(targetId);
      flight.pierces--;
      return true;
    }
    if(flight?.rules.return&&!flight.rules.beam&&!flight.rules.cleave&&!flight.returning){
      this.turnBack(flight);
      flight.hits.add(targetId);
    }else b.active=false;
    return false;
  }
  /** Small deterministic movement slices prevent high-velocity tunneling through thin obstacles. */
  private stepBullet(b:Soulbolt,dt:number,hero:Vec2){
    const flight=b.flight,cleave=Boolean(flight?.rules.cleave),beam=Boolean(flight?.rules.beam||cleave);
    const range=cleave?Math.min(68,this.profile.range):this.profile.range;
    if(flight)flight.elapsed+=dt;
    if(!this.steer(b,hero,dt)||(flight?.elapsed??0)>=MAX_PROJECTILE_SECONDS){
      b.active=false;this.emit({type:'expire',bulletId:b.id,reason:'range'});return;
    }
    const start=beam?{x:b.x,y:b.y}:undefined;
    const available=Math.max(0,range-b.travel);
    const returning=flight?.returning;
    let remaining=beam?available:returning?Math.min(this.profile.speed*dt,Math.hypot(hero.x-b.x,hero.y-b.y)):
      Math.min(this.profile.speed*dt,available);
    while(remaining>COMBAT_EPS&&b.active){
      const advance=Math.min(2.5,remaining);
      const x=b.x+b.dx*advance,y=b.y+b.dy*advance;
      remaining-=advance;b.travel+=advance;
      const p={x,y};
      const collision=this.collisionAt(x,y);
      if(collision){
        if(collision==='wall')this.emit({type:'impact',bulletId:b.id,x,y,targetId:null,damage:0});
        this.splitAt(b,b);
        this.burstBolt(b,b);
        if(flight&&!beam&&!returning&&flight.bounces>0){
          const hitX=this.collisionAt(x,b.y),hitY=this.collisionAt(b.x,y);
          if(hitX||!hitY)b.dx=-b.dx;
          if(hitY||!hitX)b.dy=-b.dy;
          flight.bounces--;
          continue;
        }
        if(flight?.rules.return&&!beam&&!returning)this.turnBack(flight);
        else{b.active=false;this.emit({type:'expire',bulletId:b.id,reason:collision});}
        break;
      }
      const prop=this.sceneryHit?.(p,SOULBOLT_STATS.radius,b.damage);
      if(prop){
        if(prop.damage>0)this.hits++;
        this.emit({type:'impact',bulletId:b.id,x,y,targetId:prop.id,damage:prop.damage});
        b.x=x;b.y=y;
        this.splitAt(b,b,prop.id);
        this.burstBolt(b,b);
        b.active=false;
        break;
      }
      const hostileId=this.hostileHit?.(p,SOULBOLT_STATS.radius,b.damage,
        {x:b.dx*this.profile.knockback/SOULBOLT_STATS.knockback,y:b.dy*this.profile.knockback/SOULBOLT_STATS.knockback},b.infusions,flight?.hits);
      if(hostileId){
        b.x=x;b.y=y;
        if(this.strike(b,p,hostileId,b.damage))continue;
        break;
      }
      const victim=this.targets.find(t=>t.alive&&!flight?.hits.has(t.id)&&Math.hypot(x-t.x,y-t.y)<=t.radius+SOULBOLT_STATS.radius);
      if(victim){
        victim.hp=Math.max(0,victim.hp-b.damage);victim.flash=.18;
        b.x=x;b.y=y;
        const continued=this.strike(b,p,victim.id,b.damage);
        const knockX=b.dx*this.profile.knockback,knockY=b.dy*this.profile.knockback;
        // The target slides only where world geometry and other live objects permit.
        const moved=moveCircle(this.world,{x:victim.x,y:victim.y},{x:knockX/dt,y:knockY/dt},dt,victim.radius);
        if(isPositionFree(this.world,moved,victim.radius)){victim.x=moved.x;victim.y=moved.y;}
        if(victim.hp===0){victim.alive=false;victim.respawn=8;this.shattered++;this.emit({type:'break',targetId:victim.id,x:victim.x,y:victim.y,kind:victim.kind});}
        if(continued)continue;
        break;
      }
      b.x=x;b.y=y;
    }
    if(start&&this.beams.length<16)this.beams.push({from:start,to:{x:b.x,y:b.y},life:.13,...(cleave?{cleave:true}:{})});
    if(b.active&&!flight?.returning&&b.travel>=range-COMBAT_EPS){
      if(flight?.rules.return&&!beam)this.turnBack(flight);
      else{b.active=false;this.emit({type:'expire',bulletId:b.id,reason:'range'});}
    }
  }
  update(dt:number,origin:Vec2,aim:Vec2,firing:boolean,damageMultiplier=1):void {
    if(!Number.isFinite(dt)||dt<=0||dt>1/30)throw new RangeError('Combat must be stepped with a bounded fixed tick');
    this.cooldown=Math.max(0,this.cooldown-dt);
    for(const t of this.targets){t.flash=Math.max(0,t.flash-dt);if(!t.alive){t.respawn=Math.max(0,t.respawn-dt);
      if(t.respawn<=COMBAT_EPS&&Math.hypot(t.x-origin.x,t.y-origin.y)>t.radius+22&&isPositionFree(this.world,{x:t.x,y:t.y},t.radius+4)){t.alive=true;t.hp=t.maxHp;}
    }}
    for(let i=this.beams.length-1;i>=0;i--){
      const trace=this.beams[i]!;
      trace.life-=dt;
      if(trace.life<=0)this.beams.splice(i,1);
    }
    const release=this.releaseWindow;
    if(release){
      if(firing)this.charge=Math.min(release.closes+1,this.charge+dt);
      else{
        const released=this.charge;
        this.charge=0;
        if(released+COMBAT_EPS>=release.opens&&released<=release.closes+COMBAT_EPS)this.fire(origin,aim,damageMultiplier*release.multiplier);
      }
    }else if(this.rules?.charge){
      if(firing){
        this.charge=Math.min(CHARGE_FULL,this.charge+dt);
        if(this.charge>=CHARGE_FULL&&this.fire(origin,aim,damageMultiplier*1.85))this.charge=0;
      }else{
        if(this.charge>=CHARGE_MIN)this.fire(origin,aim,damageMultiplier*(1+this.charge));
        this.charge=0;
      }
    }else if(firing)this.fire(origin,aim,damageMultiplier);
    const lastShot=this.nextBulletId-1;
    for(const b of this.bolts)if(b.active&&b.id<=lastShot)this.stepBullet(b,dt,origin);
  }
}
