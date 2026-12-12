import type { FloorBiome } from '../content/realmCatalog.js';
import type { FirstRoom } from './firstSoul.js';
import type { CampaignChapter } from './routeGraph.js';
import type { RoomGeometryId } from './roomGeometry.js';

export const CHECKPOINT_GENERATION=13;
type EncounterEntry=readonly [string,string,FirstRoom['waves']];
function chapters(family:FirstRoom['family'],accent:string,artBaseId:string,entries:readonly EncounterEntry[]):FirstRoom[] {
  return entries.map(([id,title,waves])=>({id,title,waves,artBaseId,family,accent,rune:'ᛏ',strength:1}));
}

const root=chapters('ROOT','#b7d2a6','fs-03',[
  ['moss-rampart','Moss Rampart',[['moss-sentinel']]],
  ['hollow-hornets','Hollow Hornets',[['skull-hornet','skull-hornet']]],
  ['sealed-mound','Sealed Mound',[['mound-sapper','draugr']]],
  ['wind-in-grit','Wind in the Grit',[['grit-runner','skull-hornet']]],
  ['root-rattle','Root Rattle',[['moss-sentinel','root-clapper']]],
  ['sunk-bell','Sunk Bell',[['grit-runner','root-clapper'],['mound-sapper']]],
  ['burial-procession','Burial Procession',[['mound-sapper','moss-sentinel'],['skull-hornet','grit-runner']]],
  ['rib-thicket','Rib Thicket',[['root-clapper','moss-sentinel','grit-runner'],['mound-sapper','skull-hornet']]]
]);
const ash=chapters('ASH','#e7ae8e','fs-12',[
  ['soot-lintel','Soot Lintel',[['soot-walker','forge-midge']]],
  ['moths-in-the-stove','Moths in the Stove',[['forge-midge','forge-midge','forge-midge']]],
  ['unlit-kiln','Unlit Kiln',[['kiln-shield','forge-midge']]],
  ['hollow-bellows','Hollow Bellows',[['coalsmith','soot-walker']]],
  ['ashes-of-the-byre','Ashes of the Byre',[['ember-boar','forge-midge']]],
  ['long-burn','Long Burn',[['coalsmith','forge-midge'],['soot-walker']]],
  ['smoke-lattice','Smoke Lattice',[['kiln-shield','soot-walker'],['coalsmith']]],
  ['boars-of-the-kiln','Boars of the Kiln',[['soot-walker','forge-midge'],['ember-boar','coalsmith']]]
]);
const ice=chapters('SPIRIT','#bddfe9','fs-16',[
  ['white-approach','White Approach',[['white-lancer','wisp']]],
  ['echo-drift','Echo Drift',[['snow-echo','snow-echo']]],
  ['ice-pilgrims','Ice Pilgrims',[['hail-miser','frost-wolf']]],
  ['cairn-on-ice','Cairn on the Ice',[['ice-cairn','rime-moth']]],
  ['pale-nest','Pale Nest',[['rime-brood','rime-moth']]],
  ['hollow-glacier','Hollow Glacier',[['snow-echo','hail-miser'],['white-lancer']]],
  ['splintered-shelf','Splintered Shelf',[['white-lancer','hail-miser'],['ice-cairn']]],
  ['winter-crowd','Winter Crowd',[['snow-echo','white-lancer'],['rime-brood','hail-miser']]]
]);
const forge=chapters('IRON','#e0b098','fs-02',[
  ['borrowed-slag','Borrowed Slag',[['slag-borrower','slag-sprite']]],
  ['ringing-anvil','Ringing Anvil',[['anvil-knuckle']]],
  ['rusted-screen','Rusted Screen',[['copper-shade','forge-midge']]],
  ['sinking-mine','Sinking Mine',[['mine-chorister','slag-borrower']]],
  ['twisted-cranks','Twisted Cranks',[['crank-vessel','slag-sprite']]],
  ['copper-lattice','Copper Lattice',[['copper-shade','slag-borrower'],['mine-chorister']]],
  ['anvil-choir','Anvil Choir',[['mine-chorister','crank-vessel'],['anvil-knuckle']]],
  ['smelter-march','Smelter March',[['copper-shade','slag-borrower'],['crank-vessel','slag-sprite']]]
]);
const sun=chapters('FATE','#efe0ae','fs-17',[
  ['daybreak-flight','Daybreak Flight',[['solar-finch','solar-finch']]],
  ['mason-of-haze','Mason of Haze',[['haze-mason','sun-moth']]],
  ['glass-courtyard','Glass Courtyard',[['glass-echo','solar-finch']]],
  ['last-light-bridge','Last Light Bridge',[['bright-chaser','solar-finch']]],
  ['second-morning','Second Morning',[['glass-echo','haze-mason'],['solar-finch']]],
  ['silver-noon','Silver Noon',[['solar-finch','bright-chaser'],['glass-echo','haze-mason']]]
]);
const green=chapters('ROOT','#bfd6a5','fs-13',[
  ['fennel-ring','Fennel Ring',[['fennel-witch','sap-asp']]],
  ['bramble-bank','Bramble Bank',[['bramble-crab','sap-asp']]],
  ['loam-shelter','Loam Shelter',[['loam-guard','sap-asp']]],
  ['sap-run','Sap Run',[['sap-asp','sap-asp','sap-asp']]],
  ['witchs-garden','Witch’s Garden',[['fennel-witch','loam-guard'],['sap-asp']]],
  ['walking-thicket','Walking Thicket',[['bramble-crab','fennel-witch'],['loam-guard','sap-asp']]]
]);
const dead=chapters('SPIRIT','#cbb9db','fs-25',[
  ['mire-net','Mire Net',[['mire-reclaimer','river-wight']]],
  ['censer-banks','Censer Banks',[['dead-censer','mourning-shade']]],
  ['last-tide','Last Tide',[['shore-crusher','river-wight']]],
  ['wrecked-offering','Wrecked Offering',[['dead-censer','mire-reclaimer'],['mourning-shade']]],
  ['tide-ledger','Tide Ledger',[['shore-crusher','dead-censer'],['mire-reclaimer','river-wight']]],
  ['dredged-shore','Dredged Shore',[['mire-reclaimer','shore-crusher'],['dead-censer','oath-collector']]]
]);
const sky=chapters('FATE','#efd4a0','fs-21',[
  ['carried-spear','Carried Spear',[['spearlight','gilded-orb']]],
  ['gilded-window','Gilded Window',[['gilded-orb','gilded-orb']]],
  ['fetch-in-gold','Fetch in Gold',[['sky-fetch','gilded-orb']]],
  ['sunlit-company','Sunlit Company',[['spearlight','sky-fetch'],['gilded-orb']]],
  ['last-porch','Last Porch',[['gilded-orb','sky-fetch'],['spearlight','sky-fetch']]],
  ['sinking-throne','Sinking Throne',[['spearlight','gilded-orb','sky-fetch'],['gilded-orb','sky-fetch']]]
]);

const REALM_CHAMBERS:Partial<Record<FloorBiome,readonly FirstRoom[]>>={
  niflheim:ice,svartalfheim:forge,alfheim:sun,vanaheim:green,helheim:dead,asgard:sky
};
const SUPPORT_GEOMETRY:Readonly<Partial<Record<FloorBiome,readonly RoomGeometryId[]>>>={
  midgard:['moss-vault','broken-iron-way'],niflheim:['winter-barrows','door-of-rime'],
  svartalfheim:['furnace-crossing','under-iron-arches'],alfheim:['prismatic-dais','sunlight-steps'],
  vanaheim:['briar-causeway','loam-hollows'],helheim:['spent-ferry','echoing-crypt'],asgard:['spear-promenade','struck-gallery']
};

export function checkpointChambers(biome:FloorBiome,chapter?:CampaignChapter):readonly FirstRoom[] {
  if(biome==='midgard')return chapter==='rootvault'?root:ash;
  return REALM_CHAMBERS[biome]??[];
}

export function checkpointGeometry(biome:FloorBiome):readonly RoomGeometryId[] {
  return SUPPORT_GEOMETRY[biome]??[];
}
