import { TWIN_LIGHT_SWITCH_SECONDS } from './ashRite.js';
import type { CharacterId } from '../content/characters.js';
import type { HeroRules } from './heroSystems.js';

export const FRACTURED_GENERATION=21;
export const FRACTURED_HEROES={
  'fractured-vargr':{minGeneration:21,standard:'wayfarer',endingReward:'vargrs-knot',rules:{relicCapacity:5}},
  'fractured-eira':{minGeneration:21,standard:'eira',endingReward:'eiras-ember',rules:{recovery:'ritual-only'}},
  'fractured-skadi':{minGeneration:22,standard:'skadi',endingReward:'skadis-needle',rules:{releaseWindow:{opens:.29,closes:.55,multiplier:1.65}}},
  'fractured-brynja':{minGeneration:22,standard:'brynja',endingReward:'brynjas-rim',rules:{}},
  'fractured-hrafn':{minGeneration:23,standard:'hrafn',endingReward:'hrafns-omen',rules:{}},
  'fractured-sigrun':{minGeneration:23,standard:'sigrun',endingReward:'sigruns-spur',rules:{travel:'spectral-step'}},
  'fractured-ulf':{minGeneration:24,standard:'ulf',endingReward:'ulfs-clasp',rules:{}},
  'fractured-nott':{minGeneration:24,standard:'nott',endingReward:'notts-lantern',rules:{twinBodies:{switchSeconds:.35}}},
  'fractured-brokkr':{minGeneration:25,standard:'brokkr',endingReward:'brokkrs-brand',rules:{}},
  'fractured-mimir':{minGeneration:25,standard:'mimir',endingReward:'mimirs-echo-stone',rules:{twinBodies:{switchSeconds:.48,tether:138}}},
  'fractured-lokk':{minGeneration:30,standard:'lokk',endingReward:'lokks-mask-pin',rules:{}},
  'fractured-asta':{minGeneration:30,standard:'asta',endingReward:'astas-rune-casket',rules:{}},
  'fractured-fen':{minGeneration:31,standard:'fen',endingReward:'fens-pack-knot',rules:{}},
  'fractured-ivar':{minGeneration:31,standard:'ivar',endingReward:'ivars-oath-ring',rules:{}},
  'fractured-dagr':{minGeneration:32,standard:'dagr',endingReward:'twilight-fibula',rules:{twinBodies:{switchSeconds:TWIN_LIGHT_SWITCH_SECONDS}}},
  'fractured-runa':{minGeneration:32,standard:'runa',endingReward:'runas-ash-vial',rules:{}},
  'fractured-hroth':{minGeneration:33,standard:'hroth',endingReward:'hroths-hammer-pin',rules:{}}
} as const satisfies Record<string,{minGeneration:number;standard:CharacterId;endingReward:string;rules:HeroRules}>;
export type FracturedHeroId=keyof typeof FRACTURED_HEROES;
export function isFracturedHero(id:unknown):id is FracturedHeroId {
  return typeof id==='string'&&Object.hasOwn(FRACTURED_HEROES,id);
}
export const FUSION_RECIPES=[
  {components:['hugin-lens','eir-thread'],result:'wyrd-skein'},
  {components:['shieldroot','raven-hoard'],result:'iron-braid'},
  {components:['storm-feather','wyrd-fang'],result:'thunder-braid'}
] as const;
export function availableFusion(relics:readonly string[]){
  return FUSION_RECIPES.find(recipe=>!relics.includes(recipe.result)&&recipe.components.every(id=>relics.includes(id)));
}
export const HEARTH_OFFERINGS=['banked-hearth','hearth-debt'] as const;
export function availableHearthOffering(relics:readonly string[]){
  return HEARTH_OFFERINGS.find(id=>!relics.includes(id));
}
