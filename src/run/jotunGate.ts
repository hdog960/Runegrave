import { rngStream } from '../core/rng.js';

export const JOTUN_LEVERS=['chain-foot','chain-shoulder','chain-crown'] as const;
export type JotunLever=typeof JOTUN_LEVERS[number];
export const JOTUN_GATE_REWARD='cairn-counterweight';
export const CAIRN_STATIONS={
  'chain-foot':{label:'FOOT CHAIN',rune:'ᛇ',ink:'#d2bc91',price:0,currency:'silver',limit:1,hint:'PULL WHEN THE MASON’S MARK NAMES IT'},
  'chain-shoulder':{label:'SHOULDER CHAIN',rune:'ᛏ',ink:'#d2bc91',price:0,currency:'silver',limit:1,hint:'PULL WHEN THE MASON’S MARK NAMES IT'},
  'chain-crown':{label:'CROWN CHAIN',rune:'ᚦ',ink:'#d2bc91',price:0,currency:'silver',limit:1,hint:'PULL WHEN THE MASON’S MARK NAMES IT'}
} as const;
export const isJotunLever=(value:unknown):value is JotunLever=>typeof value==='string'&&Object.hasOwn(CAIRN_STATIONS,value);

export function cairnOrder(seed:string):readonly JotunLever[] {
  const first=rngStream(seed,'jotun:gate-order').int(JOTUN_LEVERS.length);
  return [...JOTUN_LEVERS.slice(first),...JOTUN_LEVERS.slice(0,first)];
}
