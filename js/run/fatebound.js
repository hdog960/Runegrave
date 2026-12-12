export const FATEBOUND_GENERATION = 36;
export const FATEBOUND = 'fatebound';
const variants = {
    'ash-vowguard': 'ash-vowguard-awakened',
    hel: 'hel-unveiled',
    'odins-echo': 'storm-throne-echo',
    'odin-unbound': 'odin-last-root'
};
export function fateboundGuardian(id) {
    return variants[id] ?? id;
}
export function baseGuardian(id, difficulty) {
    if (!difficulty)
        return id;
    return Object.entries(variants).find(([, variant]) => variant === id)?.[0] ?? id;
}
export function betterFateboundRecord(next, from) {
    return !from || typeof from.wounds !== 'number' || typeof from.seconds !== 'number' || next.wounds < from.wounds ||
        next.wounds === from.wounds && next.seconds < from.seconds;
}
