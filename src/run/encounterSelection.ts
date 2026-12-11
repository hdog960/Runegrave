import { DEPTH_ENEMIES, isDepthEnemy } from '../content/deepEnemies.js';
import type { SeededRng } from '../core/rng.js';
import type { FirstRoom } from './firstSoul.js';

const THREAT_COST = { draugr: 1, archer: 2, wisp: 2, charger: 2, shade: 2, sentinel: 3 };

export function encounterCost(room: FirstRoom): number {
  return room.strength-1 + room.waves.reduce((cost, wave) =>
    cost + wave.reduce((sum, kind) => sum + (isDepthEnemy(kind)?DEPTH_ENEMIES[kind].cost:THREAT_COST[kind]), 0), 0);
}

export const encounterBudget = (depth: number): number => 3+depth;

export function pickWeighted<T>(choices: readonly T[], weight: (choice: T)=>number, rng: SeededRng): T {
  const weights = choices.map(weight);
  let roll = rng.int(weights.reduce((sum, value) => sum+value, 0));
  for (const [i, value] of weights.entries()) {
    if (roll<value) return choices[i]!;
    roll -= value;
  }
  throw new Error('Invalid room weights');
}

export function selectEncounter(available: FirstRoom[], depth: number, rng: SeededRng): FirstRoom {
  const budget = encounterBudget(depth);
  const eligible = available.filter(room => encounterCost(room)<=budget);
  const next = pickWeighted(eligible, room => 1+Math.max(0,4-(budget-encounterCost(room))), rng);
  available.splice(available.indexOf(next),1);
  return next;
}
