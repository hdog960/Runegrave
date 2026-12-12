import type { FracturedHeroId } from '../run/fracturedHeroes.js';
import type { RelicDefinition } from './relicRegistry.js';
import { add, clear, gain, imbue, relic, rune, scale, silver } from './sagaRelics.js';

const crafted=(character:FracturedHeroId,...spec:Parameters<typeof relic>):RelicDefinition=>
  ({...relic(...spec),pools:['fractured-craft'],eligibility:{character,minGeneration:21}});
export const FRACTURED_RELICS:readonly RelicDefinition[]=[
  crafted('fractured-vargr','wyrd-skein','Wyrd Skein','forge','Soulbolts reach farther and seek enemies. Recover half a Heart after a fight.',
    {modifiers:[scale('range',1.34)],projectiles:[rune('homing')],hooks:[clear('heal',1)]},4),
  crafted('fractured-vargr','iron-braid','Iron Braid','forge','Gain a Bone Heart. Silver piles yield two more silver.',
    {hooks:[gain('bone',2),silver(2)],modifiers:[scale('knockback',1.14)]},4),
  crafted('fractured-vargr','thunder-braid','Thunder Braid','forge','Fast, heavier Soulbolts apply Lightning.',
    {modifiers:[scale('speed',1.25),add('damage',1.2)],infusions:[imbue('lightning')]},4),
  crafted('fractured-eira','banked-hearth','Banked Hearth','divine','The offered Mortal Heart fuels stronger Fire Soulbolts.',
    {modifiers:[add('damage',.85)],infusions:[imbue('fire')]},4),
  crafted('fractured-eira','hearth-debt','Hearth Debt','divine','Your second offering adds reach and a piercing shot.',
    {modifiers:[scale('range',1.22)],projectiles:[rune('pierce')]},4),
  crafted('fractured-vargr','vargrs-knot','Vargr’s Knot','forge','Your Fractured victory grants two silver on a combat clear.',
    {hooks:[clear('bonus-silver',2)]},4),
  crafted('fractured-eira','eiras-ember','Eira’s Ember','divine','Your Fractured victory grants one Spirit Heart at the start of a descent.',
    {hooks:[gain('spirit',2)]},4),
  crafted('fractured-skadi','skadis-needle','Skadi’s Needle','divine','Your Fractured victory grants Ice Soulbolts with increased reach.',
    {infusions:[imbue('ice')],modifiers:[scale('range',1.14)]},4),
  crafted('fractured-brynja','brynjas-rim','Brynja’s Rim','forge','Your Fractured victory grants a filled Bone Heart and stronger knockback.',
    {hooks:[gain('bone',2)],modifiers:[scale('knockback',1.21)]},4),
  crafted('fractured-hrafn','hrafns-omen','Hrafn’s Omen','divine','Your Fractured victory grants one silver and half a Spirit Heart after combat.',
    {hooks:[clear('bonus-silver',1),clear('spirit',1)]},4),
  crafted('fractured-sigrun','sigruns-spur','Sigrun’s Spur','divine','Your Fractured victory grants faster Spectral Soulbolts that seek enemies.',
    {projectiles:[rune('homing')],infusions:[imbue('spectral')],modifiers:[scale('speed',1.14)]},4),
  crafted('fractured-ulf','ulfs-clasp','Ulf’s Clasp','forge','Your Fractured victory grants a Cursed Heart and stronger Soulbolts.',
    {hooks:[gain('cursed',2)],modifiers:[add('damage',.42)]},4),
  crafted('fractured-nott','notts-lantern','Nótt’s Lantern','divine','Your Fractured victory grants a Knot Raven companion.',{familiar:'raven'},4)
];
