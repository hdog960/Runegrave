import type { CampaignBranch } from '../run/routeGraph.js';
import type { CharacterId } from '../content/characters.js';
import type { ChallengeId } from '../content/challenges.js';
import type { PlayableRealmId } from '../content/realmCatalog.js';
import { CAMPAIGN_FLOORS, campaignEndingFor, type CampaignEndingId } from '../run/campaign.js';
import { EMPTY_CODEX, mergeCodex, type CodexProfile } from '../run/codex.js';
import type { RunSnapshot } from '../run/runSnapshot.js';

export const RUN_SAVE_SCHEMA=2;
const DATABASE='runegrave-progress';
const RUNS='runs';
const PROFILES='profiles';
const PROFILE_KEY='local';

export type SavedRun = Readonly<{schema:number;revision:number;savedAt:number;current:unknown;previous?:unknown}>;
export type PermanentProgress = Readonly<{victories:Readonly<Record<string,string>>;
  codex?:CodexProfile;
  routeVictories?:Readonly<Partial<Record<CampaignBranch,string>>>;
  ashenClears?:Readonly<Partial<Record<CharacterId,string>>>;
  endingVictories?:Readonly<Partial<Record<CampaignEndingId,string>>>;
  victoryCharacters?:Readonly<Record<string,CharacterId>>;
  challengeVictories?:Readonly<Partial<Record<ChallengeId,string>>>;
  realmVictories?:Readonly<Partial<Record<PlayableRealmId,string>>>}>;
export const EMPTY_PROGRESS:PermanentProgress={victories:{}};
export class SaveConflictError extends Error {
  constructor(){super('Another tab updated this run');this.name='SaveConflictError';}
}

export function runSlot(seed:string|undefined,character:CharacterId='wayfarer',challenge?:ChallengeId,realm?:PlayableRealmId):string {
  if(challenge)return `challenge:${challenge}:${character}`;
  const key=seed?`seed:${seed}`:'main';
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
    tx.oncomplete=()=>resolve({run:run.result,progress:profile.result??EMPTY_PROGRESS});
    tx.onabort=()=>reject(tx.error??new Error('Save read was interrupted'));
    tx.onerror=()=>reject(tx.error??new Error('Save read failed'));
  });
}

export function writeRun(db:IDBDatabase,slot:string,expectedRevision:number,snapshot:RunSnapshot,recovered=false):Promise<SavedRun> {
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
      saved={schema:RUN_SAVE_SCHEMA,revision:expectedRevision+1,savedAt,current:snapshot,previous:recovered?old?.previous:old?.current};
      runs.put(saved,slot);
      const {realm,challenge,boss,attempt,branch}=snapshot;
      const completed=snapshot.outcome==='complete'&&!!boss;
      const enteredHel=!realm&&!challenge&&!branch&&snapshot.floorNumber===CAMPAIGN_FLOORS&&(snapshot.generation??1)>=3;
      const existing=profiles.get(PROFILE_KEY);
      existing.onsuccess=()=>{
        const previous:PermanentProgress=existing.result??EMPTY_PROGRESS;
        const codex=mergeCodex(previous.codex,snapshot,savedAt);
        const profile=codex===(previous.codex??EMPTY_CODEX)?previous:{...previous,codex};
        if(realm){
          if(completed&&!profile.realmVictories?.[realm])profiles.put({...profile,
            realmVictories:{...profile.realmVictories,[realm]:attempt}},PROFILE_KEY);
          else if(profile!==previous)profiles.put(profile,PROFILE_KEY);
          return;
        }
        if(challenge){
          if(completed&&!profile.challengeVictories?.[challenge])profiles.put({...profile,
            challengeVictories:{...profile.challengeVictories,[challenge]:attempt}},PROFILE_KEY);
          else if(profile!==previous)profiles.put(profile,PROFILE_KEY);
          return;
        }
        const character=snapshot.character??'wayfarer';
        const victories=profile.victories&&typeof profile.victories==='object'?profile.victories:{};
        const newVictory=completed&&!Object.hasOwn(victories,attempt);
        const newAshen=enteredHel&&!profile.ashenClears?.[character];
        const ending=campaignEndingFor(snapshot);
        const newEnding=ending&&!profile.endingVictories?.[ending]?ending:undefined;
        const newRoute=branch&&completed&&!profile.routeVictories?.[branch];
        if(newVictory||newAshen||newEnding||newRoute)profiles.put({...profile,
          routeVictories:newRoute?{...profile.routeVictories,[branch]:attempt}:profile.routeVictories,
          ashenClears:newAshen?{...profile.ashenClears,[character]:attempt}:profile.ashenClears,
          endingVictories:newEnding?{...profile.endingVictories,[newEnding]:attempt}:profile.endingVictories,
          victories:newVictory?{...victories,[attempt]:boss!}:victories,
          victoryCharacters:newVictory?{...profile.victoryCharacters,[attempt]:character}:profile.victoryCharacters},PROFILE_KEY);
        else if(profile!==previous)profiles.put(profile,PROFILE_KEY);
      };
    };
  });
}
