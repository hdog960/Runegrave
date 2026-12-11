import { assertUniqueIds, contentId } from '../core/ids.js';
/** Design metadata only: NONE of these realms is implemented as a playable floor at v0.01. */
export const PLANNED_REALMS = [
  { id: contentId('realm','midgard'), name: 'Midgard' },
  { id: contentId('realm','niflheim'), name: 'Niflheim' },
  { id: contentId('realm','svartalfheim'), name: 'Svartalfheim' },
  { id: contentId('realm','alfheim'), name: 'Alfheim' },
  { id: contentId('realm','vanaheim'), name: 'Vanaheim' },
  { id: contentId('realm','jotunheim'), name: 'Jötunheim' },
  { id: contentId('realm','muspelheim'), name: 'Muspelheim' },
  { id: contentId('realm','helheim'), name: 'Helheim' },
  { id: contentId('realm','asgard'), name: 'Asgard' }
] as const;
assertUniqueIds(PLANNED_REALMS.map(realm => realm.id));

export const PLAYABLE_SIDE_REALMS={
  niflheim:{name:'Niflheim',entry:'Descend into Niflheim',
    description:'Ice traps slow your movement. Defeat the guardian of the frozen halls.'},
  svartalfheim:{name:'Svartalfheim',entry:'Descend into Svartalfheim',
    description:'Watch the presses and molten vents. A forge can temper your Soulbolts for silver.'},
  alfheim:{name:'Alfheim',entry:'Enter Alfheim',
    description:'Sunblooms flare across the glades. Find the lightwell to restore Spirit protection.'},
  vanaheim:{name:'Vanaheim',entry:'Enter Vanaheim',
    description:'The living roots snare unwary travelers. A grove shrine trades a bomb for Bone protection.'}
} as const;
export type PlayableRealmId=keyof typeof PLAYABLE_SIDE_REALMS;
export const isPlayableRealm=(value:unknown):value is PlayableRealmId=>
  typeof value==='string'&&Object.hasOwn(PLAYABLE_SIDE_REALMS,value);
