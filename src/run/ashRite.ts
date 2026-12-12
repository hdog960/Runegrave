import type { MortalHearts } from '../health/mortalHearts.js';

export const ASH_RITE_COST=2;
export const ASH_RITE_SECONDS=3.25;
export const TWIN_LIGHT_SWITCH_SECONDS=.44;
export type AshRiteSave='bound'|'spent';

export class AshRite {
  private state:AshRiteSave|undefined;

  get ready(){return this.state===undefined;}
  get readout(){return this.state==='bound'?'ASH RITE BOUND':this.state==='spent'?'ASH RITE SPENT':'ASH RITE READY';}
  arm(health:MortalHearts):boolean {
    if(!this.ready||!health.offerMortalHearts(ASH_RITE_COST))return false;
    this.state='bound';
    return true;
  }
  revive(health:MortalHearts):boolean {
    if(this.state!=='bound'||!health.revive(3))return false;
    this.state='spent';
    return true;
  }
  save():AshRiteSave|undefined {return this.state;}
  restore(saved?:AshRiteSave):void {this.state=saved;}
}
