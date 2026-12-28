import { clock } from './clock.svelte.ts';
import extra from './data/cards.json';
import people from './data/characters.json';
import raw from './data/titles.json';
import { T, lang, plural } from './lang.svelte.ts';
import type { Region } from './region.ts';
import type { Ratings } from './score.ts';
import { ARCS, EVENTS, ONE_SHOTS, PHASE_COLOR, SHORTS, SORT_YEAR, STRANDS, UNIVERSES, WEB_SERIES, nameIn, phaseOf, universesOf, type Universe } from './universes.ts';

export type Order = 'story' | 'release';
export type Group = 'film' | 'series' | 'special';
export interface Character { id: string; name: string; pic?: string; /** There is a picture of the character in costume */ hero?: boolean; /** Actors, most appearances first */ by?: string[]; in: string[] }
/** Best-known characters, most appearances first */
export const CHARACTERS: Character[] = [...(people as Character[])].sort((a, b) => b.in.length - a.in.length);
interface RawTitle { id: string; name: string; season?: number; setting: string; phase?: number; /** Year, month or day, as exactly as it is announced */ date?: string; /** Television special */ special?: boolean; /** Whole length, and for series that of each episode, in the order of `units` */ min?: number; mins?: number[]; need: string[]; seasons?: number[][]; tmdb?: string; still: boolean; focus?: number[] }
export interface Title extends RawTitle {
	/** Everything that can be ticked off: one key per episode, or the title itself. Same keys as mcu.guide, so accounts carry over. */
	units: string[];
	universes: Universe[];
	label: string;
	short: string;
	kind: 'event' | 'film' | 'series' | 'short';
	/** For filters: what people would call it */
	group: Group;
	/** Ids of the best-known characters in it */
	characters: string[];
	imdb?: number;
	/** 1 to 100: median of all ratings, see score.ts */
	score?: number;
	/** Phase as Marvel assigns it. Empty for everything that officially belongs to none. */
	ownPhase?: number;
}
export interface Episode { season: number; number: number; title: string; date?: string; min?: number; rating?: string; imdb?: string; about?: string; still?: string }
/** The texts of a title in another language, plots (episodes) and names (titles) of episodes by "season.number" */
export interface Local { overview?: string; tagline?: string; episodes?: Record<string, string>; titles?: Record<string, string> }
export interface Actor { name: string; role: string; pic?: string; who?: string; hero?: string }
export interface Details { overview: string; imdb?: string; rt?: string; /** Free on the official channel, which TMDB does not list */ watch?: string; /** Page on JustWatch for each country */ jw?: Partial<Record<Region, string>>; ratings: Ratings; episodes: Episode[]; cast?: Actor[]; by?: string[]; tagline?: string; genres?: string[]; trailer?: string; mc?: string; age?: Partial<Record<Region, string>> }

const SHORT_NAME: Record<string, string> = { 'x-men-animated': 'Animated X-Men', 'x-men-first-class': 'X-Men: First Class', 'x-men-apocalypse': 'X-Men: Apocalypse', 'she-hulk': 'She-Hulk', 'the-fantastic-four-first-steps': 'Fantastic Four', 'shang-chi': 'Shang-Chi', 'the-falcon-and-the-winter-soldier': 'Falcon and Winter Soldier', 'a-funny-thing-happened-thors-hammer': 'Thor\u2019s Hammer' };
const shorten = (t: RawTitle) => (SHORT_NAME[t.id] ?? (SHORTS.has(t.id) ? t.name : t.name.replace(/^[^:]+: /, '').replace('Doctor Strange in the ', '').replace('Guardians of the Galaxy Vol.', 'Guardians Vol.').replace('The Guardians of the Galaxy ', ''))) + (t.season ? ` S${t.season}` : '');

export const episodeKey = (t: { tmdb?: string }, season: number, number: number) => `ep:${t.tmdb?.split('/')[1]}:${season}:${number}`;

export const TITLES: Title[] = (raw as RawTitle[]).map((t) => ({
	...t,
	units: t.seasons?.flatMap(([s, n]) => Array.from({ length: n }, (_, i) => episodeKey(t, s, i + 1))) ?? [t.id],
	universes: universesOf(t.id),
	get label() { return t.name + (t.season ? `, ${T('Season {n}', { n: t.season })}` : ''); },
	short: shorten(t),
	kind: EVENTS.has(t.id) ? 'event' : SHORTS.has(t.id) ? 'short' : t.tmdb?.startsWith('movie') && !(t.min && t.min < 75) ? 'film' : 'series',
	group: (t.seasons || t.tmdb?.startsWith('tv')) && !t.special && !SHORTS.has(t.id) ? 'series' : t.tmdb?.startsWith('movie') && !SHORTS.has(t.id) && !(t.min && t.min < 75) ? 'film' : 'special',
	characters: CHARACTERS.filter((c) => c.in.includes(t.id)).map((c) => c.id),
	imdb: (extra as Record<string, { imdb?: number }>)[t.id]?.imdb,
	score: (extra as Record<string, { score?: number }>)[t.id]?.score,
	ownPhase: phaseOf(t.id, t.phase)
}));
export const BY_ID = new Map(TITLES.map((t) => [t.id, t]));
export const get = (id: string) => BY_ID.get(id)!;

const middle = (kind: Title['group']) => { const all = TITLES.filter((t) => t.group === kind && t.min).map((t) => t.min!).sort((a, b) => a - b); return all[all.length >> 1]; };
/** Minutes of a title. As long as nobody knows them: those of the season before, or what is usual for its type. */
const LENGTH = new Map(TITLES.map((t) => [t.id, t.min ?? TITLES.filter((o) => t.season && o.name === t.name && o.season! < t.season && o.min).sort((a, b) => b.season! - a.season!)[0]?.min ?? middle(t.group)]));
const LONGEST = Math.max(...LENGTH.values());
/** 0 to 1 for the bars of the strip. By the square root: the longest series runs twelve times as long as a film, whose bar would be nothing but a dot otherwise. */
export const lengthShare = (t: Title) => Math.sqrt(LENGTH.get(t.id)! / LONGEST);

const index = new Map(TITLES.map((t, i) => [t.id, i]));
const storyYear = (t: Title) => SORT_YEAR[t.id] ?? +(t.setting.match(/\d{4}/)?.[0] ?? 9000);
/** Known only by month or year: after everything with a day in it. Without any date: at the end. */
const dateKey = (t: Title) => (t.date ?? '9').padEnd(10, '~');
export const ORDERS: Record<Order, Title[]> = {
	story: [...TITLES].sort((a, b) => storyYear(a) - storyYear(b) || index.get(a.id)! - index.get(b.id)!),
	release: [...TITLES].sort((a, b) => (dateKey(a) < dateKey(b) ? -1 : dateKey(a) > dateKey(b) ? 1 : 0) || index.get(a.id)! - index.get(b.id)!)
};
const POSITION: Record<Order, Map<string, number>> = { story: new Map(ORDERS.story.map((t, i) => [t.id, i])), release: new Map(ORDERS.release.map((t, i) => [t.id, i])) };
export const positionOf = (order: Order, id: string) => POSITION[order].get(id)!;

/** Titles this one leads to, in story order */
const leads = new Map<string, Set<string>>();
for (const arc of ARCS) arc.slice(1).forEach((id, i) => { const [a, b] = positionOf('story', arc[i]) < positionOf('story', id) ? [arc[i], id] : [id, arc[i]]; (leads.get(a) ?? leads.set(a, new Set()).get(a)!).add(b); });
export const leadsTo = (id: string) => ORDERS.story.filter((t) => leads.get(id)?.has(t.id));

/* ---- Text ---- */
export const isSoon = (t: Title) => !t.date || t.date.length < 10 || t.date > clock.today;
export { plural };
export const day = (d?: string) => (!d || d.length === 4 ? (d ?? '') : d.length === 7 ? new Date(d + '-15T12:00').toLocaleDateString(lang.locale, { month: 'long', year: 'numeric' }) : new Date(d + 'T12:00').toLocaleDateString(lang.locale, { day: 'numeric', month: 'short', year: 'numeric' }));
export const duration = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
export const phaseLabel = (t: Title) => (t.ownPhase ? `Phase ${t.ownPhase}` : '');
/** When it takes place: "around 2013", "1943\u20131945", "Outside time" */
export const settingText = (t: Title) => (/^\D+$/.test(t.setting) ? T(t.setting) : t.setting.startsWith('c.') ? T('around {year}', { year: t.setting.slice(3) }) : t.setting.replace('BC', T('BC')).replace(' and ', ` ${T('and')} `));
export const settingLabel = (t: Title) => (/^\D+$/.test(t.setting) ? settingText(t) : T(/^\d{4}$/.test(t.setting) ? 'Takes place in {when}' : 'Takes place {when}', { when: settingText(t) }));
export const worldName = (t: Title, u: Universe) => T(nameIn(t.id, u));
export const worldLabel = (t: Title) => (t.universes.length > 1 ? T('{n} universes meet', { n: t.universes.length }) : worldName(t, t.universes[0]));
export const typeLabel = (t: Title) => [T(ONE_SHOTS.has(t.id) ? 'One-Shot' : WEB_SERIES.has(t.id) ? 'Web series' : t.kind === 'short' ? (t.seasons ? 'Short series' : 'Short film') : t.group === 'series' ? 'Series' : t.group === 'film' ? 'Film' : 'Special'), t.season && T('Season {n}', { n: t.season })].filter(Boolean).join(', ');

/* ---- Phases: how Marvel groups its releases, so they only appear in release order. Each begins with its first official title. ---- */
export const SAGAS = [
	{ name: 'The Infinity Saga', phases: [1, 2, 3] },
	{ name: 'The Multiverse Saga', phases: [4, 5, 6] }
];
/** What Marvel calls the time after Secret Wars. Its phases have not been announced. */
export const NEXT_SAGA = { name: 'The Mutant Saga', from: 'x-men-2028' };
export { PHASE_COLOR };
export const phaseTitles = (phase: number) => ORDERS.release.filter((t) => t.ownPhase === phase);

/* ---- What stands on the line, top to bottom ---- */
export type Row =
	| { type: 'year'; key: string; text: string; gap: number; odd: boolean }
	| { type: 'phase'; key: string; phase: number; saga?: string }
	| { type: 'saga'; key: string; name: string }
	| { type: 'title'; key: string; title: Title; index: number; side: -1 | 0 | 1; year: string };

export function yearText(t: Title, order: Order) {
	if (order === 'release') return t.date?.slice(0, 4) ?? '';
	const y = Math.floor(storyYear(t));
	return y < 0 ? (t.setting.match(/^\d+ BC/)?.[0] ?? '') : y >= 9000 ? '' : String(y);
}
/** A year as people read it: "1260 BC", in German "1260 v. Chr." */
export const yearName = (y: string) => T(y).replace(/BC$/, T('BC'));
/** Rows for all titles or a filtered part of them */
export function rowsOf(order: Order, list: Title[]): Row[] {
	const rows: Row[] = []; let year: string | null = null, phase = 0, last: -1 | 1 = 1;
	list.forEach((t, i) => {
		const y = yearText(t, order), p = order === 'release' && t.ownPhase && t.ownPhase > phase ? t.ownPhase : 0;
		if (p) { rows.push({ type: 'phase', key: `phase-${p}`, phase: p, saga: SAGAS.find((s) => s.phases.includes(p) && !s.phases.includes(phase))?.name }); phase = p; }
		if (order === 'release' && t.id === NEXT_SAGA.from) rows.push({ type: 'saga', key: 'saga-next', name: NEXT_SAGA.name });
		if (y !== year) {
			const n = parseInt(y), before = rows.findLast((r) => r.type === 'title')?.year, b = before === undefined ? NaN : parseInt(before);
			rows.push({ type: 'year', key: `year-${y}-${i}`, text: y || (order === 'story' ? 'Year unknown' : 'No date yet'), gap: i && n > 1900 && rows.at(-1)?.type === 'title' ? Math.min(14, Math.max(0, b > 1900 ? n - b - 1 : 8)) : 0, odd: !/^\d+$/.test(y) }); year = y;
		}
		const u = t.universes[0], side = t.kind === 'event' ? 0 : u === 'mcu' ? (-last as -1 | 1) : STRANDS.find((s) => s.universe === u)!.side;
		if (side) last = side;
		rows.push({ type: 'title', key: t.id, title: t, index: i, side, year: y });
	});
	return rows;
}
export const ROWS: Record<Order, Row[]> = { story: rowsOf('story', ORDERS.story), release: rowsOf('release', ORDERS.release) };

/* ---- Search ---- */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tight = (s: string) => plain(s).replace(/ /g, '');
/** Does a name fit what was typed? Every word begins one of its words, or it is written as one: "spiderman". */
export function named(name: string, query: string) {
	const n = ' ' + plain(name), w = plain(query).split(' ').filter(Boolean), q = w.join('');
	return w.length > 0 && (w.every((x) => n.includes(' ' + x)) || (q.length > 2 && tight(name).startsWith(q)));
}
const EXTRA: Record<string, string> = { 'x-men-2': 'x2', 'the-daily-bugle': 'tiktok', 'black-panther-3': 'black panther 3', 'shang-chi-2': 'shang chi 2', 'thunderbolts': 'new avengers', 'the-fantastic-four-first-steps': 'fantastic 4' };
const KINDS = { short: 'one shot short kurzfilm', series: 'series show serie', film: 'film movie', event: 'film movie' };
const haystack = new Map(TITLES.map((t) => [t.id, ` ${plain([t.name, t.season && `season ${t.season} staffel ${t.season} s${t.season}`, t.ownPhase && `phase ${t.ownPhase}`, t.date?.slice(0, 4), t.setting, t.universes.map((u) => UNIVERSES[u].name).join(' '), KINDS[t.kind], EXTRA[t.id], ...CHARACTERS.filter((c) => c.in.includes(t.id)).map((c) => c.name)].filter(Boolean).join(' '))} `]));
export function search(query: string, order: Order) {
	const q = plain(query), words = q.split(' ').filter(Boolean), one = words.join(''); if (!words.length) return ORDERS[order];
	/* A short number stands for itself: "loki 2" is not 2021. After "phase" or "season" it belongs to that word. */
	const fits = (hay: string, w: string, i: number) => (/^s?\d{1,2}$/.test(w) ? hay.includes(` ${/^(phase|season|staffel)$/.test(words[i - 1] ?? '') ? words[i - 1] + ' ' : ''}${w} `) : hay.includes(' ' + w));
	/** Written as one word: "xmen", "ironman" */
	const joined = (t: Title) => (one.length > 2 && tight(t.name).startsWith(one)) || (one.length > 3 && tight(t.name).includes(one));
	const rank = (t: Title) => { const n = plain(t.name); return n.startsWith(q) || tight(t.name).startsWith(one) ? 0 : words.every((w, i) => fits(` ${n}${t.season ? ` season ${t.season} staffel ${t.season} s${t.season}` : ''} `, w, i)) || joined(t) ? 1 : 2; };
	return ORDERS[order].filter((t) => words.every((w, i) => fits(haystack.get(t.id)!, w, i)) || joined(t)).map((t) => [t, rank(t)] as const).sort((a, b) => a[1] - b[1]).map(([t]) => t);
}
/** Of these titles the one at this place in the order, or the next one after it */
export const nearest = (order: Order, list: Title[], id: string) => { const at = positionOf(order, id), i = list.findIndex((t) => positionOf(order, t.id) >= at); return i < 0 ? list.length - 1 : i; };
