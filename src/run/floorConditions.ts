import { rngStream } from '../core/rng.js';

type FloorCondition=Readonly<{
  kind:'neutral'|'curse'|'blessing';label:string;description:string;
  hideMap?:boolean;hideRelics?:boolean;mist?:number;emberRate?:number;heal?:number;silver?:number;frostRate?:number;
}>;
export const FLOOR_CONDITIONS = {
  calm:{kind:'neutral',label:'VITAL THREAD',description:'This floor has no curse or blessing.'},
  'veiled-map':{kind:'curse',label:'VEILED MAP',description:'The chart reveals only the chamber you are in.',hideMap:true},
  'rime-mist':{kind:'curse',label:'RIME MIST',description:'Thick mist dims the edges and distant masonry.',mist:.48},
  'blind-runes':{kind:'curse',label:'BLIND RUNES',description:'Unclaimed relics stay unidentified until you bind them.',hideRelics:true},
  'restless-embers':{kind:'curse',label:'RESTLESS EMBERS',description:'Ember pads cycle faster through their warnings and attacks.',emberRate:1.55},
  'eir-mercy':{kind:'blessing',label:'EIR’S MERCY',description:'Restore half a Heart when combat clears.',heal:1},
  'fehu-favor':{kind:'blessing',label:'FEHU’S FAVOR',description:'Receive two silver when combat clears.',silver:2},
  whiteout:{kind:'curse',label:'WHITEOUT',description:'A dense veil dims distant ice and masonry.',mist:.58},
  'black-ice':{kind:'curse',label:'BLACK ICE',description:'Frost traps cycle faster through warnings and freezing pulses.',frostRate:1.43},
  'pressure-surge':{kind:'curse',label:'PRESSURE SURGE',description:'Molten vents and presses activate more frequently.',emberRate:1.4},
  'forgemans-luck':{kind:'blessing',label:'FORGEMAN’S LUCK',description:'Receive three silver on each combat clear.',silver:3},
  'dawn-mending':{kind:'blessing',label:'DAWN MENDING',description:'Alfheim light restores half a Heart on each combat clear.',heal:1},
  'gjoll-lights':{kind:'curse',label:'PALE LIGHTS',description:'Lantern circles warn before the dead reach up from Gjöll.'},
  'spectral-tide':{kind:'curse',label:'SPECTRAL TIDE',description:'Marked pools flash before the tide turns Spirit protection into Cursed protection or deals damage.'},
  'sky-seals':{kind:'curse',label:'SKY SEALS',description:'The floor seals warn before two strikes from above. Step clear until the second strike passes.'},
  'root-surge':{kind:'curse',label:'ROOT SURGE',description:'Vanaheim briars warn and awaken more frequently.',emberRate:1.4},
  'serpent-current':{kind:'curse',label:'SERPENT CURRENT',description:'The living current pushes you across the chamber. Floor arrows warn before it turns.'},
  'hollow-choir':{kind:'curse',label:'HOLLOW CHOIR',description:'Pale circles sing twice. Their echoes can turn Spirit protection into Cursed protection.'},
  rockfall:{kind:'curse',label:'ROCKFALL',description:'The stone circles warn before boulders fall. Move clear when they appear.'},
  'furnace-heat':{kind:'curse',label:'FURNACE HEAT',description:'Stay clear of active lava vents. Heat builds quickly and cools when you step away.'}
} as const satisfies Record<string,FloorCondition>;
export type FloorConditionId=keyof typeof FLOOR_CONDITIONS;
const CONDITION_DRAW:readonly FloorConditionId[]=[
  'calm','veiled-map','calm','blind-runes','restless-embers','calm','eir-mercy','fehu-favor','calm','rime-mist'
];

export const selectFloorCondition=(floorSeed:string):FloorConditionId=>
  CONDITION_DRAW[rngStream(floorSeed,'descent:conditions').int(CONDITION_DRAW.length)]!;
const NIFLHEIM_CONDITIONS=['whiteout','black-ice','eir-mercy','calm'] as const;
export const selectNiflheimCondition=(floorSeed:string):FloorConditionId=>
  NIFLHEIM_CONDITIONS[rngStream(floorSeed,'niflheim:conditions').int(NIFLHEIM_CONDITIONS.length)]!;
const FORGE_CONDITIONS=['pressure-surge','calm','forgemans-luck','calm'] as const;
export const selectForgeCondition=(floorSeed:string):FloorConditionId=>
  FORGE_CONDITIONS[rngStream(floorSeed,'svartalfheim:conditions').int(FORGE_CONDITIONS.length)]!;
export const selectAlfheimCondition=(floorSeed:string):FloorConditionId=>
  rngStream(floorSeed,'alfheim:conditions').int(2)===0?'dawn-mending':'calm';
export const selectVanaheimCondition=(floorSeed:string):FloorConditionId=>
  rngStream(floorSeed,'vanaheim:conditions').int(2)===0?'root-surge':'calm';
export const floorCondition=(id:FloorConditionId='calm'):FloorCondition=>FLOOR_CONDITIONS[id];
