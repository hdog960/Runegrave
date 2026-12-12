export const ARTIFACT_STATIONS={
  'root-imprint':{label:'ROOT IMPRINT',rune:'ᚱ',ink:'#b6d2ad',price:0,currency:'silver',limit:1,hint:'LIFT THE CARVED FRAGMENT'},
  'etched-spindle':{label:'ETCHED SPINDLE',rune:'ᚲ',ink:'#efba89',price:0,currency:'silver',limit:1,hint:'ROOT IMPRINT · BREAK THE WARDSTONE'},
  'woven-thread':{label:'GJÖLL LOOM',rune:'ᛇ',ink:'#d1bcdf',price:0,currency:'silver',limit:1,hint:'FIT THE SPINDLE TO THE LOOM'}
} as const;

export type ArtifactStep=keyof typeof ARTIFACT_STATIONS;
export const isArtifactStep=(step:unknown):step is ArtifactStep=>typeof step==='string'&&Object.hasOwn(ARTIFACT_STATIONS,step);
export const ARTIFACT_GENERATION=10;
export const ARTIFACT_CHAPTERS={
  'root-imprint':'rootvault','etched-spindle':'ashen-vault','woven-thread':'halls-of-hel'
} as const;
const ARTIFACT_STEPS=Object.keys(ARTIFACT_STATIONS) as ArtifactStep[];

export function hasArtifact(progress:ArtifactStep|undefined,step:ArtifactStep):boolean {
  return progress!==undefined&&ARTIFACT_STEPS.indexOf(progress)>=ARTIFACT_STEPS.indexOf(step);
}

export function artifactRequirement(step:ArtifactStep,progress:ArtifactStep|undefined,wardBroken:boolean):string|undefined {
  if(step==='root-imprint')return progress?'THE IMPRINT IS ALREADY RECORDED':undefined;
  if(step==='etched-spindle'){
    if(progress!=='root-imprint')return 'FIND THE ROOT IMPRINT IN ROOTVAULT FIRST';
    if(!wardBroken)return 'BREAK THE ASHEN VAULT WARDSTONE WITH A RUNE BOMB';
    return;
  }
  if(progress!=='etched-spindle')return 'THE LOOM NEEDS THE ETCHED SPINDLE';
}

export function artifactClue(progress:ArtifactStep):string {
  if(progress==='root-imprint')return 'ROOT IMPRINT · BOMB THE WARDSTONE, THEN SEEK THE ASHEN VAULT CACHE';
  if(progress==='etched-spindle')return 'ETCHED SPINDLE · DEFEAT HEL AND LOOK FOR THE GJÖLL ARCHIVE DOOR';
  return 'WOVEN THREAD · THE ARCHIVE LOOM IS RESTORED';
}
