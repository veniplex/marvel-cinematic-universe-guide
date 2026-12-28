import { lang } from './lang.svelte.ts';
import { progress } from './progress.svelte.ts';
import { BY_ID, CHARACTERS, ORDERS, SAGAS, TITLES, get, isSoon, phaseTitles, type Title } from './titles.ts';
import { EVENTS } from './universes.ts';

/** Minutes watched of one title, episode by episode */
const watchedMin = (t: Title) => (t.mins ? t.units.reduce((n, u, i) => n + (progress.units[u] ? t.mins![i] : 0), 0) : progress.seen(t) ? (t.min ?? 0) : 0);
/** Minutes left of one title */
export const leftOf = (t: Title) => (t.min ?? 0) - watchedMin(t);
export const out = (l: Title[]) => l.filter((t) => !isSoon(t));
export const minutesSeen = (l: Title[]) => l.reduce((n, t) => n + watchedMin(t), 0);
/** Minutes still to watch among released titles, without skipped ones */
export const minutesLeft = (l: Title[]) => out(l).reduce((n, t) => n + (progress.skipped[t.id] ? 0 : leftOf(t)), 0);
/* Progress is counted in films and single episodes, not in whole seasons */
export const partsIn = (l: Title[]) => l.reduce((n, t) => n + t.units.length, 0);
export const seenIn = (l: Title[]) => l.reduce((n, t) => n + progress.count(t), 0);
export const hours = (min: number) => (min > 0 && min < 60 ? `${Math.max(1, Math.round(min))} min` : `${Math.round(min / 60).toLocaleString(lang.locale)} h`);

/** Everything a title builds on, in story order */
export function builtOn(id: string): Title[] {
	const all = new Set<string>(), add = (x: string) => { for (const n of BY_ID.get(x)?.need ?? []) if (!all.has(n)) { all.add(n); add(n); } };
	add(id); all.delete(id); return ORDERS.story.filter((t) => all.has(t.id));
}

/* ---- Achievements (badges in the code): worked out from the progress, so there is nothing to store or sync ---- */
export interface Badge { id: string; name: string; text: string; mark: string; color: string; list?: Title[]; value?: () => number; goal: number }
/** Titles a badge asks for: what was out when the last one of them was watched. So a badge stays earned when Marvel releases something new. */
const due = (l: Title[]) => { const last = Math.max(0, ...l.map((t) => (progress.seen(t) ? progress.seenAt(t) : 0))), day = last ? new Date(last).toLocaleDateString('sv') : ''; const then = out(l).filter((t) => t.date! <= day); return then.length && then.every(progress.seen) ? then : out(l); };
const group = (id: string, name: string, text: string, mark: string, color: string, list: Title[]): Badge => ({ id, name, text, mark, color, list, goal: partsIn(list) });
/** A universe or series that keeps growing */
const growing = (b: Badge): Badge => ({ ...b, get list() { return due(b.list!); }, get goal() { return partsIn(due(b.list!)); } });
const count = (id: string, name: string, text: string, mark: string, goal: number | (() => number), value: () => number): Badge => ({ id, name, text, mark, color: '#f3f5fa', get goal() { return typeof goal === 'number' ? goal : goal(); }, value });
const by = (f: (t: Title) => boolean) => ORDERS.story.filter(f), watched = () => progress.total, spent = () => Math.floor(minutesSeen(TITLES) / 60);
const films = (t: Title) => t.kind === 'film' || t.kind === 'event';
export const BADGES: Badge[] = [
	count('first', 'First step', 'Watch your first film or episode', '1', 1, watched),
	count('25', 'Hooked', 'Watch 25 films or episodes', '25', 25, watched),
	count('half', 'Halfway there', 'Watch half of everything that is out', '\u00bd', () => Math.ceil(partsIn(due(TITLES)) / 2), watched),
	count('all', 'Completionist', 'Watch everything that is out', 'All', () => partsIn(due(TITLES)), watched),
	count('day', 'A whole day', 'Spend 24 hours watching', '24h', 24, spent),
	count('100', 'Hundred hours', 'Spend 100 hours watching', '100h', 100, spent),
	...[1, 2, 3, 4, 5, 6].map((p) => group(`phase-${p}`, `Phase ${p}`, `Watch every title of Phase ${p}`, `P${p}`, '#ff4356', phaseTitles(p))),
	...SAGAS.map((s, i) => group(`saga-${i}`, s.name.replace('The ', ''), `Finish all three phases of ${s.name}`, i ? '@worlds' : '\u221e', '#ff4356', s.phases.flatMap(phaseTitles))),
	group('avengers', 'Assembled', 'Watch every Avengers film', '@team', '#ff4356', by((t) => /^avengers-|^the-avengers$/.test(t.id))),
	group('events', 'The big moments', 'Watch all ten films in the middle of the timeline', '@star', '#ff4356', by((t) => EVENTS.has(t.id))),
	growing(group('spider', 'Friendly neighbour', 'Watch every Spider-Man film', '@web', '#5b9bff', by((t) => films(t) && /spider-man/.test(t.id)))),
	growing(group('xmen', 'Gifted', 'Watch everything in the X-Men universes', '@claws', '#f7be2e', by((t) => t.universes[0] === 'fox'))),
	growing(group('sony', 'Not a hero', 'Watch everything in Sony\u2019s Spider-Man Universe', '@fangs', '#a08bff', by((t) => t.universes[0] === 'sony'))),
	growing(group('other', 'What if\u2026', 'Watch everything in the alternate worlds', '@split', '#48d0a0', by((t) => t.universes[0] === 'other'))),
	group('street', 'Street level', 'Watch Daredevil, Jessica Jones, Luke Cage, Iron Fist, The Defenders and The Punisher', '@city', '#ff4356', by((t) => /^(daredevil-s|jessica|luke-cage|iron-fist|the-defenders|the-punisher-s)/.test(t.id))),
	group('shield', 'Agent', 'Watch all seven seasons of Agents of S.H.I.E.L.D.', '@badge', '#ff4356', by((t) => /^agents-of-shield/.test(t.id))),
	growing(group('shorts', 'Short and sweet', 'Watch every short', '@clock', '#ff4356', by((t) => t.kind === 'short'))),
	count('critic', 'Critic', 'Rate 10 titles', '10', 10, () => Object.keys(progress.ratings).length)
];
export const badgeAt = (b: Badge) => Math.min(b.goal, b.list ? seenIn(b.list) : b.value!());
export const earned = (b: Badge) => badgeAt(b) >= b.goal;

/** Released films and episodes in total */
export const ALL = () => partsIn(out(TITLES));
export const favourites = () => CHARACTERS.map((c) => ({ c, n: c.in.map(get).filter(progress.seen).length }));
