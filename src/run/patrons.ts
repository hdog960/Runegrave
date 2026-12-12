import type { RelicPool } from '../content/relicRegistry.js';
import type { SeededRng } from '../core/rng.js';

export type PatronAction = 'divine-vow'|'jotunn-pledge';
type Patron = 'divine'|'jotunn';
export type PatronOath = Readonly<{patron:Patron;progress:number;entryHits:number}>;
type PatronWallet = Readonly<{silver:number;donated:number;mortalContainers:number}>;

export const PATRON_ACTIONS: readonly PatronAction[] = ['divine-vow','jotunn-pledge'];
export const PATRON_GOAL = 2;
export const DIVINE_PRICE = 8;
export const DIVINE_FAVOR_THRESHOLD = 5;

export const isPatronAction = (action: string): action is PatronAction => action==='divine-vow'||action==='jotunn-pledge';

export function isPatronOath(value: unknown): value is PatronOath {
  if(!value||typeof value!=='object')return false;
  const oath=value as Partial<PatronOath>;
  return (oath.patron==='divine'||oath.patron==='jotunn')&&typeof oath.progress==='number'&&
    Number.isInteger(oath.progress)&&oath.progress>=0&&oath.progress<=PATRON_GOAL&&typeof oath.entryHits==='number'&&
    Number.isSafeInteger(oath.entryHits)&&oath.entryHits>=0;
}

export function patronCost(action: PatronAction, donated: number, oath?: PatronOath): string {
  if(oath)return oath.patron==='divine'?'DIVINE VOW ALREADY SWORN':'JÖTUNN COVENANT ALREADY SWORN';
  if(action==='divine-vow'){
    const chance=donated>=DIVINE_FAVOR_THRESHOLD?'RELIC GUARANTEED':'2 IN 3 RELIC CHANCE';
    return `${DIVINE_PRICE} SILVER · ${chance}`;
  }
  return '1 MORTAL CONTAINER · RELIC GUARANTEED';
}

export function patronTerms(action: PatronAction, donated: number): string {
  const promise=action==='divine-vow'?'CLEAR 2 BATTLES WITHOUT A WOUND FOR SPIRIT PROTECTION':
    'BREAK 2 PROPS TO EARN THE CONTAINER BACK';
  return `${patronCost(action,donated)} · ${promise}`;
}

export function patronProgress(oath: PatronOath): string {
  const goal=oath.patron==='divine'?'DIVINE VOW · UNWOUNDED BATTLES':'JÖTUNN COVENANT · PROPS BROKEN';
  return `${goal} ${oath.progress}/${PATRON_GOAL}`;
}

type PatronQuote = Readonly<{ok:false;reason:string}|{
  ok:true;patron:Patron;pool:RelicPool;silver:number;container:boolean;win:boolean;
}>;

export function quotePatron(action: PatronAction, wallet: PatronWallet, rng: SeededRng, oath?: PatronOath): PatronQuote {
  if(oath)return {ok:false,reason:patronCost(action,wallet.donated,oath)};
  if(action==='divine-vow'){
    if(wallet.silver<DIVINE_PRICE)return {ok:false,reason:'THE DIVINE VOW REQUIRES 8 SILVER'};
    return {ok:true,patron:'divine',pool:'divine-favor',silver:DIVINE_PRICE,container:false,
      win:wallet.donated>=DIVINE_FAVOR_THRESHOLD||rng.int(3)<2};
  }
  if(wallet.mortalContainers<2)return {ok:false,reason:'THE JÖTUNN REQUIRE A SPARE MORTAL CONTAINER'};
  return {ok:true,patron:'jotunn',pool:'jotunn-covenant',silver:0,container:true,win:true};
}
