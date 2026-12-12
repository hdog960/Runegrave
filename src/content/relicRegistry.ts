import { isFamiliar, type FamiliarId } from './familiars.js';
import { assertUniqueIds, contentId } from '../core/ids.js';
import type { CombatProfile } from '../combat/soulbolts.js';
import { ASHEN_RELICS } from './ashenRelics.js';
import { SOURCE_RELICS } from './sourceRelics.js';
import { isCharacter, type CharacterId } from './characters.js';
import { ELEMENTAL_RELICS } from './elementalRelics.js';
import { ELEMENT_RULES, isElement, type Infusion } from '../combat/elements.js';
import { PROJECTILE_LIMITS, isProjectileRule, type ProjectileModifier } from '../combat/projectileRules.js';
import { PROJECTILE_RELICS } from './projectileRelics.js';
import { FORM_TAGS, isTransformation, type TransformationId } from './transformations.js';
import { isChallenge, type ChallengeId } from './challenges.js';
import { CHALLENGE_RELICS } from './challengeRelics.js';
import { SAGA_RELICS } from './sagaRelics.js';
import { SPECIAL_RELICS } from './specialRelics.js';
import { HEL_RELICS, NASTROND_RELICS } from './helRelics.js';
import { ASGARD_RELICS } from './asgardRelics.js';
import { PATRON_RELICS } from './patronRelics.js';
import { RARE_ROOM_RELICS } from './rareRelics.js';
import { EXPANDED_RELICS } from './expandedRelics.js';
import { HOARD_RELICS } from './hoardRelics.js';
import { LAST_TRIALS, LAST_TRIAL_GENERATION } from './lastTrials.js';
import { LAST_SAGA_RELICS } from './lastSagaRelics.js';
import { FORGED_RELICS } from './forgedRelics.js';
import { FORGED_ACTIVES } from './forgedActives.js';
import { UNWRITTEN_RELICS } from './unwrittenRelics.js';
import { THREAD_RELICS } from './threadRelics.js';
import { CROWN_RELICS } from './crownRelics.js';
import { BROKEN_FATES_RELICS } from './brokenFatesRelics.js';
import { FRACTURED_RELICS } from './fracturedRelics.js';
import { DEEP_REALM_RELICS } from './deepRealmRelics.js';
import { REALITY_RELICS } from './realityRelics.js';
import { VALKYRIES_LAST_FEATHER } from './deeperOathRelics.js';
import { STANDARD_HERO_RELICS } from './standardHeroRelics.js';
import { SERPENT_RELICS } from './serpentRelics.js';
import { CELESTIAL_RELICS } from './celestialRelics.js';
import { JOTUN_RELICS } from './jotunRelics.js';
import { MUSPEL_RELICS } from './muspelRelics.js';
import { SYNERGY_RELICS } from './synergyRelics.js';

export type RelicId = string;
export const RELIC_ART_IDS = ['wyrd-fang','skald-drum','storm-feather','hugin-lens','ash-anchor','shieldroot','eir-thread','raven-hoard'] as const;
export type RelicArtId = typeof RELIC_ART_IDS[number];
export type RelicVisualMark = 'fang'|'rhythm'|'feather'|'lens'|'anchor'|'shield'|'thread'|'hoard';
const FIRST_FLOOR_POOLS = ['first-soul','rootvault','hoard'] as const;
export const RELIC_SOURCES = ['treasure','boss','shop','secret','divine','covenant','specialty','forge','light','growth','miniboss','gauntlet','wyrd'] as const;
export type RelicSource = typeof RELIC_SOURCES[number];
export const isRelicSource=(value:unknown):value is RelicSource=>typeof value==='string'&&RELIC_SOURCES.some(source=>source===value);
export const RELIC_POOLS = [...FIRST_FLOOR_POOLS,'deep-rootvault','deep-hoard','hel-chambers','hel-hoard',
  'causeway-chambers','throne-chambers','asgard-hoard','asgard-throne-hoard','asgard-shrine',
  'nastrond-chambers','nastrond-hoard','nastrond-covenant','divine-favor','jotunn-covenant','altar-offering','altar-oath-prize',
  'artifact-archive','wyrd-stock','reversed-runes','buried-spoils','veiled-stock','hero-gear',
  'muspel-chambers','muspel-hoard','muspel-shrine','jotun-chambers','jotun-hoard','jotun-shrine','jotun-gate','celestial-quest','serpent-chambers','serpent-hoard','serpent-heart-chambers','serpent-heart-hoard','deeper-oath-cache','reality-reward','fractured-craft','hoard-trade','hoard-prize','crown-chambers','crown-hoard','thread-artifact','thread-chambers','thread-hoard','ending',...RELIC_SOURCES] as const;
const RELIC_FORMS = ['torque','compass','knife','skein','spur','lantern','pendant','spindle','pin','brooch','crown','bell'] as const;
export type RelicInk = Readonly<{form:typeof RELIC_FORMS[number];color:string;inlay?:number}>;
export type RelicPool = typeof RELIC_POOLS[number];
export const RARITY_WEIGHTS = {common:8,uncommon:4,rare:2} as const;
export type RelicRarity = keyof typeof RARITY_WEIGHTS;
export const COMBAT_STATS = ['damage','cooldown','speed','range','knockback'] as const satisfies readonly (keyof CombatProfile)[];
export type CombatModifier = Readonly<{stat:keyof CombatProfile;operation:'add'|'multiply';value:number}>;
export type RelicHook =
  | Readonly<{event:'acquire';effect:'heal'|'add-container'|'spirit'|'cursed'|'bone'|'bonus-silver';amount:number}>
  | Readonly<{event:'room-clear';effect:'heal'|'spirit'|'cursed'|'bonus-silver';amount:number}>
  | Readonly<{event:'prop-break'|'chest-open'|'purchase'|'guardian-clear'|'clean-clear';effect:'heal'|'spirit'|'cursed'|'bone'|'bonus-silver'|'golden'|'rot'|'oath'|'eternal';amount:number}>
  | Readonly<{event:'collect-silver';effect:'bonus-silver';amount:number}>;
export type RelicDefinition = Readonly<{
  id:RelicId;name:string;rune:string;description:string;quality:number;rarity:RelicRarity;
  pools:readonly RelicPool[];
  visuals:Readonly<{crest:RelicArtId;mark?:RelicVisualMark;pedestal:string;custom?:RelicInk}>;
  modifiers:readonly CombatModifier[];
  hooks:readonly RelicHook[];
  infusions?:readonly Infusion[];
  projectiles?:readonly ProjectileModifier[];
  forms?:readonly TransformationId[];
  familiar?:FamiliarId;
  economy?:Readonly<{fortune?:number;discount?:number}>;
  eligibility?:Readonly<{minFloor?:number;minGeneration?:number;wyrdDonated?:number;character?:CharacterId;veteran?:boolean;exclusiveGroup?:string;challenge?:ChallengeId;lateTrial?:Readonly<{id:ChallengeId;generation:number}>}>;
}>;

export type ActiveRelicEffect = Readonly<
  {kind:'ward';units:number}
  | {kind:'shock';damage:number;radius:number;infusion?:Infusion;followup?:Infusion}
  | {kind:'pack';amount:number}
  | {kind:'ritual';cost:number;healing:number}>;
export type ActiveRelicDefinition = Readonly<{
  id:RelicId; name:string; rune:string; description:string; color:string; cost:number; minGeneration?:number; effect:ActiveRelicEffect;
}>;

const eventRewards=['heal','spirit','cursed','bone','bonus-silver','golden','rot','oath','eternal'] as const;
const hookEffects = {
  acquire:['heal','add-container','spirit','cursed','bone','bonus-silver'],
  'room-clear':['heal','spirit','cursed','bonus-silver'], 'collect-silver':['bonus-silver'],
  'prop-break':eventRewards,'chest-open':eventRewards,'purchase':eventRewards,'guardian-clear':eventRewards,'clean-clear':eventRewards
} as const;
const visualMarks:readonly RelicVisualMark[] = ['fang','rhythm','feather','lens','anchor','shield','thread','hoard'];
const text = (value:unknown) => typeof value==='string'&&Boolean(value.trim());

export function createRelicRegistry(definitions:readonly RelicDefinition[],actives:readonly ActiveRelicDefinition[]=[]) {
  const ids=[...definitions,...actives].map(definition=>{
    if(!text(definition.id))throw new Error('Missing relic ID');
    return contentId('relic',definition.id);
  });
  assertUniqueIds(ids);
  const items=Object.freeze(definitions.map(definition=>{
    const {id,name,rune,description,quality,rarity,pools,visuals,modifiers,hooks,eligibility,infusions,projectiles,forms,familiar,economy}=definition;
    if(![name,rune,description,visuals?.pedestal].every(text)||!RELIC_ART_IDS.includes(visuals.crest)||
      (visuals.custom?(!RELIC_FORMS.includes(visuals.custom.form)||!/^#[0-9a-f]{6}$/i.test(visuals.custom.color)||
        (visuals.custom.inlay!==undefined&&(!Number.isSafeInteger(visuals.custom.inlay)||visuals.custom.inlay<1||visuals.custom.inlay>127))):
        (!visuals.mark||!visualMarks.includes(visuals.mark)))){
      throw new Error(`Missing text or artwork for relic ${id}`);
    }
    if(!Number.isInteger(quality)||quality<0||quality>4||!Object.hasOwn(RARITY_WEIGHTS,rarity)||
      !pools.length||new Set(pools).size!==pools.length||pools.some(pool=>!RELIC_POOLS.includes(pool))){
      throw new Error(`Invalid quality, rarity or pool for relic ${id}`);
    }
    if(!modifiers.length&&!hooks.length&&!infusions?.length&&!projectiles?.length&&!familiar&&!economy)throw new Error(`Relic ${id} has no effect`);
    if(economy&&(!Object.keys(economy).length||Object.entries(economy).some(([key,value])=>
      !['fortune','discount'].includes(key)||!Number.isSafeInteger(value)||value<1||value>4)))throw new Error(`Invalid economy on relic ${id}`);
    if(familiar!==undefined&&!isFamiliar(familiar))throw new Error(`Invalid familiar on relic ${id}`);
    if(infusions&&(new Set(infusions.map(infusion=>infusion.element)).size!==infusions.length||
      infusions.some(infusion=>!isElement(infusion.element)||!Number.isSafeInteger(infusion.stacks)||
        infusion.stacks<1||infusion.stacks>ELEMENT_RULES[infusion.element].cap)))throw new Error(`Invalid infusion on relic ${id}`);
    if(projectiles&&(new Set(projectiles.map(rule=>rule.kind)).size!==projectiles.length||
      projectiles.some(rule=>!isProjectileRule(rule.kind)||!Number.isSafeInteger(rule.amount)||
        rule.amount<1||rule.amount>PROJECTILE_LIMITS[rule.kind])))throw new Error(`Invalid projectile rule on relic ${id}`);
    if(forms&&(new Set(forms).size!==forms.length||forms.some(form=>!isTransformation(form)))){
      throw new Error(`Invalid transformation tag on relic ${id}`);
    }
    if(eligibility&&((eligibility.minFloor!==undefined&&(!Number.isInteger(eligibility.minFloor)||eligibility.minFloor<1||eligibility.minFloor>10))||
      (eligibility.minGeneration!==undefined&&(!Number.isSafeInteger(eligibility.minGeneration)||eligibility.minGeneration<1))||
      (eligibility.wyrdDonated!==undefined&&![10,20,30].includes(eligibility.wyrdDonated))||
      (eligibility.character!==undefined&&!isCharacter(eligibility.character))||
      (eligibility.challenge!==undefined&&!isChallenge(eligibility.challenge))||
      (eligibility.lateTrial!==undefined&&(!isChallenge(eligibility.lateTrial.id)||
        !Number.isSafeInteger(eligibility.lateTrial.generation)||eligibility.lateTrial.generation<1))||
      (eligibility.veteran!==undefined&&typeof eligibility.veteran!=='boolean')||
      (eligibility.exclusiveGroup!==undefined&&!/^[a-z][a-z0-9-]+$/.test(eligibility.exclusiveGroup)))){
      throw new Error(`Invalid eligibility for relic ${id}`);
    }
    for(const modifier of modifiers){
      if(!COMBAT_STATS.includes(modifier.stat)||!Number.isFinite(modifier.value)||
        (modifier.operation!=='add'&&modifier.operation!=='multiply')||
        (modifier.operation==='multiply'&&modifier.value<=0))throw new Error(`Invalid modifier on relic ${id}`);
    }
    for(const hook of hooks){
      if(!Object.hasOwn(hookEffects,hook.event)||!(hookEffects[hook.event] as readonly string[]).includes(hook.effect)||
        !Number.isSafeInteger(hook.amount)||hook.amount<1||hook.amount>100)throw new Error(`Invalid event effect on relic ${id}`);
    }
    return Object.freeze({...definition,pools:Object.freeze([...pools]),
      visuals:Object.freeze({...visuals,custom:visuals.custom&&Object.freeze({...visuals.custom})}),
      eligibility:eligibility&&Object.freeze({...eligibility}),
      ...(economy?{economy:Object.freeze({...economy})}:{}),
      infusions:infusions&&Object.freeze(infusions.map(infusion=>Object.freeze({...infusion}))),
      projectiles:projectiles&&Object.freeze(projectiles.map(rule=>Object.freeze({...rule}))),
      forms:forms&&Object.freeze([...forms]),
      modifiers:Object.freeze(modifiers.map(modifier=>Object.freeze({...modifier}))),
      hooks:Object.freeze(hooks.map(hook=>Object.freeze({...hook}))) });
  }));
  const byId=new Map(items.map(item=>[item.id,item]));
  const pools=new Map(RELIC_POOLS.map(pool=>[pool,Object.freeze(items.filter(item=>item.pools.includes(pool)))]));
  function requireRelic(id:RelicId):RelicDefinition {
    const item=byId.get(id);
    if(!item)throw new Error(`Unknown relic: ${id}`);
    return item;
  }
  const activeItems=Object.freeze(actives.map(item=>{
    const {id,name,rune,description,color,cost,effect}=item;
    if(![name,rune,description].every(text)||!/^#[0-9a-f]{6}$/i.test(color)||!Number.isSafeInteger(cost)||cost<1||cost>12){
      throw new Error(`Invalid active relic metadata for ${id}`);
    }
    const amount=(value:number,max:number)=>Number.isSafeInteger(value)&&value>=1&&value<=max;
    const validInfusion=(infusion:Infusion|undefined)=>!infusion||isElement(infusion.element)&&amount(infusion.stacks,ELEMENT_RULES[infusion.element].cap);
    const valid=effect.kind==='ward'?amount(effect.units,8):
      effect.kind==='pack'?amount(effect.amount,3):
      effect.kind==='ritual'?amount(effect.cost,10)&&amount(effect.healing,4):
      effect.kind==='shock'&&amount(effect.damage,100)&&Number.isFinite(effect.radius)&&effect.radius>=16&&effect.radius<=200&&
      validInfusion(effect.infusion)&&validInfusion(effect.followup);
    if(!valid||item.minGeneration!==undefined&&!amount(item.minGeneration,10_000))throw new Error(`Invalid active relic effect for ${id}`);
    return Object.freeze({...item,effect:Object.freeze({...effect})});
  }));
  const activeById=new Map(activeItems.map(item=>[item.id,item]));
  function requireActive(id:RelicId):ActiveRelicDefinition {
    const item=activeById.get(id);
    if(!item)throw new Error(`Unknown active relic: ${id}`);
    return item;
  }
  return Object.freeze({items,activeItems,get:(id:RelicId)=>byId.get(id),require:requireRelic,requireActive,
    forPool:(pool:RelicPool)=>pools.get(pool)??[]});
}
export type RelicRegistry = ReturnType<typeof createRelicRegistry>;

const trialTrophies=new Map<string,ChallengeId>(Object.entries(LAST_TRIALS).map(([id,trial])=>[trial.rewardRelic,id as ChallengeId]));
const lastTrialRelics=LAST_SAGA_RELICS.map<RelicDefinition>(item=>{
  const id=trialTrophies.get(item.id);
  return id?{...item,pools:[...new Set([...item.pools,'specialty' as const])],
    eligibility:{...item.eligibility,lateTrial:{id,generation:LAST_TRIAL_GENERATION}}}:item;
});

const PASSIVE_RELICS:readonly RelicDefinition[] = [
  {id:'wyrd-fang',name:'Wyrd Fang',rune:'ᚦ',description:'+1 Soulbolt damage',quality:2,rarity:'common',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'wyrd-fang',mark:'fang',pedestal:'DMG +1'},modifiers:[{stat:'damage',operation:'add',value:1}],hooks:[]},
  {id:'skald-drum',name:'Skald Drum',rune:'ᚱ',description:'20% faster Soulbolt cadence',quality:2,rarity:'common',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'skald-drum',mark:'rhythm',pedestal:'FIRE +20%'},modifiers:[{stat:'cooldown',operation:'multiply',value:.8}],hooks:[]},
  {id:'storm-feather',name:'Storm Feather',rune:'ᛊ',description:'25% faster Soulbolts',quality:2,rarity:'common',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'storm-feather',mark:'feather',pedestal:'BOLT +25%'},modifiers:[{stat:'speed',operation:'multiply',value:1.25}],hooks:[]},
  {id:'hugin-lens',name:'Hugin Lens',rune:'ᛟ',description:'30% longer Soulbolt reach',quality:2,rarity:'common',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'hugin-lens',mark:'lens',pedestal:'REACH +30%'},modifiers:[{stat:'range',operation:'multiply',value:1.3}],hooks:[]},
  {id:'ash-anchor',name:'Ash Anchor',rune:'ᛉ',description:'70% stronger knockback',quality:2,rarity:'uncommon',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'ash-anchor',mark:'anchor',pedestal:'PUSH +70%'},modifiers:[{stat:'knockback',operation:'multiply',value:1.7}],hooks:[]},
  {id:'shieldroot',name:'Shieldroot Bark',rune:'ᛒ',description:'+1 Mortal Heart container',quality:3,rarity:'rare',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'shieldroot',mark:'shield',pedestal:'HEART +1'},modifiers:[],hooks:[{event:'acquire',effect:'add-container',amount:1}]},
  {id:'eir-thread',name:'Eir’s Thread',rune:'ᛖ',description:'Heal half a Heart on room clear',quality:3,rarity:'uncommon',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'eir-thread',mark:'thread',pedestal:'ROOM HEAL'},modifiers:[],hooks:[{event:'acquire',effect:'heal',amount:1},{event:'room-clear',effect:'heal',amount:1}]},
  {id:'raven-hoard',name:'Raven Hoard',rune:'ᚠ',description:'+3 silver on each silver pickup',quality:3,rarity:'uncommon',pools:FIRST_FLOOR_POOLS,
    visuals:{crest:'raven-hoard',mark:'hoard',pedestal:'SILVER +3'},modifiers:[],hooks:[{event:'collect-silver',effect:'bonus-silver',amount:3}]},
  ...ASHEN_RELICS,
  ...SOURCE_RELICS,
  ...ELEMENTAL_RELICS,
  ...PROJECTILE_RELICS,
  ...CHALLENGE_RELICS,
  ...SYNERGY_RELICS,
  ...HEL_RELICS,
  ...NASTROND_RELICS,
  ...ASGARD_RELICS,
  ...PATRON_RELICS,
  ...RARE_ROOM_RELICS,
  ...EXPANDED_RELICS,
  ...MUSPEL_RELICS,
  ...JOTUN_RELICS,
  ...CELESTIAL_RELICS,
  ...SERPENT_RELICS,
  ...STANDARD_HERO_RELICS,
  VALKYRIES_LAST_FEATHER,
  ...REALITY_RELICS,
  ...DEEP_REALM_RELICS,
  ...FRACTURED_RELICS,
  ...HOARD_RELICS,
  ...BROKEN_FATES_RELICS,
  ...CROWN_RELICS,
  ...THREAD_RELICS,
  ...UNWRITTEN_RELICS,
  ...FORGED_RELICS,
  ...lastTrialRelics,
  ...SPECIAL_RELICS,
  ...SAGA_RELICS,
  {id:'dwarf-forged-edge',name:'Dwarf-Forged Edge',rune:'ᛏ',description:'Temper your Soulbolts for higher damage and one extra pierce.',
    quality:3,rarity:'uncommon',pools:['forge'],visuals:{crest:'wyrd-fang',pedestal:'DMG +1 · PIERCE',custom:{form:'knife',color:'#dce0cd'}},
    modifiers:[{stat:'damage',operation:'add',value:1}],projectiles:[{kind:'pierce',amount:1}],hooks:[]},
  {id:'quenched-rivet',name:'Quenched Rivet',rune:'ᚲ',description:'Quench your shots for longer reach and Fire damage.',
    quality:3,rarity:'uncommon',pools:['forge'],visuals:{crest:'wyrd-fang',pedestal:'FIRE · LONGER SHOTS',custom:{form:'brooch',color:'#eba17b'}},
    modifiers:[{stat:'range',operation:'multiply',value:1.16}],infusions:[{element:'fire',stacks:1}],hooks:[]},
  {id:'glade-prism',name:'Glade Prism',rune:'ᛊ',description:'Your light splits on impact and chains lightning to nearby foes.',
    quality:3,rarity:'uncommon',pools:['light'],visuals:{crest:'wyrd-fang',pedestal:'SPLIT · LIGHTNING',custom:{form:'compass',color:'#f0dc9c'}},
    modifiers:[],projectiles:[{kind:'split',amount:1}],infusions:[{element:'lightning',stacks:1}],hooks:[]},
  {id:'heartwood-acorn',name:'Heartwood Acorn',rune:'ᛒ',description:'Grow Bone protection now and heal after combat clears.',
    quality:3,rarity:'uncommon',pools:['growth'],visuals:{crest:'wyrd-fang',pedestal:'BONE · ROOM HEAL',custom:{form:'pendant',color:'#c4d3a5'}},
    modifiers:[],hooks:[{event:'acquire',effect:'bone',amount:2},{event:'room-clear',effect:'heal',amount:1}]}
];
export const RELIC_REGISTRY = createRelicRegistry(PASSIVE_RELICS.map(relic=>({...relic,forms:relic.forms??FORM_TAGS[relic.id]})), [
  {id:'ward-knot',name:'Ward Knot',rune:'ᛉ',description:'Gain one Spirit Heart',color:'#8dd8d7',cost:2,
    effect:{kind:'ward',units:2}},
  {id:'thunder-stone',name:'Thunder Stone',rune:'ᚦ',description:'Blast nearby enemies with a lightning pulse',color:'#e7c383',cost:3,
    effect:{kind:'shock',damage:4,radius:110}},
  ...FORGED_ACTIVES
]);
