export const FINAL_FORM_GENERATION=45;
export const TRANSFORMATIONS={
  muspel:{name:'Child of Muspelheim',short:'MUSPEL FORM',required:3,
    description:'Moving through combat lays an ember wake that burns enemies.'},
  valkyrie:{name:'Valkyrie’s Ascension',short:'VALKYRIE FORM',required:3,
    description:'Flight passes over low chamber stones and keeps you above ember pads.'},
  norn:{name:'Weaver of the Norns',short:'NORN FORM',required:3,
    description:'Completing combat fully recharges your active relic.'},
  helbound:{name:'Helbound',short:'HELBOUND FORM',required:3,
    description:'Gain a Cursed Heart. Your Cursed retaliation reaches farther and hits harder.'},
  storm:{name:'Raven of the Storm',short:'STORM RAVEN FORM',required:3,
    description:'A Knot Raven joins you and marks enemies with Spectral strikes.'},
  rootkeeper:{name:'Rootkeeper',short:'ROOTKEEPER FORM',required:3,
    description:'Restore half a Heart after every fight. Root snares expire twice as fast.'},
  runic:{name:'Runic Construct',short:'RUNIC FORM',required:3,
    description:'Gain half a Bone Heart after each combat clear.'},
  allseeing:{name:'All-Seeing',short:'ALL-SEEING FORM',required:3,
    description:'See the floor’s connected chambers ahead. Soulbolts seek nearby enemies.'},
  frostblood:{name:'Frost-Blooded',short:'FROST-BLOODED FORM',required:3,
    description:'Ice traps slow you for half as long. Soulbolts carry Ice.'},
  gilded:{name:'Gilded Carapace',short:'GILDED FORM',required:3,
    description:'Gain half a Golden Heart after each combat clear.'},
  threadbearer:{name:'Threadbearer',short:'THREADBEARER FORM',required:3,
    description:'Receive half an Eternal Heart on entering the next campaign floor.'},
  ferryman:{name:'Gjöll Ferryman',short:'FERRYMAN FORM',required:3,
    description:'Collect one more silver per pickup. Soulbolts carry Spectral.'},
  oathkeeper:{name:'Oathkeeper',short:'OATHKEEPER FORM',required:3,
    description:'Gain half an Oath Heart after every combat clear.'},
  stormstride:{name:'Stormstride',short:'STORMSTRIDE FORM',required:3,
    description:'Move 14% faster. Soulbolts carry Lightning.'},
  thorncrown:{name:'Thorncrown',short:'THORNCROWN FORM',required:3,
    description:'A wound releases Poison into the enemies around you.'},
  ironchorus:{name:'Iron Chorus',short:'IRON CHORUS FORM',required:3,
    description:'Soulbolts gain one piercing hit and one ricochet.'},
  dawnward:{name:'Dawnward',short:'DAWNWARD FORM',required:3,
    description:'Gain half a Spirit Heart after every combat clear. Soulbolts apply Charm.'},
  hoardwright:{name:'Hoardwright',short:'HOARDWRIGHT FORM',required:3,
    description:'Paid relics cost two less silver. Open a chest to gain half a Golden Heart.'},
  moonstep:{name:'Moonstep',short:'MOONSTEP FORM',required:3,
    description:'Move 10% faster. Your Soulbolts seek foes after curving.'},
  furnaceheart:{name:'Furnace Heart',short:'FURNACE HEART FORM',required:3,
    description:'Soulbolts burst and carry Fire. Breaking scenery grants half a Spirit Heart.'}
} as const;
export const FINAL_FORMS:readonly string[]=['hoardwright','moonstep','furnaceheart'];
export type TransformationId=keyof typeof TRANSFORMATIONS;
export const TRANSFORMATION_IDS=Object.keys(TRANSFORMATIONS) as TransformationId[];
export const isTransformation=(value:unknown):value is TransformationId=>
  typeof value==='string'&&Object.hasOwn(TRANSFORMATIONS,value);

/** Tag membership is keyed by the canonical relic ID and does not alter its original effect. */
export const FORM_TAGS:Readonly<Record<string,readonly TransformationId[]>>={
  'ash-anchor':['muspel'],'ember-torque':['muspel'],'ember-lantern':['muspel'],'forge-chime':['muspel'],
  'ash-trident':['muspel'],'funeral-pyre':['muspel'],'brazen-pin':['muspel'],'hearth-ember':['muspel'],
  'storm-feather':['valkyrie'],'rime-compass':['valkyrie'],'opal-seal':['valkyrie'],'glimmer-horn':['valkyrie'],
  'skadis-whorl':['valkyrie'],'dawn-votive':['valkyrie'],'glazier-pin':['valkyrie'],'ravens-needle':['valkyrie'],
  'bright-skein':['norn'],'eir-thread':['norn'],'vow-shard':['norn'],
  'mourner-vow':['helbound'],'hel-thread':['helbound'],'deadwoven-sash':['helbound'],
  'river-toll':['storm'],'raven-hoard':['storm'],'glade-prism':['storm'],
  'elm-tendon':['rootkeeper'],'hearth-lintel':['rootkeeper'],'bog-needle':['rootkeeper'],'sunbead-veil':['rootkeeper'],
  'oath-briar':['rootkeeper'],'lantern-of-iron':['rootkeeper'],
  'brokkr-temper':['runic'],'bellows-nail':['runic'],'salt-buckle':['runic'],'iron-oathwheel':['runic'],
  'iron-ekke':['runic'],'iron-bees':['runic'],
  'mimirs-sight':['allseeing'],'oracle-stave':['allseeing'],'whisper-stone':['allseeing'],'fox-ferrule':['allseeing'],
  'prism-stem':['allseeing'],'wraith-hook':['allseeing'],
  'markets-double-eye':['hoardwright'],'blind-reeve-tally':['hoardwright'],'lost-mark-of-auction':['hoardwright'],
  'hearts-in-the-till':['hoardwright'],
  'wound-around-a-star':['moonstep'],'suns-turned-bridle':['moonstep'],'owl-eyes-around-yew':['moonstep'],
  'ring-of-stirring-ashes':['moonstep'],
  'clapper-of-red-rain':['furnaceheart'],'scorched-snowshoe':['furnaceheart'],'hanged-thorn-globe':['furnaceheart'],
  'returning-ember-seal':['furnaceheart']
};
