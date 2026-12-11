import type { FirstRoom } from './firstSoul.js';

type HelChamber=Readonly<{title:string;rune:string;strength:number;waves:FirstRoom['waves']}>;
const CHAMBERS:readonly HelChamber[]=[
  {title:'BANK OF GJÖLL',rune:'ᛚ',strength:1,waves:[['river-wight','river-wight','bone-stalker']]},
  {title:'THE DEBTORS’ STAIRS',rune:'ᚾ',strength:2,waves:[['oath-collector','mire-slinger']]},
  {title:'PIER OF THE UNBURIED',rune:'ᛏ',strength:2,waves:[['river-wight','oath-collector'],['cairn-crow']]},
  {title:'THE WEEPING LOOM',rune:'ᛇ',strength:2,waves:[['lament-weaver','ash-hound','shard-husk']]},
  {title:'OATH STONES',rune:'ᛃ',strength:2,waves:[['oath-collector','river-wight'],['lament-weaver']]},
  {title:'SALT AND MARROW',rune:'ᛒ',strength:3,waves:[['river-wight','mist-binder'],['oath-collector']]},
  {title:'HALL OF PETITIONERS',rune:'ᛞ',strength:2,waves:[['lament-weaver','tarn-warden'],['river-wight']]},
  {title:'THE LAST FERRY',rune:'ᛟ',strength:3,waves:[['oath-collector','lantern-deer'],['lament-weaver']]},
  {title:'THE PALE LANTERNS',rune:'ᚲ',strength:3,waves:[['river-wight','lament-weaver'],['river-wight','cairn-crow']]},
  {title:'THE CUT THREAD',rune:'ᚺ',strength:3,waves:[['oath-collector','briar-boar'],['river-wight','cairn-crow']]}
];

export const HEL_CHAMBERS:readonly FirstRoom[]=CHAMBERS.map((room,index)=>({
  ...room,id:`hel-${index+1}`,family:index%2===0?'FATE':'SPIRIT',accent:index%2===0?'#c8a6da':'#96c5c2',artBaseId:index%2===0?'fs-21':'fs-16'
}));
