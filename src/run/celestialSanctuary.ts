export const CELESTIAL_GENERATION=15;
export const CELESTIAL_SOURCES={
  'meridian-sanctuary':{key:'sun-lens',prize:'meridian-sigil',boss:'meridian-sentinel',sanctuary:'meridian-shrine',arena:'glass-meridian'},
  'vault-sanctuary':{key:'star-lens',prize:'advocates-orbit',boss:'vault-advocate',sanctuary:'orbit-shrine',arena:'advocates-court'}
} as const;

export type CelestialOffering=keyof typeof CELESTIAL_SOURCES;
export const isCelestialOffering=(value:unknown):value is CelestialOffering=>
  typeof value==='string'&&Object.hasOwn(CELESTIAL_SOURCES,value);
export const CELESTIAL_STATIONS={
  'meridian-sanctuary':{label:'ALIGN THE SUN LENS',rune:'ᛊ',ink:'#edd9a6',price:6,currency:'silver',limit:1,
    hint:'6 SILVER · OPENS THE GLASS MERIDIAN CHAMBER'},
  'vault-sanctuary':{label:'ALIGN THE STAR LENS',rune:'ᛏ',ink:'#e6c8eb',price:0,currency:'silver',limit:1,
    hint:'BRING THE MERIDIAN SIGIL · OPENS THE ADVOCATE’S COURT'}
} as const;
