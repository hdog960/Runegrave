const MAX_SPIRIT = 8;
const MAX_CURSED = 6;
const MAX_BONES = 3;
const BONE_CAPACITY = 2;
export class HeartProtection {
    spirit = 0;
    cursed = 0;
    bone = [];
    retaliation = 0;
    get state() {
        return { spirit: this.spirit, cursed: this.cursed, bone: [...this.bone] };
    }
    get totalUnits() {
        return this.spirit + this.cursed + this.bone.reduce((sum, filled) => sum + filled + 1, 0);
    }
    get canHeal() { return this.bone.some(filled => filled < BONE_CAPACITY); }
    canGrant(kind) {
        return kind === 'bone' ? this.bone.length < MAX_BONES : this[kind] < (kind === 'spirit' ? MAX_SPIRIT : MAX_CURSED);
    }
    grant(kind, units) {
        if (kind === 'bone') {
            if (this.bone.length === MAX_BONES)
                return 0;
            this.bone.push(Math.min(BONE_CAPACITY, units));
            return 1;
        }
        const maximum = kind === 'spirit' ? MAX_SPIRIT : MAX_CURSED;
        const before = this[kind];
        this[kind] = Math.min(maximum, before + units);
        return this[kind] - before;
    }
    convertSpiritToCursed(units) {
        if (!Number.isSafeInteger(units) || units < 1)
            throw new RangeError('Expected positive protection units');
        if (this.spirit < units || this.cursed + units > MAX_CURSED)
            return false;
        this.spirit -= units;
        this.cursed += units;
        return true;
    }
    absorb(amount) {
        const spiritSpent = Math.min(this.spirit, amount);
        this.spirit -= spiritSpent;
        amount -= spiritSpent;
        const cursedSlots = Math.ceil(this.cursed / 2);
        const cursedSpent = Math.min(this.cursed, amount);
        this.cursed -= cursedSpent;
        this.retaliation += cursedSlots - Math.ceil(this.cursed / 2);
        amount -= cursedSpent;
        while (amount && this.bone.length) {
            const last = this.bone.length - 1;
            const filled = this.bone[last];
            if (filled) {
                const spent = Math.min(amount, filled);
                this.bone[last] = filled - spent;
                amount -= spent;
            }
            else {
                this.bone.pop();
                amount--;
            }
        }
        return amount;
    }
    heal(amount) {
        const budget = amount;
        for (const [i, filled] of this.bone.entries()) {
            const give = Math.min(amount, BONE_CAPACITY - filled);
            this.bone[i] = filled + give;
            amount -= give;
        }
        return budget - amount;
    }
    takeRetaliation() {
        const pending = this.retaliation;
        this.retaliation = 0;
        return pending;
    }
    restore({ spirit, cursed, bone }) {
        const good = (value, maximum) => Number.isSafeInteger(value) && value >= 0 && value <= maximum;
        if (!good(spirit, MAX_SPIRIT) || !good(cursed, MAX_CURSED) || !Array.isArray(bone) || bone.length > MAX_BONES ||
            bone.some(value => !good(value, BONE_CAPACITY)))
            throw new RangeError('Invalid saved heart protection');
        this.spirit = spirit;
        this.cursed = cursed;
        this.bone.splice(0, this.bone.length, ...bone);
        this.retaliation = 0;
    }
    reset() {
        this.spirit = 0;
        this.cursed = 0;
        this.bone.length = 0;
        this.retaliation = 0;
    }
}
