import type { RelicDefinition } from './relicRegistry.js';
import { LAST_FEATHER } from '../run/deeperOaths.js';
import { gain, relic } from './sagaRelics.js';

export const VALKYRIES_LAST_FEATHER:RelicDefinition={
  ...relic(LAST_FEATHER,'Valkyrie’s Last Feather','treasure',
    'Bind half a Spirit Heart. Return from one lethal hit with one Mortal Heart and four seconds of Spectral Soulbolts.',{hooks:[gain('spirit',1)]},4),
  pools:['deeper-oath-cache']
};
