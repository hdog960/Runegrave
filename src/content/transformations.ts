export const TRANSFORMATIONS={
  muspel:{name:'Child of Muspelheim',short:'MUSPEL FORM',required:3,
    description:'Moving through combat lays an ember wake that burns enemies.'},
  valkyrie:{name:'Valkyrie’s Ascension',short:'VALKYRIE FORM',required:3,
    description:'Flight passes over low chamber stones and keeps you above ember pads.'}
} as const;
export type TransformationId=keyof typeof TRANSFORMATIONS;
export const TRANSFORMATION_IDS=Object.keys(TRANSFORMATIONS) as TransformationId[];
export const isTransformation=(value:unknown):value is TransformationId=>
  typeof value==='string'&&Object.hasOwn(TRANSFORMATIONS,value);

/** Tag membership is keyed by the canonical relic ID and does not alter its original effect. */
export const FORM_TAGS:Readonly<Record<string,readonly TransformationId[]>>={
  'ash-anchor':['muspel'],'ember-torque':['muspel'],'ember-lantern':['muspel'],'forge-chime':['muspel'],
  'ash-trident':['muspel'],'funeral-pyre':['muspel'],'brazen-pin':['muspel'],'hearth-ember':['muspel'],
  'storm-feather':['valkyrie'],'rime-compass':['valkyrie'],'opal-seal':['valkyrie'],'glimmer-horn':['valkyrie'],
  'skadis-whorl':['valkyrie'],'dawn-votive':['valkyrie'],'glazier-pin':['valkyrie'],'ravens-needle':['valkyrie']
};
