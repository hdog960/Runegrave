import type { Vec2 } from '../physics/world.js';

export const PROJECTILE_LIMITS={homing:4,pierce:4,bounce:3,return:1,charge:1,split:2,beam:1,multishot:4,orbit:1,cleave:1,burst:2} as const;
export type ProjectileRule=keyof typeof PROJECTILE_LIMITS;
export type ProjectileModifier=Readonly<{kind:ProjectileRule;amount:number}>;
export type ProjectileRules=Readonly<Record<ProjectileRule,number>>;
const EMPTY:ProjectileRules={homing:0,pierce:0,bounce:0,return:0,charge:0,split:0,beam:0,multishot:0,orbit:0,cleave:0,burst:0};
export const isProjectileRule=(value:unknown):value is ProjectileRule=>typeof value==='string'&&Object.hasOwn(PROJECTILE_LIMITS,value);
export const CHARGE_MIN=.34;
export const CHARGE_FULL=.84;
export const RETURN_START=.58;
export const MAX_PROJECTILE_SECONDS=8;

export function compileProjectileRules(modifiers:readonly ProjectileModifier[]):ProjectileRules|undefined {
  if(!modifiers.length)return;
  const rules={...EMPTY};
  for(const {kind,amount} of modifiers)rules[kind]=Math.min(PROJECTILE_LIMITS[kind],rules[kind]+amount);
  // A beam can pierce and split at impact. Travel modifiers apply to its child bolts, if any.
  return Object.freeze(rules);
}

export type ProjectileRuntime={
  rules:ProjectileRules;hits:Set<string>;pierces:number;bounces:number;
  elapsed:number;returning:boolean;split:boolean;burst:boolean;
};
export function startProjectile(rules:ProjectileRules,ignore?:string):ProjectileRuntime {
  return {rules,hits:new Set(ignore?[ignore]:[]),pierces:rules.pierce,bounces:rules.bounce,elapsed:0,returning:false,split:false,burst:false};
}
export function spawnChildRules(rules:ProjectileRules):ProjectileRules{
  return {...rules,return:0,charge:0,split:0,beam:0,multishot:0,orbit:0,cleave:0,burst:0};
}
export function rotateProjectile(vector:Vec2,radians:number):Vec2 {
  const c=Math.cos(radians),s=Math.sin(radians);
  return {x:vector.x*c-vector.y*s,y:vector.x*s+vector.y*c};
}
export function turnTowards(heading:Vec2,target:Vec2,maxTurn:number):Vec2 {
  const difference=Math.atan2(heading.x*target.y-heading.y*target.x,heading.x*target.x+heading.y*target.y);
  return rotateProjectile(heading,Math.max(-maxTurn,Math.min(maxTurn,difference)));
}
