import { paintTruePracticeCarving } from './sagaPracticeCarvings.js';
import { paintTrueSoulbolt } from './sagaSoulboltRuneInk.js';
import { paintSagaCombatImpact } from './sagaImpactCarvings.js';
/** Original, authored pixel-style combat sprites. Everything is world-space art. */
import { SOULBOLT_STATS, type BeamTrace, type Soulbolt, type TrainingTarget } from './soulbolts.js';
import { ELEMENT_RULES } from './elements.js';
export type CombatSpark={x:number;y:number;life:number;maxLife:number;kind:'impact'|'break'|'wall'};
/** Real target geometry, HP, flash and lifecycle remain simulation-owned.
 * Two original practice silhouettes and physical HP scars are paint-only.
 */
export function drawPracticeTargets(g:CanvasRenderingContext2D,targets:readonly TrainingTarget[],t:number):void {
 for(const d of targets)paintTruePracticeCarving(g,d);
}
export function drawSoulbolts(g:CanvasRenderingContext2D,bolts:readonly Soulbolt[],time:number,descent=false):void{
 if(!Number.isFinite(time))throw new RangeError('Invalid Soulbolt visual frame');
 for(const b of bolts){
  if(!b.active)continue;
  if(descent){
   g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.dy,b.dx));
   g.fillStyle='#245c66';g.fillRect(-15,-1,16,3);
   g.fillStyle='#82d8ce';g.fillRect(-9,-2,14,4);
   g.fillStyle='#e2f9e2';g.fillRect(-3,-1,9,2);
   g.fillStyle='#569f9b';g.fillRect(-19,0,3,1);
   g.restore();
  }else paintTrueSoulbolt(g,b);
  const infusions=b.infusions?.slice(0,3);
  if(!infusions?.length)continue;
  g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.dy,b.dx));
  for(const [i,infusion] of infusions.entries()){
   g.fillStyle=ELEMENT_RULES[infusion.element].color;g.fillRect(-9-i*4,4+i,3,2);
  }
  g.restore();
 }
}
export function drawBeamTraces(g:CanvasRenderingContext2D,traces:readonly BeamTrace[]):void{
 for(const {from,to,life,cleave} of traces){
  g.save();g.globalAlpha=Math.min(1,life*12);g.lineCap='round';
  g.beginPath();g.moveTo(from.x,from.y);if(cleave){
    const dx=to.x-from.x,dy=to.y-from.y;
    g.quadraticCurveTo(from.x+dx*.48-dy*.18,from.y+dy*.48+dx*.18,to.x,to.y);
  }else g.lineTo(to.x,to.y);
  g.strokeStyle=cleave?'#ac8a7c':'#d9a870';g.lineWidth=cleave?6:4;g.stroke();
  g.strokeStyle=cleave?'#f6e0cf':'#fff1bb';g.lineWidth=1.5;g.stroke();g.restore();
 }
}
/** True combat simulation owns every live spark, its type and remaining life.
 * Only the nine original visual cuts change; no new event or particles.
 */
export function drawCombatSparks(g:CanvasRenderingContext2D,sparks:readonly CombatSpark[]):void{
 for(const s of sparks){
  if(s.life<=0)continue;
  paintSagaCombatImpact(g,s);
 }
}
