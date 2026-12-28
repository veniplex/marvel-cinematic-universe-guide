import { T } from './lang.svelte.ts';
import { progress } from './progress.svelte.ts';
import { MOST, allFromTen } from './stones.ts';
import { TITLES, plural, type Order } from './titles.ts';
import { view } from './view.svelte.ts';

type Numbers = Record<string, number>;
export interface Backup { saved?: string; units: Numbers; stones: Numbers; skipped: Numbers; order?: Order; settings?: Record<string, unknown> }

const KNOWN = new Set(TITLES.flatMap((t) => [t.id, ...t.units]));
/** Only titles and numbers this site knows: a file can hold anything */
const clean = (m: unknown, most = Infinity): Numbers => Object.fromEntries(Object.entries(m && typeof m === 'object' ? m : {}).filter((e): e is [string, number] => KNOWN.has(e[0]) && typeof e[1] === 'number' && e[1] > 0 && e[1] <= most));

/** Everything this browser knows about the person: progress, ratings, skipped titles, order and settings */
export const current = (): Backup => ({ saved: new Date().toISOString(), units: { ...progress.units }, stones: { ...progress.ratings }, skipped: { ...progress.skipped }, order: progress.order, settings: { ...view.settings } });
export const write = () => JSON.stringify({ app: 'mcu-timeline', ...current() }, null, 1);
/** Null if it is not a backup from this site. Older ones hold no order and no settings, and ratings from 1 to 10. */
export function read(text: string): Backup | null {
	try {
		const s = JSON.parse(text); if (s?.app !== 'mcu-timeline') return null;
		return {
			saved: typeof s.saved === 'string' && !isNaN(Date.parse(s.saved)) ? s.saved : undefined, units: clean(s.units), stones: clean(s.stones ?? allFromTen(s.ratings), MOST), skipped: clean(s.skipped, 1),
			order: s.order === 'story' || s.order === 'release' ? s.order : undefined, settings: s.settings && typeof s.settings === 'object' ? s.settings : undefined
		};
	} catch { return null; }
}
export const isEmpty = (b: Backup) => !Object.keys(b.units).length && !Object.keys(b.stones).length && !Object.keys(b.skipped).length;
/** Takes the place of everything that is here */
export function restore(b: Backup) { progress.replace(b); if (b.settings) view.restore(b.settings); view.refresh(); }
/** "12 titles watched, 4 single episodes, 3 rated" */
export function sum(b: Backup) {
	const whole = TITLES.filter((t) => t.units.every((u) => b.units[u])), single = Object.keys(b.units).length - new Set(whole.flatMap((t) => t.units)).size, rated = Object.keys(b.stones).length, skipped = Object.keys(b.skipped).length;
	return [T('{titles} watched', { titles: plural(whole.length, 'title') }), single > 0 && plural(single, 'single episode'), rated && T('{n} rated', { n: rated }), skipped && T('{n} skipped', { n: skipped })].filter(Boolean).join(', ');
}
