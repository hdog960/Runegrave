import { CONSUMABLE_GENERATION, drawConsumable } from './consumables.js';
export const SUPPLY_CAPACITY = 99;
export class RunSupplies {
    quantities = { key: 0, bomb: 0 };
    get state() {
        return { keys: this.quantities.key, bombs: this.quantities.bomb };
    }
    collect(kind, amount) {
        if (!Number.isSafeInteger(amount) || amount < 1 || amount > SUPPLY_CAPACITY)
            throw new RangeError('Invalid supply pickup');
        const before = this.quantities[kind];
        this.quantities[kind] = Math.min(SUPPLY_CAPACITY, before + amount);
        return this.quantities[kind] - before;
    }
    spend(kind, amount = 1) {
        if (!Number.isSafeInteger(amount) || amount < 1)
            throw new RangeError('Invalid supply cost');
        if (this.quantities[kind] < amount)
            return false;
        this.quantities[kind] -= amount;
        return true;
    }
    restore({ keys, bombs }) {
        if ([keys, bombs].some(value => !Number.isSafeInteger(value) || value < 0 || value > SUPPLY_CAPACITY))
            throw new RangeError('Invalid saved supplies');
        this.quantities.key = keys;
        this.quantities.bomb = bombs;
    }
    reset() {
        this.quantities.key = 0;
        this.quantities.bomb = 0;
    }
}
export const CHESTS = {
    wooden: { label: 'CHEST', key: false, contents: [{ kind: 'silver', amount: 5 }, { kind: 'bomb', amount: 1 }] },
    iron: { label: 'IRON CHEST', key: true, contents: [{ kind: 'silver', amount: 9 }, { kind: 'bomb', amount: 2 }, { kind: 'heart', amount: 2 }] },
    gilded: { label: 'GILDED CHEST', key: false, contents: [{ kind: 'silver', amount: 14 }, { kind: 'heart', amount: 3 }] },
    hidden: { label: 'SECRET CACHE', key: false, contents: [{ kind: 'silver', amount: 17 }, { kind: 'bomb', amount: 1 }, { kind: 'heart', amount: 3 }] },
    rune: { label: 'RUNE CHEST', key: false, contents: [{ kind: 'silver', amount: 3 }], items: ['shelter-rune', 'thorn-rune'] },
    apothecary: { label: 'BREW CHEST', key: false, contents: [{ kind: 'heart', amount: 1 }], items: ['blue-brew', 'amber-brew', 'violet-brew'] },
    saga: { label: 'SAGA CHEST', key: true, contents: [{ kind: 'silver', amount: 8 }, { kind: 'bomb', amount: 1 }],
        items: ['thorn-rune', 'blue-brew', 'amber-brew', 'violet-brew', 'unseal-scroll', 'renewal-scroll'] }
};
export function chamberSupplies(kind, depth) {
    if (kind === 'secret')
        return [{ kind: 'chest', chest: 'hidden', amount: 1 }];
    if (kind === 'treasure')
        return [{ kind: 'chest', chest: 'gilded', amount: 1 }];
    if (kind !== 'combat')
        return [];
    switch (depth) {
        case 1: return [{ kind: 'key', amount: 1 }, { kind: 'bomb', amount: 1 }];
        case 2: return [{ kind: 'chest', chest: 'wooden', amount: 1 }];
        case 4: return [{ kind: 'key', amount: 1 }];
        case 5: return [{ kind: 'chest', chest: 'iron', amount: 1 }];
        case 7: return [{ kind: 'bomb', amount: 2 }];
        default: return [];
    }
}
export function treasureChest(kind, depth) {
    if (kind === 'secret' || kind === 'treasure')
        return 'saga';
    if (kind === 'combat' && depth === 1)
        return 'rune';
    if (kind === 'combat' && [3, 6].includes(depth))
        return 'apothecary';
}
const LATE_CHEST_ITEMS = {
    rune: ['rime-rune', 'clinker-rune', 'bone-rune', 'pledge-rune'],
    apothecary: ['vermilion-brew', 'moss-brew', 'pearl-brew'],
    saga: ['rime-rune', 'pledge-rune', 'breach-scroll', 'tithes-scroll', 'still-air-scroll']
};
export function chestConsumable(kind, seed, chestId, generation = 0) {
    const pool = CHESTS[kind].items;
    if (!pool)
        return;
    const extra = generation >= CONSUMABLE_GENERATION ? LATE_CHEST_ITEMS[kind] : undefined;
    return drawConsumable(seed, chestId, extra ? [...pool, ...extra] : pool);
}
