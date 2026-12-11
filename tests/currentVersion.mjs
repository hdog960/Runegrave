import { readFileSync } from 'node:fs';

export const APP_RELEASE = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
export const ROADMAP_RELEASE = `v${APP_RELEASE.split('.').slice(0, 2).join('.')}`;
export const CACHE_TAG = `runegrave-shell-v${APP_RELEASE}`;
const literal = value => value.replaceAll('.', '\\.');
export const APP_VERSION_PATTERN = new RegExp(`APP_VERSION = '${literal(APP_RELEASE)}'`);
export const ROADMAP_VERSION_PATTERN = new RegExp(`ROADMAP_VERSION = '${literal(ROADMAP_RELEASE)}'`);
export const CACHE_TAG_PATTERN = new RegExp(literal(CACHE_TAG));
