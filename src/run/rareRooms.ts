import { ROOM_LIBRARY_GENERATION } from './chamberLibrary.js';
import type { RelicPool, RelicSource } from '../content/relicRegistry.js';
import { rngStream } from '../core/rng.js';
import type { RoomGeometryId } from './roomGeometry.js';

export const RARE_ROOM_IDS=['wyrd','reversal','crawlspace','veiled-trader','cistern','taxed-cache'] as const;
export type RareRoomId=typeof RARE_ROOM_IDS[number];
export const RARE_ROOM_GENERATION=11;
type RareRoom=Readonly<{name:string;door:string;concealed?:true;geometry:RoomGeometryId;source?:RelicSource;pool?:RelicPool}>;

export const RARE_ROOMS:Readonly<Record<RareRoomId,RareRoom>>={
  wyrd:{name:'Wyrd Chamber',door:'WYRD',geometry:'wyrd-knot',source:'wyrd',pool:'wyrd-stock'},
  reversal:{name:'Rune Reversal',door:'RUNES',geometry:'twin-rune-steps'},
  crawlspace:{name:'Buried Crawlspace',door:'CRAWLSPACE',concealed:true,geometry:'buried-crawlspace'},
  'veiled-trader':{name:'Veiled Trader',door:'TRADER',concealed:true,geometry:'veiled-market',source:'shop',pool:'veiled-stock'},
  cistern:{name:'Ancient Cistern',door:'CISTERN',geometry:'ancient-cistern'},
  'taxed-cache':{name:'Taxed Cache',door:'TAXED CACHE',concealed:true,geometry:'taxed-cache'}
};

export function drawRareRoom(floorSeed:string,generation=RARE_ROOM_GENERATION):RareRoomId|undefined {
  const roll=rngStream(floorSeed,'rare-room:appearance').int(16);
  if(roll<4||roll<6&&generation>=ROOM_LIBRARY_GENERATION)return RARE_ROOM_IDS[roll];
}

export const REVERSAL_PLATES=['sun-plate','moon-plate'] as const;
export type ReversalPlate=typeof REVERSAL_PLATES[number];
export const isReversalPlate=(action:unknown):action is ReversalPlate=>action==='sun-plate'||action==='moon-plate';
export const reversedRunes=(floorSeed:string):boolean=>rngStream(floorSeed,'rare-room:plate-order').int(2)===0;
export const runeOrder=(reverse:boolean):readonly ReversalPlate[]=>reverse?[...REVERSAL_PLATES].reverse():REVERSAL_PLATES;
