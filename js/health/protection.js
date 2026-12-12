const MAX_SPIRIT = 8;
const MAX_CURSED = 6;
const MAX_BONES = 3;
export const MAX_OATH = 4;
const LIMIT = { spirit: MAX_SPIRIT, cursed: MAX_CURSED, eternal: 2, golden: 4, rot: 4, oath: MAX_OATH };
const BONE_CAPACITY = 2;
export class HeartProtection {
    spirit = 0;
    cursed = 0;
    eternal = 0;
    golden = 0;
    rot = 0;
    goldBreaks = 0;
    rotBreaks = 0;
    oath = 0;
    oathBreaks = 0;
    bone = [];
    retaliation = 0;
    get state() {
        return { spirit: this.spirit, cursed: this.cursed, bone: [...this.bone],
            ...(this.oath ? { oath: this.oath } : {}), ...(this.eternal ? { eternal: this.eternal } : {}),
            ...(this.golden ? { golden: this.golden } : {}), ...(this.rot ? { rot: this.rot } : {}) };
    }
    get totalUnits() {
        return this.spirit + this.cursed + this.eternal + this.golden + this.rot + this.oath + this.bone.reduce((sum, filled) => sum + filled + 1, 0);
    }
    get canHeal() { return this.bone.some(filled => filled < BONE_CAPACITY); }
    canGrant(kind) {
        return kind === 'bone' ? this.bone.length < MAX_BONES : this[kind] < LIMIT[kind];
    }
    grant(kind, units) {
        if (kind === 'bone') {
            if (this.bone.length === MAX_BONES)
                return 0;
            this.bone.push(Math.min(BONE_CAPACITY, units));
            return 1;
        }
        const maximum = LIMIT[kind];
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
        const oathHearts = Math.ceil(this.oath / 2);
        const oathSpent = Math.min(this.oath, amount);
        this.oath -= oathSpent;
        this.oathBreaks += oathHearts - Math.ceil(this.oath / 2);
        amount -= oathSpent;
        const goldenHearts = Math.ceil(this.golden / 2);
        const goldenSpent = Math.min(this.golden, amount);
        this.golden -= goldenSpent;
        this.goldBreaks += goldenHearts - Math.ceil(this.golden / 2);
        amount -= goldenSpent;
        const rotHearts = Math.ceil(this.rot / 2);
        const rotSpent = Math.min(this.rot, amount);
        this.rot -= rotSpent;
        this.rotBreaks += rotHearts - Math.ceil(this.rot / 2);
        amount -= rotSpent;
        const eternalSpent = Math.min(this.eternal, amount);
        this.eternal -= eternalSpent;
        amount -= eternalSpent;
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
    takeSpecialBreaks() {
        const pending = { oath: this.oathBreaks, golden: this.goldBreaks, rot: this.rotBreaks };
        this.oathBreaks = 0;
        this.goldBreaks = 0;
        this.rotBreaks = 0;
        return pending;
    }
    takeEternal() {
        const carried = this.eternal;
        this.eternal = 0;
        return carried;
    }
    restore({ spirit, cursed, eternal = 0, golden = 0, rot = 0, oath = 0, bone }) {
        const good = (value, maximum) => Number.isSafeInteger(value) && value >= 0 && value <= maximum;
        if (!good(spirit, MAX_SPIRIT) || !good(cursed, MAX_CURSED) || !good(oath, MAX_OATH) || !good(eternal, LIMIT.eternal) ||
            !good(golden, LIMIT.golden) || !good(rot, LIMIT.rot) || !Array.isArray(bone) || bone.length > MAX_BONES ||
            bone.some(value => !good(value, BONE_CAPACITY)))
            throw new RangeError('Invalid saved heart protection');
        this.spirit = spirit;
        this.cursed = cursed;
        this.oath = oath;
        this.eternal = eternal;
        this.golden = golden;
        this.rot = rot;
        this.takeSpecialBreaks();
        this.bone.splice(0, this.bone.length, ...bone);
        this.retaliation = 0;
    }
    reset() {
        this.spirit = 0;
        this.cursed = 0;
        this.oath = 0;
        this.eternal = 0;
        this.golden = 0;
        this.rot = 0;
        this.takeSpecialBreaks();
        this.bone.length = 0;
        this.retaliation = 0;
    }
}
