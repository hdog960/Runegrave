import type { CampaignDifficulty } from './fatebound.js';
import type { CampaignBranch } from './routeGraph.js';
import { BOSS_CATALOG } from '../content/bossCatalog.js';
import type { CharacterId } from '../content/characters.js';
import type { ChallengeId } from '../content/challenges.js';
import { DEPTH_ENEMIES } from '../content/deepEnemies.js';
import type { PlayableRealmId } from '../content/realmCatalog.js';
import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import type { Enemy } from '../enemies/encounters.js';
import { campaignEndingFor, type CampaignEndingId } from './campaign.js';
import { CONSUMABLES } from './consumables.js';
import { TALISMANS } from './loadout.js';
import type { RunSnapshot } from './runSnapshot.js';
import { EINHERJAR_TICKS_PER_SECOND } from './einherjar.js';

export const ORIGINAL_FOES={
  draugr:{name:'Draugr',description:'Closes the distance to strike with its claws.'},
  wisp:{name:'Wisp',description:'Circles the hero and fires pale spirit bolts.'},
  archer:{name:'Archer',description:'Lines up an aimed shot from a distance.'},
  charger:{name:'Charger',description:'Warns along the lane before rushing to the end of it.'},
  sentinel:{name:'Root Sentinel',description:'Casts a fan of runes from a fixed position.'},
  shade:{name:'Shade',description:'Vanishes and reappears with a visible outline.'}
} as const;

const itemIds=new Set([...RELIC_REGISTRY.items.map(item=>item.id),...RELIC_REGISTRY.activeItems.map(item=>item.id),
  ...Object.keys(CONSUMABLES),...Object.keys(TALISMANS)]);
const foeIds=new Set([...Object.keys(ORIGINAL_FOES),...Object.keys(DEPTH_ENEMIES),...Object.keys(BOSS_CATALOG)]);

export type DiscoverySave=Readonly<{items:string[];seen:string[];defeated:string[];rooms:number;seconds:number}>;
export type CompletionMark=`guardian:${string}`|`challenge:${ChallengeId}`|`realm:${PlayableRealmId}`|`route:${CampaignBranch}`|`ending:${CampaignEndingId}`|`fatebound:${CampaignEndingId}`;
export type CodexRun=Readonly<{
  attempt:string;date:number;character:CharacterId;outcome:'dead'|'complete';floor:number;rooms:number;seconds:number;wounds:number;
  realm?:PlayableRealmId;challenge?:ChallengeId;branch?:CampaignBranch;ending?:CampaignEndingId;difficulty?:CampaignDifficulty;
}>;
export type CodexProfile=Readonly<{
  items:readonly string[];seen:readonly string[];defeated:readonly string[];
  marks:Readonly<Partial<Record<CharacterId,readonly CompletionMark[]>>>;
  history:readonly CodexRun[];
}>;
export const EMPTY_CODEX:CodexProfile={items:[],seen:[],defeated:[],marks:{},history:[]};
export const CODEX_HISTORY_LIMIT=40;

function readableEntries<T>(value:unknown,isEntry:(entry:unknown)=>entry is T):readonly T[] {
  if(!Array.isArray(value))return [];
  return value.every(isEntry)?value:value.filter(isEntry);
}

function isStoredCodexRun(value:unknown):value is CodexRun {
  if(!value||typeof value!=='object')return false;
  const {attempt,date,character,outcome,floor,rooms,seconds,wounds}=value as Partial<CodexRun>;
  return typeof attempt==='string'&&attempt.length>0&&typeof character==='string'&&character.length>0&&
    (outcome==='dead'||outcome==='complete')&&typeof date==='number'&&Number.isFinite(new Date(date).valueOf())&&
    [floor,rooms,seconds,wounds].every(number=>typeof number==='number'&&Number.isSafeInteger(number)&&number>=0);
}

export function readableCodex(value:CodexProfile|undefined):CodexProfile|undefined {
  if(value===undefined)return;
  if(!value||typeof value!=='object'||Array.isArray(value))return EMPTY_CODEX;
  const isId=(entry:unknown):entry is string=>typeof entry==='string'&&entry.length>0;
  const isMark=(entry:unknown):entry is CompletionMark=>
    typeof entry==='string'&&/^[^:]+:[^:]+$/.test(entry);
  const items=readableEntries(value.items,isId);
  const seen=readableEntries(value.seen,isId);
  const defeated=readableEntries(value.defeated,isId);
  const history=readableEntries(value.history,isStoredCodexRun);
  const marks=value.marks&&typeof value.marks==='object'&&!Array.isArray(value.marks)?value.marks:EMPTY_CODEX.marks;
  const entries=Object.entries(marks);
  const lists=entries.map(([character,list])=>[character,readableEntries(list,isMark)] as const);
  const readableMarks=lists.every(([,list],index)=>list===entries[index]?.[1])?marks:Object.fromEntries(lists);
  if(items===value.items&&seen===value.seen&&defeated===value.defeated&&readableMarks===value.marks&&history===value.history){
    return value;
  }
  return {...value,items,seen,defeated,marks:readableMarks,history};
}

export function parseDiscoveries(value:unknown):DiscoverySave|undefined {
  if(!value||typeof value!=='object')return;
  const {items,seen,defeated,rooms,seconds}=value as Partial<DiscoverySave>;
  const list=(input:unknown,known:Set<string>):input is string[]=>Array.isArray(input)&&input.length<=known.size&&
    new Set(input).size===input.length&&input.every(id=>known.has(id));
  if(!list(items,itemIds)||!list(seen,foeIds)||!list(defeated,foeIds)||defeated.some(id=>!seen.includes(id))||
    typeof rooms!=='number'||!Number.isSafeInteger(rooms)||rooms<0||rooms>10_000||
    typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<0||seconds>1_000_000)return;
  return {items,seen,defeated,rooms,seconds};
}

export class RunDiscoveries {
  private readonly items=new Set<string>();
  private readonly seen=new Set<string>();
  private readonly defeated=new Set<string>();
  rooms=0;
  seconds=0;

  collect(id:string):void {this.items.add(id);}
  observe(enemies:readonly Enemy[]):void {
    for(const enemy of enemies){
      const id=enemy.bossId??enemy.variant??enemy.kind;
      if(!foeIds.has(id))continue;
      this.seen.add(id);
      if(!enemy.alive)this.defeated.add(id);
    }
  }
  state():DiscoverySave {
    return {items:[...this.items],seen:[...this.seen],defeated:[...this.defeated],rooms:this.rooms,seconds:this.seconds};
  }
  restore(value?:DiscoverySave):void {
    this.items.clear();this.seen.clear();this.defeated.clear();
    value?.items.forEach(id=>this.items.add(id));
    value?.seen.forEach(id=>this.seen.add(id));
    value?.defeated.forEach(id=>this.defeated.add(id));
    this.rooms=value?.rooms??0;
    this.seconds=value?.seconds??0;
  }
}

function union<T>(before:readonly T[],addition:Iterable<T>):readonly T[] {
  const combined=new Set(before);
  for(const item of addition)combined.add(item);
  return combined.size===before.length?before:[...combined];
}

export function mergeCodex(previous:CodexProfile|undefined,run:RunSnapshot,date:number):CodexProfile {
  const codex=previous??EMPTY_CODEX;
  const discoveries=run.discoveries;
  const items=union(codex.items,[...run.inventory.relics,...(discoveries?.items??[]),
    ...[run.loadout.active?.id,run.loadout.talisman?.id,run.loadout.consumable?.id].filter((id):id is string=>!!id)]);
  const seen=union(codex.seen,discoveries?.seen??[]);
  const defeated=union(codex.defeated,discoveries?.defeated??[]);
  const character=run.character??'wayfarer';
  const complete=run.outcome==='complete';
  const ending=campaignEndingFor(run);
  const newMarks:CompletionMark[]=(discoveries?.defeated??[])
    .filter(id=>Object.hasOwn(BOSS_CATALOG,id)).map<CompletionMark>(id=>`guardian:${id}`);
  if(complete&&run.boss)newMarks.push(`guardian:${run.boss}`);
  if(complete&&run.challenge)newMarks.push(`challenge:${run.challenge}`);
  if(complete&&run.realm)newMarks.push(`realm:${run.realm}`);
  if(complete&&run.branch)newMarks.push(`route:${run.branch}`);
  if(ending){
    newMarks.push(`ending:${ending}`);
    if(run.difficulty)newMarks.push(`fatebound:${ending}`);
  }
  const earlierMarks=codex.marks[character]??[];
  const earned=union(earlierMarks,newMarks);
  const marks=earned===earlierMarks?codex.marks:{...codex.marks,[character]:earned};

  let history=codex.history;
  if(run.outcome!=='running'&&!history.some(row=>row.attempt===run.attempt)){
    const seconds=run.einherjarTicks===undefined?discoveries?.seconds??0:run.einherjarTicks/EINHERJAR_TICKS_PER_SECOND;
    const entry:CodexRun={attempt:run.attempt,date,character,outcome:run.outcome,floor:run.floorNumber??1,
      rooms:discoveries?.rooms??0,seconds:Math.floor(seconds),wounds:run.health.mortal.hits,
      realm:run.realm,challenge:run.challenge,branch:run.branch,ending,difficulty:run.difficulty};
    history=[entry,...history].slice(0,CODEX_HISTORY_LIMIT);
  }
  return items===codex.items&&seen===codex.seen&&defeated===codex.defeated&&marks===codex.marks&&history===codex.history?
    codex:{items,seen,defeated,marks,history};
}
