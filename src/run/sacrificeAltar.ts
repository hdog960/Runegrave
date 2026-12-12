import type { SeededRng } from '../core/rng.js';

const SACRIFICES=[
  {cost:1,silver:8,relic:false,debt:false},
  {cost:2,silver:0,relic:true,debt:true},
  {cost:3,silver:12,relic:false,debt:false}
] as const;
export const SACRIFICE_LIMIT=SACRIFICES.length;
export const OATH_PORTAL_ODDS=4;

type SacrificeQuote=Readonly<{ok:false;reason:string}|{
  ok:true;uses:number;cost:number;silver:number;relic:boolean;debt:boolean;portal:boolean;
}>;

export function quoteSacrifice(uses:number,mortalUnits:number,debt:boolean,portalExists:boolean):SacrificeQuote {
  const offer=SACRIFICES[uses];
  if(!offer)return {ok:false,reason:'THE ALTAR HAS TAKEN ITS FINAL OFFERING'};
  if(debt)return {ok:false,reason:'SETTLE THE OATH IN YOUR NEXT BATTLE FIRST'};
  if(mortalUnits<=offer.cost)return {ok:false,reason:'KEEP AT LEAST HALF A MORTAL HEART'};
  const portal=uses===SACRIFICE_LIMIT-1&&portalExists;
  return {ok:true,uses:uses+1,cost:offer.cost,silver:portal?0:offer.silver,relic:offer.relic,debt:offer.debt,portal};
}

export const hasOathPortal=(rng:SeededRng):boolean=>rng.int(OATH_PORTAL_ODDS)===0;

export function altarCost(uses:number,debt:boolean):string {
  if(debt)return 'OATH DUE IN BATTLE';
  if(uses===0)return '½ HEART · 8 SILVER';
  if(uses===1)return '1 HEART · RELIC';
  return '1½ HEARTS · 1 IN 4 PORTAL';
}

export function altarTerms(uses:number,debt:boolean):string {
  if(debt)return 'PAY THE OUTSTANDING OATH IN COMBAT';
  if(uses===0)return '½ MORTAL HEART · 8 SILVER';
  if(uses===1)return '1 MORTAL HEART · RELIC · ½ HEART DUE IN BATTLE';
  return '1½ MORTAL HEARTS · 1 IN 4 PORTAL CHANCE OR 12 SILVER';
}
