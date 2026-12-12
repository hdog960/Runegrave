import type { RelicDefinition } from './relicRegistry.js';
import { imbue, relic, rune } from './sagaRelics.js';

const exclusive=(...spec:Parameters<typeof relic>):RelicDefinition=>({...relic(...spec),pools:['hero-gear']});

export const STANDARD_HERO_RELICS:readonly RelicDefinition[]=[
  exclusive('lokk-glass','Lokk’s Looking Glass','forge','Soulbolts ricochet once.',{projectiles:[rune('bounce')]}),
  exclusive('astas-ember','Asta’s Ember','forge','Soulbolts apply Fire on impact.',{infusions:[imbue('fire')]}),
  exclusive('fen-fang','Fen’s Fang','forge','Soulbolts apply Bleed on impact.',{infusions:[imbue('bleed')]}),
  exclusive('hroths-pin','Hroth’s Pin','forge','Soulbolts apply Lightning on impact.',{infusions:[imbue('lightning')]})
];
