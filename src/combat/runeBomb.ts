import { isPositionFree, type CollisionWorld, type Vec2 } from '../physics/world.js';

export const RUNE_BOMB_FUSE = .90;
export const RUNE_BOMB_RADIUS = 64;
export const RUNE_BOMB_DAMAGE = 6;
export const BLAST_VISIBLE_SECONDS = .24;
export type RuneBomb = {position:Vec2;remaining:number};

/** The blast can reach a target only through open floor. */
export function withinRuneBlast(world:CollisionWorld, origin:Vec2, target:Vec2,radius=RUNE_BOMB_RADIUS):boolean {
  const dx=target.x-origin.x,dy=target.y-origin.y;
  const distance=Math.hypot(dx,dy);
  if(distance>radius)return false;
  const slices=Math.ceil(distance/4);
  for(let i=1;i<=slices;i++){
    const q=i/slices;
    if(!isPositionFree(world,{x:origin.x+dx*q,y:origin.y+dy*q},.5)) return false;
  }
  return true;
}
