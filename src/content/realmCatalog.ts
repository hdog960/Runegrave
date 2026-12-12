import { assertUniqueIds, contentId } from '../core/ids.js';
export const REALM_NAMES={
  midgard:'Midgard',niflheim:'Niflheim',svartalfheim:'Svartalfheim',alfheim:'Alfheim',vanaheim:'Vanaheim',
  jotunheim:'Jötunheim',muspelheim:'Muspelheim',helheim:'Helheim',asgard:'Asgard'
} as const;
export const PLANNED_REALMS=Object.entries(REALM_NAMES).map(([slug,name])=>({id:contentId('realm',slug),name}));
assertUniqueIds(PLANNED_REALMS.map(realm => realm.id));

export const PLAYABLE_SIDE_REALMS={
  jotunheim:{name:REALM_NAMES.jotunheim,entry:'Climb into Jötunheim',
    description:'Cross the giant ruins, dodge falling stone, and lift the cairn gate.'},
  niflheim:{name:REALM_NAMES.niflheim,entry:'Descend into Niflheim',
    description:'Ice traps slow your movement. Defeat the guardian of the frozen halls.'},
  svartalfheim:{name:REALM_NAMES.svartalfheim,entry:'Descend into Svartalfheim',
    description:'Watch the presses and molten vents. A forge can temper your Soulbolts for silver.'},
  alfheim:{name:REALM_NAMES.alfheim,entry:'Enter Alfheim',
    description:'Sunblooms flare across the glades. Find the lightwell to restore Spirit protection.'},
  vanaheim:{name:REALM_NAMES.vanaheim,entry:'Enter Vanaheim',
    description:'The living roots snare unwary travelers. A grove shrine trades a bomb for Bone protection.'},
  muspelheim:{name:REALM_NAMES.muspelheim,entry:'Descend into Muspelheim',
    description:'Lava vents heat your armor. Move off their glowing mouths before you scald.'}
} as const;
export type PlayableRealmId=keyof typeof PLAYABLE_SIDE_REALMS;
export type FloorBiome=PlayableRealmId|'midgard'|'helheim'|'asgard'|'serpent';
export const isPlayableRealm=(value:unknown):value is PlayableRealmId=>
  typeof value==='string'&&Object.hasOwn(PLAYABLE_SIDE_REALMS,value);
