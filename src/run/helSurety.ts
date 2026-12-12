export const HEL_EXPANSION_GENERATION=14;
export const HEL_SURETY_STATIONS={
  'silver-surety':{label:'SILVER SURETY',rune:'ᚠ',ink:'#b6c3e1',price:8,currency:'silver',limit:1,
    hint:'8 SILVER · RETURN WITH ONE HEART AND TEMPORARY SPECTRAL BOLTS'},
  'mortal-surety':{label:'MORTAL SURETY',rune:'ᛟ',ink:'#d5b4d0',price:0,currency:'silver',limit:1,
    hint:'ONE MORTAL CONTAINER · RETURN WITH TWO HEARTS AND LONGER SPECTRAL BOLTS'}
} as const;
export type HelSurety=keyof typeof HEL_SURETY_STATIONS;
export type RevivalPact=HelSurety|'spent';
export const isHelSurety=(value:unknown):value is HelSurety=>typeof value==='string'&&Object.hasOwn(HEL_SURETY_STATIONS,value);

export const HEL_REVIVAL_TERMS={
  'silver-surety':{halfHearts:2,seconds:6},
  'mortal-surety':{halfHearts:4,seconds:12}
} as const satisfies Readonly<Record<HelSurety,{halfHearts:number;seconds:number}>>;
export const MAX_SPECTRAL_SECONDS=HEL_REVIVAL_TERMS['mortal-surety'].seconds;
