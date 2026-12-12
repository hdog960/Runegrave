import { add, clear, gain, imbue, relic, rune, scale } from './sagaRelics.js';
const muspel = (pool, ...spec) => {
    const definition = relic(...spec);
    return { ...definition, pools: [pool], visuals: { ...definition.visuals,
            custom: { form: definition.visuals.custom?.form ?? 'lantern', color: '#f0ad81' } } };
};
export const MUSPEL_RELICS = [
    muspel('muspel-chambers', 'forge-breath', 'Forge Breath', 'forge', 'Heavier short-range Soulbolts build two Fire stacks.', { modifiers: [add('damage', .8), scale('range', .82)], infusions: [imbue('fire', 2)] }),
    muspel('muspel-chambers', 'emberskirt', 'Emberskirt', 'forge', 'Fast Soulbolts return and leave foes Burning.', { modifiers: [scale('speed', 1.21)], projectiles: [rune('return')], infusions: [imbue('fire')] }),
    muspel('muspel-chambers', 'basalt-pommel', 'Basalt Pommel', 'forge', 'Gain a filled Bone Heart. Slow bolts shove enemies back farther.', { hooks: [gain('bone', 2)], modifiers: [scale('knockback', 1.45), scale('speed', .86)] }),
    muspel('muspel-chambers', 'cedar-wick', 'Cedar Wick', 'forge', 'Clear a room to heal half a Heart. Piercing shots carry Fire.', { hooks: [clear('heal', 1)], projectiles: [rune('pierce')], infusions: [imbue('fire')] }),
    muspel('muspel-chambers', 'slag-scale', 'Slag Scale', 'forge', 'A Cursed Heart accompanies a volley that ricochets.', { hooks: [gain('cursed', 2)], projectiles: [rune('multishot'), rune('bounce')] }),
    muspel('muspel-chambers', 'pit-lantern', 'Pit Lantern', 'forge', 'Receive silver after combat. Seeking bolts apply Fire and Spectral.', { hooks: [clear('bonus-silver', 2)], projectiles: [rune('homing')], infusions: [imbue('fire'), imbue('spectral')] }),
    muspel('muspel-chambers', 'scalded-cog', 'Scalded Cog', 'forge', 'Splitting bolts pierce and deal more damage.', { projectiles: [rune('split'), rune('pierce')], modifiers: [add('damage', .65), scale('speed', .9)] }),
    muspel('muspel-chambers', 'phoenix-ash', 'Phoenix Ash', 'forge', 'Bind a Spirit Heart. Soulbolts carry Fire at longer range.', { hooks: [gain('spirit', 2)], infusions: [imbue('fire')], modifiers: [scale('range', 1.21)] }),
    muspel('muspel-hoard', 'heart-of-basalt', 'Heart of Basalt', 'treasure', 'Gain a Mortal container and a filled Bone Heart. Bolts push farther.', { hooks: [gain('add-container', 1), gain('bone', 2)], modifiers: [scale('knockback', 1.3)] }, 4),
    muspel('muspel-hoard', 'molten-spool', 'Molten Spool', 'treasure', 'Charge a short piercing shot that delivers Fire and Lightning.', { projectiles: [rune('charge'), rune('pierce', 2)], infusions: [imbue('fire'), imbue('lightning')], modifiers: [scale('range', .86)] }, 4),
    muspel('muspel-shrine', 'furnace-mark', 'Furnace Mark', 'divine', 'Gain Spirit protection on clears. A short beam kindles enemies.', { hooks: [clear('spirit', 1)], projectiles: [rune('beam')], infusions: [imbue('fire')], modifiers: [scale('range', .88)] }),
    muspel('muspel-shrine', 'fireweavers-buckle', 'Fireweaver’s Buckle', 'divine', 'Gain a Cursed Heart. Splitting bolts spread Poison and Fire.', { hooks: [gain('cursed', 2)], projectiles: [rune('split')], infusions: [imbue('poison'), imbue('fire')] }, 4)
];
