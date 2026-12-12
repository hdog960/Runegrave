import type { BossId } from '../content/bossCatalog.js';
import type { PlayableRealmId } from '../content/realmCatalog.js';
import type { CampaignChapter } from './routeGraph.js';

export const FINAL_REALM_GUARDIANS={
  niflheim:'white-river-jarl',
  svartalfheim:'hammer-of-the-deep',
  alfheim:'midsummer-queen',
  vanaheim:'antlers-in-the-weir',
  muspelheim:'surturs-kindling-rite',
  jotunheim:'stone-hewn-jotunn'
} as const satisfies Record<PlayableRealmId,BossId>;

export const FINAL_CHAPTER_GUARDIANS:Readonly<Partial<Record<CampaignChapter,BossId>>>={
  rootvault:'cedar-hinge',
  'ashen-vault':'furnace-widow',
  'frost-crossing':'shrouded-iceherd',
  'halls-of-hel':'hall-warden-of-wax',
  'shattered-causeway':'sky-altar-witness',
  valaskjalf:'silver-eye-valkyrie',
  'nastrond-shore':'lantern-at-the-ferry',
  'serpent-gullet':'gullet-glassback',
  'serpent-heart':'crown-of-a-thousand-scales'
};
