import type { RelicDefinition, RelicPool } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';

const inJotun=(pool:RelicPool,...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),pools:[pool]});
export const JOTUN_RELICS:readonly RelicDefinition[]=[
  inJotun('jotun-gate','cairn-counterweight','Cairn Counterweight','treasure',
    'A filled Bone Heart balances heavy Soulbolts. Bolts shove foes farther and ricochet once.',
    {hooks:[gain('bone',2)],modifiers:[add('damage',.75),scale('knockback',1.5)],projectiles:[rune('bounce')]},4),
  inJotun('jotun-chambers','ledge-marker','Ledge Marker','secret','Draw distant shots toward enemies and push them back farther.',
    {projectiles:[rune('homing')],modifiers:[scale('knockback',1.33)]}),
  inJotun('jotun-chambers','pack-sling','Pack Sling','forge','Fast Soulbolts return carrying Poison.',
    {projectiles:[rune('return')],infusions:[imbue('poison')],modifiers:[scale('speed',1.14)]}),
  inJotun('jotun-chambers','rift-braids','Rift Braids','forge','Soulbolts split and slow enemies with Frost.',
    {projectiles:[rune('split')],infusions:[imbue('ice')]}),
  inJotun('jotun-chambers','scree-nail','Scree Nail','forge','Heavy piercing Soulbolts have a shorter range.',
    {projectiles:[rune('pierce')],modifiers:[add('damage',.75),scale('range',.88)]}),
  inJotun('jotun-chambers','troll-cairn','Troll Cairn','treasure','Gain a filled Bone Heart and heal half a Heart after combat.',
    {hooks:[gain('bone',2),clear('heal',1)]}),
  inJotun('jotun-chambers','worn-plumb','Worn Plumb','forge','Tight multishot travels farther and builds Spectral.',
    {projectiles:[rune('multishot')],infusions:[imbue('spectral')],modifiers:[scale('range',1.17)]}),
  inJotun('jotun-hoard','ridge-chart','Ridge Chart','treasure','Gain a Spirit Heart. Seeking bolts apply Lightning and Frost.',
    {hooks:[gain('spirit',2)],projectiles:[rune('homing')],infusions:[imbue('lightning'),imbue('ice')]},4),
  inJotun('jotun-hoard','unbroken-winch','Unbroken Winch','treasure','Charge shots to pierce enemies with powerful bolts.',
    {projectiles:[rune('charge'),rune('pierce',2)],modifiers:[add('damage',.95)]},4),
  inJotun('jotun-shrine','mantle-knot','Mantle Knot','divine','Recover half a Heart on clearing combat. Soulbolts reach farther.',
    {hooks:[clear('heal',1)],modifiers:[scale('range',1.14)]}),
  inJotun('jotun-shrine','matrons-token','Matron’s Token','divine','Soulbolts ricochet and apply Frost. Clearing the room earns silver.',
    {hooks:[clear('bonus-silver',2)],infusions:[imbue('ice')],projectiles:[rune('bounce')]})
];
