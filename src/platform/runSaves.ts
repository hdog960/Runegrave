import { campaignChapter, type RouteProgress } from '../run/routeGraph.js';
import type { CharacterId } from '../content/characters.js';
import { isHoardTrial, type ChallengeId } from '../content/challenges.js';
import { addWyrdOffering, readableWyrdProgress, type WyrdProgress } from '../run/wyrdWell.js';
import type { PlayableRealmId } from '../content/realmCatalog.js';
import { betterFateboundRecord, type CampaignDifficulty, type FateboundHeroRecords } from '../run/fatebound.js';
import { FIRST_THREAD_GENERATION, threadObjectIn } from '../run/firstThread.js';
import { campaignEndingFor, clearedAshenVault } from '../run/campaign.js';
import { EMPTY_CODEX, mergeCodex, readableCodex, type CodexProfile } from '../run/codex.js';
import type { RunSnapshot } from '../run/runSnapshot.js';
import { EINHERJAR_CHALLENGE, validEinherjarTicks } from '../run/einherjar.js';

export const RUN_SAVE_SCHEMA=2;
const DATABASE='runegrave-progress';
const RUNS='runs';
const PROFILES='profiles';
const PROFILE_KEY='local';

export type SavedRun = Readonly<{schema:number;revision:number;savedAt:number;current:unknown;previous?:unknown}>;
export type PermanentProgress = Readonly<{victories:Readonly<Record<string,string>>;
  codex?:CodexProfile;
  wyrdWell?:WyrdProgress;
  fateboundRecords?:Readonly<Partial<Record<CharacterId,FateboundHeroRecords>>>;
  einherjarBest?:Readonly<Partial<Record<CharacterId,number>>>;
  ashenClears?:Readonly<Partial<Record<CharacterId,string>>>;
  victoryCharacters?:Readonly<Record<string,CharacterId>>}> & RouteProgress;
export const EMPTY_PROGRESS:PermanentProgress={victories:{}};
function withReadableCodex(profile:PermanentProgress):PermanentProgress {
  const codex=readableCodex(profile.codex);
  const wyrdWell=readableWyrdProgress(profile.wyrdWell);
  return codex===profile.codex&&wyrdWell===profile.wyrdWell?profile:{...profile,codex,wyrdWell};
}

export class SaveConflictError extends Error {
  constructor(){super('Another tab updated this run');this.name='SaveConflictError';}
}

export function runSlot(seed:string|undefined,character:CharacterId='wayfarer',challenge?:ChallengeId,realm?:PlayableRealmId,difficulty?:CampaignDifficulty):string {
  if(challenge)return `challenge:${challenge}:${character}`;
  const key=seed?`seed:${seed}`:'main';
  if(difficulty)return `fatebound:${character}:${key}`;
  if(realm)return `realm:${realm}:${character}:${key}`;
  return character==='wayfarer'?key:`hero:${character}:${key}`;
}
export function openRunDatabase():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DATABASE,1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains(RUNS))db.createObjectStore(RUNS);
      if(!db.objectStoreNames.contains(PROFILES))db.createObjectStore(PROFILES);
    };
    request.onerror=()=>reject(request.error??new Error('Storage unavailable'));
    let blocked=false;
    request.onblocked=()=>{blocked=true;reject(new Error('Another tab has the save database open'));};
    request.onsuccess=()=>{
      const db=request.result;
      if(blocked){db.close();return;}
      db.onversionchange=()=>db.close();
      resolve(db);
    };
  });
}

export function readRun(db:IDBDatabase,slot:string):Promise<{run:SavedRun|undefined;progress:PermanentProgress}> {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction([RUNS,PROFILES]);
    const run=tx.objectStore(RUNS).get(slot);
    const profile=tx.objectStore(PROFILES).get(PROFILE_KEY);
    tx.oncomplete=()=>resolve({run:run.result,progress:withReadableCodex(profile.result??EMPTY_PROGRESS)});
    tx.onabort=()=>reject(tx.error??new Error('Save read was interrupted'));
    tx.onerror=()=>reject(tx.error??new Error('Save read failed'));
  });
}

function recordProgress(previous:PermanentProgress,snapshot:RunSnapshot,savedAt:number):PermanentProgress {
  const {realm,challenge,boss,attempt,branch}=snapshot;
  const completed=snapshot.outcome==='complete'&&!!boss;
  const codex=mergeCodex(previous.codex,snapshot,savedAt);
  let profile=codex===(previous.codex??EMPTY_CODEX)?previous:{...previous,codex};
  if(snapshot.wyrdWellPaid&&isHoardTrial(challenge)){
    const well=addWyrdOffering(profile.wyrdWell,attempt);
    if(well!==profile.wyrdWell)profile={...profile,wyrdWell:well};
  }
  const generation=snapshot.generation??1;
  if(generation>=FIRST_THREAD_GENERATION&&!realm&&!challenge){
    const object=threadObjectIn(campaignChapter(snapshot.floorNumber??1,generation,branch));
    if(object&&!profile.threadObjects?.[object]&&snapshot.inventory.relics.includes(object)&&
      snapshot.cleared.some(([,drops])=>drops.some(drop=>drop.collected&&drop.relic?.id===object))){
      profile={...profile,threadObjects:{...profile.threadObjects,[object]:attempt}};
    }
  }
  const character=snapshot.character??'wayfarer';
  if(realm){
    return completed&&!profile.realmVictories?.[realm]?{...profile,
      realmVictories:{...profile.realmVictories,[realm]:attempt}}:profile;
  }
  const ending=campaignEndingFor(snapshot);
  if(ending&&snapshot.difficulty){
    const seconds=Math.floor(snapshot.discoveries?.seconds??0);
    const record={attempt,seconds,wounds:snapshot.health.mortal.hits};
    const earlier=profile.fateboundRecords?.[character];
    if(seconds>0&&betterFateboundRecord(record,earlier?.[ending])){
      profile={...profile,fateboundRecords:{...profile.fateboundRecords,[character]:{...earlier,[ending]:record}}};
    }
  }
  const newEnding=ending&&!profile.endingVictories?.[ending]?ending:undefined;
  if(challenge){
    if(!completed)return profile;
    if(newEnding)profile={...profile,endingVictories:{...profile.endingVictories,[newEnding]:attempt}};
    const challengeVictories=profile.challengeVictories?.[challenge]?profile.challengeVictories:
      {...profile.challengeVictories,[challenge]:attempt};
    const best=profile.einherjarBest?.[character];
    const ticks=snapshot.einherjarTicks;
    if(challenge===EINHERJAR_CHALLENGE&&validEinherjarTicks(ticks)&&ticks>0&&(!validEinherjarTicks(best)||!best||ticks<best)){
      return {...profile,challengeVictories,einherjarBest:{...profile.einherjarBest,[character]:ticks}};
    }
    return challengeVictories===profile.challengeVictories?profile:{...profile,challengeVictories};
  }
  const victories=profile.victories&&typeof profile.victories==='object'?profile.victories:{};
  const newVictory=completed&&!Object.hasOwn(victories,attempt);
  const newAshen=!profile.ashenClears?.[character]&&clearedAshenVault(snapshot);
  const newRoute=branch&&completed&&!profile.routeVictories?.[branch];
  if(newVictory||newAshen||newEnding||newRoute)return {...profile,
    routeVictories:newRoute?{...profile.routeVictories,[branch]:attempt}:profile.routeVictories,
    ashenClears:newAshen?{...profile.ashenClears,[character]:attempt}:profile.ashenClears,
    endingVictories:newEnding?{...profile.endingVictories,[newEnding]:attempt}:profile.endingVictories,
    victories:newVictory?{...victories,[attempt]:boss!}:victories,
    victoryCharacters:newVictory?{...profile.victoryCharacters,[attempt]:character}:profile.victoryCharacters};
  return profile;
}

export function writeRun(db:IDBDatabase,slot:string,expectedRevision:number,snapshot:RunSnapshot,recovered=false,
  priorResults:readonly RunSnapshot[]=[],previousCheckpoint?:RunSnapshot):Promise<SavedRun> {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction([RUNS,PROFILES],'readwrite');
    const runs=tx.objectStore(RUNS);
    const profiles=tx.objectStore(PROFILES);
    const read=runs.get(slot);
    let saved:SavedRun|undefined;
    let conflict=false;
    tx.oncomplete=()=>saved?resolve(saved):reject(new Error('The run write did not commit'));
    tx.onabort=()=>reject(conflict?new SaveConflictError():tx.error??new Error('Save write was interrupted'));
    tx.onerror=()=>reject(tx.error??new Error('Save write failed'));
    read.onsuccess=()=>{
      const old=read.result as SavedRun|undefined;
      if((old?.revision??0)!==expectedRevision){conflict=true;tx.abort();return;}
      const savedAt=Date.now();
      const previous=previousCheckpoint??priorResults.at(-1)??(recovered?old?.previous:old?.current);
      saved={schema:RUN_SAVE_SCHEMA,revision:expectedRevision+1,savedAt,current:snapshot,previous};
      runs.put(saved,slot);
      const existing=profiles.get(PROFILE_KEY);
      existing.onsuccess=()=>{
        const stored:PermanentProgress=existing.result??EMPTY_PROGRESS;
        const previous=withReadableCodex(stored);
        const withResults=priorResults.reduce((profile,result)=>recordProgress(profile,result,savedAt),previous);
        const profile=recordProgress(withResults,snapshot,savedAt);
        if(profile!==stored)profiles.put(profile,PROFILE_KEY);
      };
    };
  });
}
