import type { RelicDefinition } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';

const woven=(...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),pools:['reality-reward']});
export const REALITY_RELICS:readonly RelicDefinition[]=[
  woven('recast-scale','Recast Scale','forge','Gain a filled Bone Heart. Faster Soulbolts pierce.',
    {hooks:[gain('bone',2)],modifiers:[scale('speed',1.14)],projectiles:[rune('pierce')]}),
  woven('parallax-wheel','Parallax Wheel','forge','Soulbolts return and leave a Spectral trace.',
    {projectiles:[rune('return')],infusions:[imbue('spectral')]}),
  woven('trimmed-strand','Trimmed Strand','forge','Gain a Spirit Heart. A short light beam strikes quickly.',
    {hooks:[gain('spirit',2)],projectiles:[rune('beam')],modifiers:[scale('range',.92),scale('cooldown',.94)]}),
  woven('revised-knot','Revised Knot','forge','Ricocheting Soulbolts build Poison. Combat clears earn silver.',
    {hooks:[clear('bonus-silver',2)],projectiles:[rune('bounce')],infusions:[imbue('poison')]}),
  woven('repeat-tally','Repeat Tally','forge','Seeking bolts reach farther and carry Lightning.',
    {projectiles:[rune('homing')],infusions:[imbue('lightning')],modifiers:[scale('range',1.19)]}),
  woven('new-leaf','New Leaf','forge','Heal half a Heart on a clear. Heavier Soulbolts split on impact.',
    {hooks:[clear('heal',1)],modifiers:[add('damage',.65)],projectiles:[rune('split')]}),
  woven('other-answer','Other Answer','forge','Charge shots to pierce through foes and apply Ice.',
    {projectiles:[rune('charge'),rune('pierce')],infusions:[imbue('ice')]}),
  woven('weavers-sign','Weaver’s Sign','forge','Gain a Cursed Heart. Quick multishot applies Fire.',
    {hooks:[gain('cursed',2)],projectiles:[rune('multishot')],infusions:[imbue('fire')],modifiers:[scale('cooldown',.95)]})
];
