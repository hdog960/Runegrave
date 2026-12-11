export type Supply = 'key' | 'bomb';
export type SupplySnapshot = Readonly<{keys:number; bombs:number}>;

export const SUPPLY_CAPACITY = 99;
export class RunSupplies {
  private readonly quantities:Record<Supply,number> = {key:0,bomb:0};

  get state():SupplySnapshot {
    return {keys:this.quantities.key,bombs:this.quantities.bomb};
  }

  collect(kind:Supply, amount:number):number {
    if(!Number.isSafeInteger(amount)||amount<1||amount>SUPPLY_CAPACITY)throw new RangeError('Invalid supply pickup');
    const before=this.quantities[kind];
    this.quantities[kind]=Math.min(SUPPLY_CAPACITY,before+amount);
    return this.quantities[kind]-before;
  }

  spend(kind:Supply,amount=1):boolean {
    if(!Number.isSafeInteger(amount)||amount<1)throw new RangeError('Invalid supply cost');
    if(this.quantities[kind]<amount)return false;
    this.quantities[kind]-=amount;
    return true;
  }

  restore({keys,bombs}:SupplySnapshot):void {
    if([keys,bombs].some(value=>!Number.isSafeInteger(value)||value<0||value>SUPPLY_CAPACITY))throw new RangeError('Invalid saved supplies');
    this.quantities.key=keys;
    this.quantities.bomb=bombs;
  }

  reset():void {
    this.quantities.key=0;
    this.quantities.bomb=0;
  }
}

export type ChestKind = 'wooden' | 'iron' | 'gilded' | 'hidden';
export type ChestReward = Readonly<{kind:Supply|'silver'|'heart';amount:number}>;
export const CHESTS:Readonly<Record<ChestKind,Readonly<{label:string;key:boolean;contents:readonly ChestReward[]}>>> = {
  wooden:{label:'CHEST',key:false,contents:[{kind:'silver',amount:5},{kind:'bomb',amount:1}]},
  iron:{label:'IRON CHEST',key:true,contents:[{kind:'silver',amount:9},{kind:'bomb',amount:2},{kind:'heart',amount:2}]},
  gilded:{label:'GILDED CHEST',key:false,contents:[{kind:'silver',amount:14},{kind:'heart',amount:3}]},
  hidden:{label:'SECRET CACHE',key:false,contents:[{kind:'silver',amount:17},{kind:'bomb',amount:1},{kind:'heart',amount:3}]}
};

export type ChamberSupply = ChestReward | Readonly<{kind:'chest';chest:ChestKind;amount:1}>;

export function chamberSupplies(kind:'start'|'combat'|'treasure'|'secret'|'boss'|'shop'|'shrine'|'forge',depth:number):readonly ChamberSupply[] {
  if(kind==='secret')return [{kind:'chest',chest:'hidden',amount:1}];
  if(kind==='treasure')return [{kind:'chest',chest:'gilded',amount:1}];
  if(kind!=='combat')return [];
  switch(depth){
    case 1: return [{kind:'key',amount:1},{kind:'bomb',amount:1}];
    case 2: return [{kind:'chest',chest:'wooden',amount:1}];
    case 4: return [{kind:'key',amount:1}];
    case 5: return [{kind:'chest',chest:'iron',amount:1}];
    case 7: return [{kind:'bomb',amount:2}];
    default: return [];
  }
}
