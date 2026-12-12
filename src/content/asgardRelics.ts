import type { RelicDefinition, RelicInk, RelicPool } from './relicRegistry.js';

type Inscription = readonly [id: string, name: string, rune: string, form: RelicInk['form'], color: string];
type Effects = Pick<RelicDefinition, 'description'> & Partial<Pick<RelicDefinition, 'hooks' | 'modifiers' | 'projectiles' | 'infusions'>>;

function forge(pool: RelicPool, quality: number, [id, name, rune, form, color]: Inscription, effects: Effects): RelicDefinition {
  return {
    id, name, rune, quality, rarity: quality >= 4 ? 'rare' : quality === 3 ? 'uncommon' : 'common',
    pools: [pool], visuals: { crest: 'shieldroot', pedestal: effects.description, custom: { form, color } },
    hooks: [], modifiers: [], ...effects
  };
}

export const ASGARD_RELICS: readonly RelicDefinition[] = [
  forge('causeway-chambers', 2, ['keeper-brace', 'Keeper’s Brace', 'ᛉ', 'torque', '#e3c58f'], {
    description: 'Gain a filled Bone Heart and deliver stronger knockback.',
    hooks: [{ event: 'acquire', effect: 'bone', amount: 2 }],
    modifiers: [{ stat: 'knockback', operation: 'multiply', value: 1.22 }]
  }),
  forge('causeway-chambers', 3, ['shattered-spur', 'Shattered Spur', 'ᚱ', 'spur', '#d5b9a7'], {
    description: 'Fast Soulbolts can strike another foe behind their first target.',
    projectiles: [{ kind: 'pierce', amount: 1 }], modifiers: [{ stat: 'speed', operation: 'multiply', value: 1.15 }]
  }),
  forge('causeway-chambers', 2, ['sunward-skein', 'Sunward Skein', 'ᛊ', 'skein', '#ebbd79'], {
    description: 'Soulbolts kindle foes. Recover half a Heart after a chamber clear.',
    infusions: [{ element: 'fire', stacks: 1 }], hooks: [{ event: 'room-clear', effect: 'heal', amount: 1 }]
  }),
  forge('causeway-chambers', 2, ['fallen-arch-pin', 'Fallen Arch Pin', 'ᚺ', 'pin', '#bbadce'], {
    description: 'Bind one Spirit Heart and shoot 10% farther.',
    hooks: [{ event: 'acquire', effect: 'spirit', amount: 2 }], modifiers: [{ stat: 'range', operation: 'multiply', value: 1.1 }]
  }),
  forge('causeway-chambers', 3, ['bridgekeepers-compass', 'Bridgekeeper’s Compass', 'ᛏ', 'compass', '#cbc1a1'], {
    description: 'Soulbolts home in and travel farther, with less knockback.',
    projectiles: [{ kind: 'homing', amount: 1 }], modifiers: [
      { stat: 'range', operation: 'multiply', value: 1.18 }, { stat: 'knockback', operation: 'multiply', value: .75 }
    ]
  }),
  forge('causeway-chambers', 2, ['tax-of-the-span', 'Tax of the Span', 'ᚠ', 'pendant', '#d8ad77'], {
    description: 'Each fight pays two extra silver. Soulbolts deal one more damage.',
    hooks: [{ event: 'room-clear', effect: 'bonus-silver', amount: 2 }], modifiers: [{ stat: 'damage', operation: 'add', value: 1 }]
  }),
  forge('causeway-chambers', 3, ['valkyrie-splinter', 'Valkyrie Splinter', 'ᚲ', 'knife', '#d6c6e3'], {
    description: 'Bolts inflict Bleed and split when they land.',
    projectiles: [{ kind: 'split', amount: 1 }], infusions: [{ element: 'bleed', stacks: 1 }]
  }),
  forge('causeway-chambers', 2, ['watchlight-bell', 'Watchlight Bell', 'ᛟ', 'bell', '#e1c28b'], {
    description: 'One Spirit shard after each fight. Soulbolts are 12% faster.',
    hooks: [{ event: 'room-clear', effect: 'spirit', amount: 1 }], modifiers: [{ stat: 'speed', operation: 'multiply', value: 1.12 }]
  }),
  forge('throne-chambers', 3, ['muninns-perch', 'Muninn’s Perch', 'ᛗ', 'spindle', '#b4add2'], {
    description: 'Bolts return and leave Spectral marks on what they strike.',
    projectiles: [{ kind: 'return', amount: 1 }], infusions: [{ element: 'spectral', stacks: 1 }]
  }),
  forge('throne-chambers', 2, ['huginns-pinion', 'Huginn’s Pinion', 'ᚨ', 'brooch', '#d5c2d9'], {
    description: 'Fire 12% sooner and earn an extra silver from each pickup.',
    hooks: [{ event: 'collect-silver', effect: 'bonus-silver', amount: 1 }],
    modifiers: [{ stat: 'cooldown', operation: 'multiply', value: .88 }]
  }),
  forge('throne-chambers', 3, ['empty-seat-crown', 'Empty Seat Crown', 'ᛟ', 'crown', '#eadaaf'], {
    description: 'Charge lightning-infused Soulbolts.',
    projectiles: [{ kind: 'charge', amount: 1 }], infusions: [{ element: 'lightning', stacks: 1 }]
  }),
  forge('throne-chambers', 2, ['silent-counsel', 'Silent Counsel', 'ᛁ', 'torque', '#c0b5e6'], {
    description: 'Bind a Cursed Heart. Bolts deal one more damage.',
    hooks: [{ event: 'acquire', effect: 'cursed', amount: 2 }], modifiers: [{ stat: 'damage', operation: 'add', value: 1 }]
  }),
  forge('throne-chambers', 3, ['rune-mirror', 'Rune Mirror', 'ᚷ', 'compass', '#d8e0e4'], {
    description: 'Chilling Soulbolts bounce from stone.',
    projectiles: [{ kind: 'bounce', amount: 1 }], infusions: [{ element: 'ice', stacks: 1 }]
  }),
  forge('throne-chambers', 2, ['seer-tablet', 'Seer Tablet', 'ᚦ', 'pendant', '#dbbe9f'], {
    description: 'One Mortal Heart container and a 14% increase in Soulbolt reach.',
    hooks: [{ event: 'acquire', effect: 'add-container', amount: 1 }], modifiers: [{ stat: 'range', operation: 'multiply', value: 1.14 }]
  }),
  forge('throne-chambers', 3, ['throne-lantern', 'Throne Lantern', 'ᛏ', 'lantern', '#edd19d'], {
    description: 'A shorter beam replaces your Soulbolt and can briefly charm foes.',
    projectiles: [{ kind: 'beam', amount: 1 }], infusions: [{ element: 'charm', stacks: 1 }],
    modifiers: [{ stat: 'range', operation: 'multiply', value: .85 }]
  }),
  forge('throne-chambers', 2, ['deep-root-braid', 'Deep Root Braid', 'ᛃ', 'skein', '#bed0a2'], {
    description: 'Bolts poison foes. Bind one Spirit Heart on pickup.',
    infusions: [{ element: 'poison', stacks: 1 }], hooks: [{ event: 'acquire', effect: 'spirit', amount: 2 }]
  }),
  forge('asgard-hoard', 4, ['spear-ring', 'Spear Ring', 'ᛏ', 'knife', '#f1d799'], {
    description: 'Two extra piercing hits and two more damage per Soulbolt. Slower firing.',
    projectiles: [{ kind: 'pierce', amount: 2 }], modifiers: [
      { stat: 'damage', operation: 'add', value: 2 }, { stat: 'cooldown', operation: 'multiply', value: 1.24 }
    ]
  }),
  forge('asgard-hoard', 4, ['wings-of-the-span', 'Wings of the Span', 'ᚱ', 'brooch', '#e5bede'], {
    description: 'Fire an extra lightning bolt with each shot. Bolts travel a shorter distance.',
    projectiles: [{ kind: 'multishot', amount: 1 }], infusions: [{ element: 'lightning', stacks: 1 }],
    modifiers: [{ stat: 'range', operation: 'multiply', value: .82 }]
  }),
  forge('asgard-throne-hoard', 4, ['watcher-in-the-well', 'Watcher in the Well', 'ᛟ', 'compass', '#b8b9f0'], {
    description: 'A piercing beam places two Spectral marks but fires less often.',
    projectiles: [{ kind: 'beam', amount: 1 }, { kind: 'pierce', amount: 1 }],
    infusions: [{ element: 'spectral', stacks: 2 }], modifiers: [{ stat: 'cooldown', operation: 'multiply', value: 1.22 }]
  }),
  forge('asgard-throne-hoard', 4, ['seat-of-the-fallen', 'Seat of the Fallen', 'ᚨ', 'crown', '#f1d79c'], {
    description: 'Bind two filled Bone Hearts. Restore half a Heart after a room clear.',
    hooks: [{ event: 'acquire', effect: 'bone', amount: 2 }, { event: 'acquire', effect: 'bone', amount: 2 },
      { event: 'room-clear', effect: 'heal', amount: 1 }]
  }),
  forge('asgard-shrine', 3, ['oath-of-the-absent', 'Oath of the Absent', 'ᚾ', 'torque', '#d2aae5'], {
    description: 'Gain a Mortal Heart container now and a Cursed shard after each fight.',
    hooks: [{ event: 'acquire', effect: 'add-container', amount: 1 }, { event: 'room-clear', effect: 'cursed', amount: 1 }]
  }),
  forge('asgard-shrine', 3, ['reforged-halo', 'Reforged Halo', 'ᛊ', 'crown', '#f1cea3'], {
    description: 'Soulbolts carry fire and lightning but deal less impact damage.',
    infusions: [{ element: 'fire', stacks: 1 }, { element: 'lightning', stacks: 1 }],
    modifiers: [{ stat: 'damage', operation: 'multiply', value: .85 }]
  }),
  forge('ending', 4, ['empty-throne-seal', 'Empty Throne Seal', 'ᛞ', 'pendant', '#efe0ae'], {
    description: 'Start with a filled Bone Heart. Soulbolts carry lightning and travel 10% faster.',
    hooks: [{ event: 'acquire', effect: 'bone', amount: 2 }], infusions: [{ element: 'lightning', stacks: 1 }],
    modifiers: [{ stat: 'speed', operation: 'multiply', value: 1.1 }]
  })
];
