import type { BossId } from '../content/bossCatalog.js';
import { FIXED_DT } from '../physics/fixedStep.js';
import type { RoomGeometryId } from './roomGeometry.js';

export const EINHERJAR_CHALLENGE='einherjar-gauntlet';
export const EINHERJAR_PREREQUISITE='ember-watch';
export const EINHERJAR_TICKS_PER_SECOND=1/FIXED_DT;
export const EINHERJAR_PAR=45*EINHERJAR_TICKS_PER_SECOND;
export const EINHERJAR_ARENAS=[
  {boss:'tithe-keeper',geometry:'ring-of-witnesses',relic:'trial-brace'},
  {boss:'rime-thegn',geometry:'waystone-crossing',relic:'hel-glass'},
  {boss:'runebound-jarless',geometry:'chain-crossing'}
] as const satisfies readonly {boss:BossId;geometry:RoomGeometryId;relic?:string}[];

export const validEinherjarTicks=(value:unknown):value is number=>typeof value==='number'&&
  Number.isSafeInteger(value)&&value>=0;

export function einherjarTime(ticks:number):string {
  const seconds=Math.floor(ticks/EINHERJAR_TICKS_PER_SECOND);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
}
