import type { Infusion } from '../combat/elements.js';
import type { ProtectionKind } from '../health/protection.js';
import { rngStream } from '../core/rng.js';

export const CONSUMABLE_GENERATION=45;
type Rarity='common'|'uncommon'|'rare';
type ConsumableEffect='silver'|'heal'|'spirit'|'blast'|'brew'|'reveal'|'unseal'|'renew'|'breach'|'charge-tithe'|'clear-air';
type Consumable=Readonly<{
  name:string;rune:string;color:string;category:'provision'|'rune'|'brew'|'scroll';rarity:Rarity;
  effect:ConsumableEffect;amount:number;description:string;minGeneration?:number;heart?:ProtectionKind;infusion?:Infusion;
}>;

export const CONSUMABLES = {
  'silver-pouch': {name:'Silver Pouch',rune:'ᚢ',color:'#e6cc86',category:'provision',rarity:'common',effect:'silver',amount:6,description:'Gain 6 silver.'},
  'red-draught': {name:'Red Draught',rune:'ᚲ',color:'#ed9c87',category:'provision',rarity:'common',effect:'heal',amount:3,description:'Restore up to 3 half-hearts.'},
  'shelter-rune': {name:'Rune of Shelter',rune:'ᛉ',color:'#abd5ec',category:'rune',rarity:'common',effect:'spirit',amount:2,description:'Gain one Spirit Heart.'},
  'thorn-rune': {name:'Rune of Thorns',rune:'ᚦ',color:'#b8d889',category:'rune',rarity:'uncommon',effect:'blast',amount:5,description:'Deal 5 damage to nearby enemies.'},
  'blue-brew': {name:'Blue Brew',rune:'ᚨ',color:'#95c8e2',category:'brew',rarity:'uncommon',effect:'brew',amount:0,description:'Its effect is revealed when you drink it.'},
  'amber-brew': {name:'Amber Brew',rune:'ᛃ',color:'#f6bf78',category:'brew',rarity:'uncommon',effect:'brew',amount:0,description:'Its effect is revealed when you drink it.'},
  'violet-brew': {name:'Violet Brew',rune:'ᛇ',color:'#d7a9df',category:'brew',rarity:'uncommon',effect:'brew',amount:0,description:'Its effect is revealed when you drink it.'},
  'paths-scroll': {name:'Saga of Hidden Ways',rune:'ᚱ',color:'#e8d29a',category:'scroll',rarity:'uncommon',effect:'reveal',amount:0,description:'Reveal a hidden passage in this chamber.'},
  'unseal-scroll': {name:'Saga of Open Locks',rune:'ᚲ',color:'#edd9a7',category:'scroll',rarity:'rare',effect:'unseal',amount:0,description:'Open a nearby locked chest without a key.'},
  'renewal-scroll': {name:'Saga of Renewal',rune:'ᛞ',color:'#ecdca2',category:'scroll',rarity:'rare',effect:'renew',amount:3,description:'Restore up to 3 half-hearts and refill your active relic.'},
  'rime-rune':{name:'Rune of Rime',rune:'ᛁ',color:'#b8e2ee',category:'rune',rarity:'uncommon',effect:'blast',amount:3,
    infusion:{element:'ice',stacks:2},minGeneration:CONSUMABLE_GENERATION,description:'Deal 3 damage and chill nearby foes.'},
  'clinker-rune':{name:'Rune of Clinker',rune:'ᚲ',color:'#f19c7c',category:'rune',rarity:'uncommon',effect:'blast',amount:4,
    infusion:{element:'fire',stacks:2},minGeneration:CONSUMABLE_GENERATION,description:'Deal 4 damage and ignite nearby foes.'},
  'bone-rune':{name:'Rune of Marrow',rune:'ᛒ',color:'#e1d4b6',category:'rune',rarity:'rare',effect:'spirit',amount:2,
    heart:'bone',minGeneration:CONSUMABLE_GENERATION,description:'Gain one filled Bone Heart.'},
  'pledge-rune':{name:'Rune of the Pledge',rune:'ᚺ',color:'#e7a99e',category:'rune',rarity:'rare',effect:'spirit',amount:2,
    heart:'oath',minGeneration:CONSUMABLE_GENERATION,description:'Gain one Oath Heart.'},
  'vermilion-brew':{name:'Vermilion Brew',rune:'ᚲ',color:'#ed968d',category:'brew',rarity:'uncommon',effect:'brew',amount:0,
    minGeneration:CONSUMABLE_GENERATION,description:'Its effect is revealed when you drink it.'},
  'moss-brew':{name:'Moss Brew',rune:'ᛒ',color:'#bad08a',category:'brew',rarity:'uncommon',effect:'brew',amount:0,
    minGeneration:CONSUMABLE_GENERATION,description:'Its effect is revealed when you drink it.'},
  'pearl-brew':{name:'Pearl Brew',rune:'ᛟ',color:'#e2d6ec',category:'brew',rarity:'uncommon',effect:'brew',amount:0,
    minGeneration:CONSUMABLE_GENERATION,description:'Its effect is revealed when you drink it.'},
  'breach-scroll':{name:'Saga of Brittle Stone',rune:'ᚦ',color:'#dbc491',category:'scroll',rarity:'uncommon',effect:'breach',amount:0,
    minGeneration:CONSUMABLE_GENERATION,description:'Break a nearby crate or wardstone.'},
  'tithes-scroll':{name:'Saga of Tithes',rune:'ᚠ',color:'#efd48a',category:'scroll',rarity:'rare',effect:'charge-tithe',amount:7,
    minGeneration:CONSUMABLE_GENERATION,description:'Empty a ready active relic to earn 7 silver and half a Golden Heart.'},
  'still-air-scroll':{name:'Saga of Still Air',rune:'ᛁ',color:'#d1ddd8',category:'scroll',rarity:'uncommon',effect:'clear-air',amount:0,
    minGeneration:CONSUMABLE_GENERATION,description:'Clear current frost, root snares and furnace heat.'}
} as const satisfies Record<string,Consumable>;

export type ConsumableId=keyof typeof CONSUMABLES;
const LEGACY_BREWS=['blue-brew','amber-brew','violet-brew'] as const;
const LATE_BREWS=['vermilion-brew','moss-brew','pearl-brew'] as const;
export const BREWS=[...LEGACY_BREWS,...LATE_BREWS] as const;
export type BrewId=typeof BREWS[number];
const IDENTITIES=[
  {effect:'heart',name:'Mead of Vigor',description:'Restore up to 4 half-hearts. Excess becomes Spirit.'},
  {effect:'supplies',name:'Forager’s Draught',description:'Gain one bomb and one key.'},
  {effect:'poison',name:'Nettle Venom',description:'Take half a heart of damage.'}
] as const;
const LATE_IDENTITIES=[
  {effect:'golden',name:'Golden Mead',description:'Gain one Golden Heart.'},
  {effect:'rime',name:'Iceflower Draught',description:'Send a cold burst through nearby foes.'},
  {effect:'pay',name:'Merchant’s Cordial',description:'Gain 4 silver and one key.'}
] as const;
type BrewIdentity=typeof IDENTITIES[number]|typeof LATE_IDENTITIES[number];

export const isBrew=(id:unknown):id is BrewId=>BREWS.some(brew=>brew===id);
export const consumableGeneration=(id:ConsumableId)=>(CONSUMABLES[id] as Consumable).minGeneration??1;
export function brewIdentity(seed:string,id:BrewId):BrewIdentity {
  const original=LEGACY_BREWS.findIndex(brew=>brew===id);
  const random=rngStream(seed,original<0?'mysterious-late-flavors':'mysterious-brew-flavors');
  const identities:BrewIdentity[]=original<0?[...LATE_IDENTITIES]:[...IDENTITIES];
  for(let i=identities.length-1;i>0;i--){
    const j=random.int(i+1);
    [identities[i],identities[j]]=[identities[j]!,identities[i]!];
  }
  return identities[original<0?LATE_BREWS.findIndex(brew=>brew===id):original]!;
}

export function consumablePresentation(id:ConsumableId,seed:string,known:ReadonlySet<BrewId>) {
  const item=CONSUMABLES[id];
  if(!isBrew(id))return {...item,title:`${item.rarity.toUpperCase()} · ${item.description}`};
  if(!known.has(id))return {...item,name:`Mysterious ${item.name}`,title:item.description};
  const identity=brewIdentity(seed,id);
  return {...item,name:`${item.name} · ${identity.name}`,title:identity.description};
}

const WEIGHTS:Readonly<Record<Rarity,number>>={common:7,uncommon:4,rare:1};
export function drawConsumable(seed:string,salt:string,ids:readonly ConsumableId[]):ConsumableId {
  const total=ids.reduce((sum,id)=>sum+WEIGHTS[CONSUMABLES[id].rarity],0);
  let draw=rngStream(seed,`treasure-consumable:${salt}`).int(total);
  for(const id of ids){
    draw-=WEIGHTS[CONSUMABLES[id].rarity];
    if(draw<0)return id;
  }
  throw new Error('Empty consumable pool');
}
