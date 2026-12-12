import type { RelicDefinition, RelicPool } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';

const ware=(pool:RelicPool,...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),pools:[pool]});
export const HOARD_RELICS:readonly RelicDefinition[]=[
  ware('hoard-trade','hoard-chain','Hoard Chain','shop','Bolt damage rises and each combat clear pays two extra silver.',
    {modifiers:[add('damage',.5)],hooks:[clear('bonus-silver',2)]}),
  ware('hoard-trade','waxed-lamplight','Waxed Lamplight','shop','Gain a Spirit Heart and fire more often.',
    {hooks:[gain('spirit',2)],modifiers:[scale('cooldown',.91)]}),
  ware('hoard-trade','coffer-pin','Coffer Pin','shop','A piercing shot applies Bleed.',
    {projectiles:[rune('pierce')],infusions:[imbue('bleed')]}),
  ware('hoard-prize','wyrd-bracer','Wyrd Bracer','gauntlet','Restores half a Heart on a clear and gives your Soulbolts longer reach.',
    {hooks:[clear('heal',1)],modifiers:[scale('range',1.12)]}),
  ware('hoard-prize','high-toll-link','High Toll Link','gauntlet','Gain a Bone Heart and a returning Soulbolt.',
    {hooks:[gain('bone',2)],projectiles:[rune('return')]}),
  {...relic('fafnirs-scale','Fáfnir’s Scale','specialty','A Trophy from the Hoard Trials. Faster Soulbolts apply Fire.',
    {modifiers:[scale('speed',1.16)],infusions:[imbue('fire')]}),eligibility:{challenge:'hoard-trials',minGeneration:27}},
  {...relic('forsaken-claw','Forsaken Claw','specialty','Forsaken Hoard trophy. Piercing bolts apply stronger Fire.',
    {projectiles:[rune('pierce')],infusions:[imbue('fire',2)]}),eligibility:{challenge:'forsaken-hoard',minGeneration:28}},
  {...relic('well-obol','Well Obol','specialty','After a combat clear, take one silver and half a Spirit Heart.',
    {hooks:[clear('bonus-silver',1),clear('spirit',1)]}),eligibility:{wyrdDonated:10,minGeneration:28}},
  {...relic('wyrd-ferrule','Wyrd Ferrule','specialty','Returning Soulbolts fly faster and apply Spectral.',
    {projectiles:[rune('return')],infusions:[imbue('spectral')],modifiers:[scale('speed',1.18)]}),eligibility:{wyrdDonated:20,minGeneration:28}},
  {...relic('deep-well-knot','Deep Well Knot','specialty','Gain a filled Bone Heart. Soulbolts split and seek enemies.',
    {hooks:[gain('bone',2)],projectiles:[rune('split'),rune('homing')]},4),eligibility:{wyrdDonated:30,minGeneration:28}}
];
