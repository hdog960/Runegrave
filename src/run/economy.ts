import type { RelicSource } from '../content/relicRegistry.js';
import type { SeededRng } from '../core/rng.js';
import { SUPPLY_CAPACITY } from './supplies.js';
import type { ProtectionKind } from '../health/protection.js';
import { DIVINE_PRICE, isPatronAction, PATRON_ACTIONS } from './patrons.js';
import { SACRIFICE_LIMIT } from './sacrificeAltar.js';
import { ARTIFACT_STATIONS, isArtifactStep } from './artifactQuest.js';
import { isReversalPlate, REVERSAL_PLATES } from './rareRooms.js';
import { isRealityAction, REALITY_STATIONS } from './realityLoom.js';
import { CELESTIAL_STATIONS, isCelestialOffering } from './celestialSanctuary.js';
import { HEL_SURETY_STATIONS, isHelSurety } from './helSurety.js';
import { CAIRN_STATIONS, isJotunLever, JOTUN_LEVERS } from './jotunGate.js';
import type { FloorRoom } from './floorGraph.js';
import type { CharacterId } from '../content/characters.js';

type Resource='silver'|'key'|'bomb';
type EconomyWallet=Readonly<Record<Resource,number>&{donated:number}>;
type Terms=Readonly<{
  label:string;rune:string;ink:string;price:number;currency:Resource;limit:number;hint:string;
  silver?:number;key?:number;odds?:number;donation?:number;healing?:number;
  gift?:Readonly<{kind:ProtectionKind;units:number}>;
}>;
import { WYRD_OFFERING } from './wyrdWell.js';

export const DONATION_LIMIT=15;
export const DONATION_DISCOUNT_THRESHOLD=10;
export const STATION_TERMS = {
  ...ARTIFACT_STATIONS,
  ...HEL_SURETY_STATIONS,
  ...CELESTIAL_STATIONS,
  ...REALITY_STATIONS,
  ...CAIRN_STATIONS,
  'wyrd-reroll':{label:'TWIST STRAND',rune:'ᛈ',ink:'#c9b2e1',price:6,currency:'silver',limit:1,hint:'6 SILVER · REPLACE THE UNCLAIMED RELIC'},
  'sun-plate':{label:'SUN PLATE',rune:'ᛊ',ink:'#eac381',price:0,currency:'silver',limit:1,hint:'STEP ON THE FLOOR RUNE'},
  'moon-plate':{label:'MOON PLATE',rune:'ᛇ',ink:'#bdc8ed',price:0,currency:'silver',limit:1,hint:'STEP ON THE FLOOR RUNE'},
  temper:{label:'TEMPER SOULBOLTS',rune:'ᚲ',ink:'#eac181',price:6,currency:'silver',limit:1,hint:'6 SILVER · TWO EXTRA BOLT DAMAGE'},
  restock:{label:'RESTOCK',rune:'ᚱ',ink:'#e6be91',price:5,currency:'silver',limit:1,hint:'5 SILVER · DRAW NEW STOCK'},
  exchange:{label:'EXCHANGE',rune:'ᛃ',ink:'#d0b996',price:1,currency:'bomb',limit:1,key:1,hint:'1 BOMB FOR 1 KEY'},
  donation:{label:'DONATE',rune:'ᛟ',ink:'#c7dda7',price:5,currency:'silver',limit:3,donation:5,hint:'5 SILVER EACH · DISCOUNT AT 10'},
  beggar:{label:'KEY BEGGAR',rune:'ᛒ',ink:'#c0cbb0',price:1,currency:'key',limit:1,silver:7,healing:2,hint:'1 KEY FOR 7 SILVER AND HEALING'},
  bronze:{label:'BRONZE DRAW',rune:'ᚠ',ink:'#dcab7f',price:6,currency:'silver',limit:2,odds:2,silver:12,hint:'6 SILVER · 1 IN 2 TO WIN 12'},
  iron:{label:'IRON DRAW',rune:'ᛇ',ink:'#a9cedc',price:9,currency:'silver',limit:2,odds:3,silver:27,hint:'9 SILVER · 1 IN 3 TO WIN 27'},
  lightwell:{label:'LIGHTWELL',rune:'ᛋ',ink:'#eddba1',price:0,currency:'silver',limit:1,
    gift:{kind:'spirit',units:2},hint:'FREE · ONE SPIRIT HEART'},
  'cistern-drink':{label:'CISTERN DRINK',rune:'ᛚ',ink:'#bdd8d4',price:5,currency:'silver',limit:1,
    healing:1,gift:{kind:'spirit',units:2},hint:'5 SILVER · SPIRIT HEART AND HALF A HEART OF HEALING'},
  'cache-toll':{label:'CACHE TOLL',rune:'ᚦ',ink:'#e4bc9b',price:1,currency:'key',limit:1,
    silver:8,gift:{kind:'cursed',units:1},hint:'1 KEY · 8 SILVER AND HALF A CURSED HEART'},
  'root-bargain':{label:'ROOT BARGAIN',rune:'ᛒ',ink:'#b7cf9d',price:1,currency:'bomb',limit:1,
    gift:{kind:'bone',units:2},hint:'1 BOMB FOR 1 FILLED BONE HEART'},
  'divine-vow':{label:'DIVINE VOW',rune:'ᛋ',ink:'#f3dca7',price:DIVINE_PRICE,currency:'silver',limit:1,hint:'OFFER SILVER TO THE GODS'},
  'jotunn-pledge':{label:'JÖTUNN COVENANT',rune:'ᚦ',ink:'#c2addc',price:0,currency:'silver',limit:1,hint:'TRADE A MORTAL CONTAINER'},
  'wyrd-well':{label:'WYRD WELL',rune:'ᛟ',ink:'#debba9',price:WYRD_OFFERING,currency:'silver',limit:1,
    hint:'5 SILVER · PERMANENT WYRD OFFERING'},
  'oath-heart':{label:'BLOOD OATH',rune:'ᚺ',ink:'#f0b5a8',price:0,currency:'silver',limit:2,hint:'TRADE ONE MORTAL HEART FOR ONE OATH HEART'},
  sacrifice:{label:'SACRIFICE ALTAR',rune:'ᚺ',ink:'#f0a995',price:0,currency:'silver',limit:SACRIFICE_LIMIT,hint:'OFFER MORTAL HEALTH'}
} as const satisfies Record<string,Terms>;
export type EconomyAction=keyof typeof STATION_TERMS;
export type EconomyStation=Readonly<{action:EconomyAction;uses:number}>;
export const isEconomyAction=(action:unknown):action is EconomyAction=>typeof action==='string'&&Object.hasOwn(STATION_TERMS,action);
const STATIONS_BY_SOURCE:Readonly<Partial<Record<RelicSource,readonly EconomyAction[]>>>={
  shop:['restock','exchange'],divine:['donation'],secret:['beggar'],covenant:['bronze','iron'],
  light:['lightwell'],growth:['root-bargain']
};
export function stationsFor(source?:RelicSource,patrons=false):readonly EconomyAction[] {
  const ordinary=source?STATIONS_BY_SOURCE[source]??[]:[];
  return patrons?[...ordinary,...PATRON_ACTIONS]:ordinary;
}

export function roomStations(room:Pick<FloorRoom,'kind'|'relicSource'|'patrons'|'artifact'|'rare'|'celestial'|'deeperOath'|'wyrdWell'>,hero?:CharacterId):readonly EconomyAction[] {
  if(room.kind==='reality-loom')return ['recast-relic','reflect-relic','rewrite-chamber'];
  if(room.kind==='celestial-sanctuary'&&room.celestial)return [room.celestial];
  if(room.kind==='surety-crypt')return ['silver-surety','mortal-surety'];
  if(room.kind==='cairn-gate')return JOTUN_LEVERS;
  if(room.kind==='altar')return room.deeperOath?['sacrifice','oath-heart']:['sacrifice'];
  if(room.rare==='wyrd')return ['wyrd-reroll'];
  if(room.rare==='reversal')return REVERSAL_PLATES;
  if(room.rare==='cistern')return ['cistern-drink'];
  if(room.rare==='taxed-cache')return ['cache-toll'];
  const standard=stationsFor(room.relicSource,room.patrons);
  const regular:readonly EconomyAction[]=room.wyrdWell?[...standard,'wyrd-well']:standard;
  if(hero==='brokkr'&&room.relicSource==='shop')return [...regular,'temper'];
  return room.artifact?[...regular,room.artifact]:regular;
}

export function shopPrice(base:number,adjustment:number,donated:number):number {
  return Math.max(1,base+adjustment-(donated>=DONATION_DISCOUNT_THRESHOLD?3:0));
}

export type EconomyTransaction=Readonly<{ok:false;message:string}|{
  ok:true;action:EconomyAction;uses:number;currency:Resource;price:number;silver:number;keys:number;
  donated:number;healing:number;gift?:Terms['gift'];message:string;
}>;

/** Quote the complete exchange before applying any of its costs or rewards. */
export function quoteStation(station:EconomyStation,wallet:EconomyWallet,rng:SeededRng,freeRestock=false):EconomyTransaction {
  const {action,uses}=station;
  if(isReversalPlate(action))return {ok:false,message:'STEP ON THE FLOOR RUNE'};
  if(isPatronAction(action)||isArtifactStep(action)||isJotunLever(action)||isHelSurety(action)||isCelestialOffering(action)||isRealityAction(action)||action==='sacrifice'||action==='oath-heart')return {ok:false,message:'READ THE OFFER AT THE STATION'};
  const terms:Terms=STATION_TERMS[action];
  const price=action==='restock'&&freeRestock?0:terms.price;
  if(uses>=terms.limit)return {ok:false,message:'THIS OFFER HAS BEEN USED'};
  if(wallet[terms.currency]<price)return {ok:false,message:`REQUIRES ${price} ${terms.currency.toUpperCase()}`};
  if(terms.key&&wallet.key+terms.key>SUPPLY_CAPACITY)return {ok:false,message:'KEY POUCH IS FULL'};
  if(terms.donation&&wallet.donated+terms.donation>DONATION_LIMIT)return {ok:false,message:'OFFERING BOWL IS FULL'};
  const won=terms.odds===undefined||rng.int(terms.odds)===0;
  const silver=won?terms.silver??0:0;
  const donated=terms.donation??0,keys=terms.key??0,healing=terms.healing??0;
  const message=action==='cistern-drink'?'CISTERN DRINK · SPIRIT AND HEALING':
    action==='cache-toll'?'CACHE OPEN · 8 SILVER AND CURSED PROTECTION':terms.gift?`GRANTED · ${terms.gift.kind.toUpperCase()} HEART`:terms.odds?(won?`WON ${silver} SILVER`:'THE RUNE DRAW LOST'):
    donated?`DONATED ${wallet.donated+donated} SILVER TOTAL`:
      action==='exchange'?'EXCHANGED A BOMB FOR A KEY':action==='beggar'?'GAVE A KEY · 7 SILVER AND HEALING':'NEW STOCK ARRIVED';
  return {ok:true,action,uses:uses+1,currency:terms.currency,price,silver,keys,donated,healing,gift:terms.gift,message};
}
