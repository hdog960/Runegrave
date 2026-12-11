import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { CONSUMABLES, type ConsumableId } from './consumables.js';

export const TALISMANS = {
  'gilt-thread': {name:'Gilt Thread', rune:'ᚠ', color:'#e6cc86', effect:'silver', amount:2},
  'balm-pin': {name:'Balm Pin', rune:'ᛒ', color:'#b3d49d', effect:'heal', amount:1}
} as const;
export type ActiveEquipment = Readonly<{slot:'active';id:string;charge?:number}>;
export type TalismanEquipment = Readonly<{slot:'talisman';id:keyof typeof TALISMANS}>;
export type ConsumableEquipment = Readonly<{slot:'consumable';id:ConsumableId}>;
export type Equipment = ActiveEquipment|TalismanEquipment|ConsumableEquipment;
type ChargedActive = Readonly<{slot:'active';id:string;charge:number}>;

export type LoadoutSave=Readonly<{active?:ChargedActive;talisman?:TalismanEquipment;consumable?:ConsumableEquipment}>;

export function chamberEquipment(depth:number):Equipment|undefined {
  switch(depth){
    case 1: return {slot:'active',id:'ward-knot'};
    case 2: return {slot:'talisman',id:'gilt-thread'};
    case 3: return {slot:'consumable',id:'silver-pouch'};
    case 5: return {slot:'active',id:'thunder-stone'};
    case 6: return {slot:'talisman',id:'balm-pin'};
    case 7: return {slot:'consumable',id:'red-draught'};
    default: return undefined;
  }
}

export class RunLoadout {
  private active:ChargedActive|undefined;
  private talisman:TalismanEquipment|undefined;
  private consumable:ConsumableEquipment|undefined;

  get state(){return {active:this.active,talisman:this.talisman,consumable:this.consumable};}
  get activeReady():boolean {
    return !!this.active&&this.active.charge===RELIC_REGISTRY.requireActive(this.active.id).cost;
  }
  get talismanEffect(){return this.talisman?TALISMANS[this.talisman.id]:undefined;}
  get consumableEffect(){return this.consumable?CONSUMABLES[this.consumable.id]:undefined;}

  equip(item:Equipment):Equipment|undefined {
    switch(item.slot){
      case 'active': {
        const definition=RELIC_REGISTRY.requireActive(item.id);
        const charge=item.charge??definition.cost;
        if(!Number.isInteger(charge)||charge<0||charge>definition.cost)throw new RangeError('Invalid active relic charge');
        const previous=this.active;
        this.active=Object.freeze({...item,charge});
        return previous;
      }
      case 'talisman': {
        if(!Object.hasOwn(TALISMANS,item.id))throw new Error('Unknown talisman');
        const previous=this.talisman;
        this.talisman=Object.freeze({...item});
        return previous;
      }
      case 'consumable': {
        if(!Object.hasOwn(CONSUMABLES,item.id))throw new Error('Unknown consumable');
        const previous=this.consumable;
        this.consumable=Object.freeze({...item});
        return previous;
      }
    }
  }
  recharge():void {
    if(this.active){
      const cap=RELIC_REGISTRY.requireActive(this.active.id).cost;
      this.active=Object.freeze({...this.active,charge:Math.min(cap,this.active.charge+1)});
    }
  }
  refill():boolean {
    if(!this.active||this.activeReady)return false;
    this.active=Object.freeze({...this.active,charge:RELIC_REGISTRY.requireActive(this.active.id).cost});
    return true;
  }
  spendCharge():boolean {
    if(!this.active||!this.activeReady)return false;
    this.active=Object.freeze({...this.active,charge:0});
    return true;
  }
  clearConsumable():void {this.consumable=undefined;}
  restore({active,talisman,consumable}:LoadoutSave):void {
    if(active&&active.slot!=='active'||talisman&&talisman.slot!=='talisman'||consumable&&consumable.slot!=='consumable'){
      throw new Error('Invalid saved equipment slots');
    }
    const staged=new RunLoadout();
    if(active)staged.equip(active);
    if(talisman)staged.equip(talisman);
    if(consumable)staged.equip(consumable);
    this.active=staged.active;this.talisman=staged.talisman;this.consumable=staged.consumable;
  }
  reset():void {this.active=this.talisman=this.consumable=undefined;}
}
