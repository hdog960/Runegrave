import type { Infusion } from '../combat/elements.js';

export const FAMILIARS={
  raven:{name:'Knot Raven',range:133,interval:2.6,damage:1.6,infusion:{element:'spectral',stacks:1},ink:'#dbc9f1'},
  hound:{name:'Grave Hound',range:70,interval:1.85,damage:2.2,infusion:{element:'bleed',stacks:1},ink:'#dcad89'}
} as const satisfies Record<string,Readonly<{name:string;range:number;interval:number;damage:number;infusion:Infusion;ink:string}>>;
export type FamiliarId=keyof typeof FAMILIARS;
export const FAMILIAR_IDS=Object.keys(FAMILIARS) as FamiliarId[];
export const isFamiliar=(id:unknown):id is FamiliarId=>typeof id==='string'&&Object.hasOwn(FAMILIARS,id);
