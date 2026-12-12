export const WYRD_OFFERING = 5;
export const WYRD_MILESTONES = [10, 20, 30];
export const WYRD_LIMIT = WYRD_MILESTONES.at(-1);
export function readableWyrdProgress(value) {
    if (!value || typeof value !== 'object')
        return;
    const { attempts, total } = value;
    if (!Array.isArray(attempts))
        return;
    const valid = [...new Set(attempts.filter(id => typeof id === 'string' && id.length <= 96 && /^[a-z0-9-]+$/.test(id)))]
        .slice(0, WYRD_LIMIT / WYRD_OFFERING);
    const amount = valid.length * WYRD_OFFERING;
    return total === amount && valid.length === attempts.length ? value : { total: amount, attempts: valid };
}
export function addWyrdOffering(profile, attempt) {
    const stored = profile ?? { total: 0, attempts: [] };
    if (stored.total >= WYRD_LIMIT || stored.attempts.includes(attempt))
        return stored;
    return { total: Math.min(WYRD_LIMIT, stored.total + WYRD_OFFERING), attempts: [...stored.attempts, attempt] };
}
