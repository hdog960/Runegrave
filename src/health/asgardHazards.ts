import { placePulsePads } from './frost.js';
import type { EmberPad } from './emberTrial.js';
import type { CollisionWorld, Vec2 } from '../physics/world.js';

export function skySealFlags(seconds: number, offset: number): Pick<EmberPad, 'warning' | 'active'> {
  const cycle = 4.1;
  const phase = ((seconds + offset) % cycle + cycle) % cycle;
  const firstStrike = phase >= 1.34 && phase < 1.59;
  const secondStrike = phase >= 2.25 && phase < 2.5;
  return { active: firstStrike || secondStrike, warning: phase >= .57 && phase < 2.5 && !firstStrike && !secondStrike };
}

export function placeSkySeals(world: CollisionWorld, reserved: readonly Vec2[], throne: boolean): EmberPad[] {
  return placePulsePads(world, reserved, throne ? [.28, .52, .72] : [.38, .67], 15, 'sky-seal');
}
