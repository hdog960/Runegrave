import type { FirstRoom } from './firstSoul.js';

type Chamber=readonly [string,string,FirstRoom['waves']];
const gullet:readonly Chamber[]=[
  ['low-jaw','Low Jaw',[['brine-scale','venom-tongue']]],
  ['the-tongues-wake','The Tongue’s Wake',[['venom-tongue','marrow-eel']]],
  ['molted-arch','Molted Arch',[['scale-keeper','brine-scale']]],
  ['fast-water','Fast Water',[['undertow-singer','brine-scale'],['marrow-eel']]],
  ['the-far-bank','The Far Bank',[['scale-keeper','venom-tongue'],['brine-scale']]],
  ['bile-threshold','Bile Threshold',[['marrow-eel','venom-tongue'],['scale-keeper']]],
  ['torn-crest','Torn Crest',[['undertow-singer','marrow-eel'],['brine-scale']]],
  ['at-the-fangs','At the Fangs',[['scale-keeper','venom-tongue'],['undertow-singer']]],
  ['foaming-hinge','Foaming Hinge',[['marrow-eel','brine-scale'],['scale-keeper','venom-tongue']]]
];
const heart:readonly Chamber[]=[
  ['pulse-bend','Pulse Bend',[['scale-keeper','marrow-eel']]],
  ['sinking-ribs','Sinking Ribs',[['brine-scale','venom-tongue'],['undertow-singer']]],
  ['low-pressure','Low Pressure',[['undertow-singer','scale-keeper'],['marrow-eel']]],
  ['shedding-river','Shedding River',[['venom-tongue','marrow-eel'],['brine-scale','venom-tongue']]],
  ['toxin-wells','Toxin Wells',[['venom-tongue','undertow-singer'],['marrow-eel']]],
  ['coils-echo','Coil’s Echo',[['scale-keeper','brine-scale'],['undertow-singer','wisp']]],
  ['broken-circulation','Broken Circulation',[['marrow-eel','scale-keeper'],['venom-tongue','brine-scale']]],
  ['heart-bridge','Heart Bridge',[['undertow-singer','marrow-eel'],['scale-keeper','brine-scale']]],
  ['the-last-turn','The Last Turn',[['undertow-singer','venom-tongue'],['marrow-eel','scale-keeper']]]
];
const rooms=(source:readonly Chamber[],accent:string):FirstRoom[]=>
  source.map(([id,title,waves],index)=>({id,title,waves,family:'SPIRIT',rune:'ᛚ',accent,strength:index<5?2:3,artBaseId:'fs-16'}));
export const SERPENT_GULLET_CHAMBERS=rooms(gullet,'#c5cf99');
export const SERPENT_HEART_CHAMBERS=rooms(heart,'#b7d4c0');
