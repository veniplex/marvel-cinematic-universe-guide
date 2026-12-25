import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BY_ID, ORDERS, ROWS, TITLES, day, episodeKey, get, isSoon, leadsTo, phaseTitles, search, type Details } from '../src/lib/titles.ts';
import { guessRegion } from '../src/lib/region.ts';
import { ARCS, SHORTS, EVENTS } from '../src/lib/universes.ts';

const details = (id: string) => JSON.parse(readFileSync(`src/lib/data/details/${id}.json`, 'utf8')) as Details;

describe('titles', () => {
	it('are complete and only point to titles that exist', () => {
		expect(TITLES).toHaveLength(149); expect(BY_ID.size).toBe(149);
		for (const id of [...ARCS.flat(), ...SHORTS, ...EVENTS, ...TITLES.flatMap((t) => t.need)]) expect(BY_ID.has(id), id).toBe(true);
	});
	it('have pictures and details, and their episodes match the ticks', () => {
		for (const t of TITLES) {
			if (t.still) expect(existsSync(`static/img/still/${t.id}-1280.avif`), t.id).toBe(true);
			if (t.id !== 'the-daily-bugle') expect(existsSync(`static/img/poster/${t.id}-600.avif`), t.id).toBe(true);
			const eps = details(t.id).episodes; if (t.seasons) expect(eps.map((e) => episodeKey(t, e.season, e.number)).sort(), t.id).toEqual([...t.units].sort());
		}
	});
	it('use the watch keys of mcu.guide', () => { expect(get('iron-man').units).toEqual(['iron-man']); expect(get('daredevil-s1').units[0]).toBe('ep:61889:1:1'); });
	it('never share a watch key', () => { const all = TITLES.flatMap((t) => t.units); expect(new Set(all).size).toBe(all.length); });
});
describe('lengths and characters', () => {
	it('series are as long as their episodes together', () => { for (const t of TITLES) { if (t.seasons && !isSoon(t)) { expect(t.mins, t.id).toHaveLength(t.units.length); expect(t.mins!.reduce((a, b) => a + b), t.id).toBe(t.min); } else if (!isSoon(t)) expect(t.min, t.id).toBeGreaterThan(0); } });
	it('characters stand in the titles they appear in, namesakes do not', () => {
		const has = (t: string, c: string) => get(t).characters.includes(c);
		for (const [t, c] of [['x-men', 'professor-x'], ['logan', 'professor-x'], ['black-widow', 'red-guardian'], ['iron-man', 'happy-hogan'], ['echo', 'daredevil'], ['iron-man-3', 'hulk'], ['the-avengers', 'thanos']]) expect(has(t, c), `${c} in ${t}`).toBe(true);
		for (const [t, c] of [['logan', 'war-machine'], ['guardians-of-the-galaxy-vol-2', 'quake'], ['the-amazing-spider-man-2', 'mystique'], ['hawkeye', 'loki']]) expect(has(t, c), `${c} in ${t}`).toBe(false);
	});
});
describe('orders', () => {
	it('hold every title once', () => { for (const o of ['story', 'release'] as const) { expect(new Set(ORDERS[o]).size).toBe(149); expect(ROWS[o].filter((r) => r.type === 'title')).toHaveLength(149); } });
	it('release goes by date and through all six phases, the story has none', () => {
		const d = ORDERS.release.map((t) => (t.date ?? '9').padEnd(10, '~')); expect(d).toEqual([...d].sort());
		expect(ROWS.story.some((r) => r.type === 'phase')).toBe(false);
		expect(ROWS.release.filter((r) => r.type === 'phase').map((r) => r.phase)).toEqual([1, 2, 3, 4, 5, 6]);
	});
	it('phases hold exactly the titles Marvel lists, one after the other', () => {
		expect([1, 2, 3, 4, 5, 6].map((p) => phaseTitles(p).length)).toEqual([6, 6, 11, 18, 16, 13]);
		const all = ORDERS.release.flatMap((t) => t.ownPhase ?? []); expect(all).toEqual([...all].sort());
		for (const id of ['x-men-97-s1', 'agents-of-shield-s1', 'daredevil-s1', 'the-daily-bugle', 'item-47', 'venom', 'logan']) expect(get(id).ownPhase, id).toBeUndefined();
	});
	it('what a title needs comes before it in the story or came out earlier', () => { for (const t of TITLES) for (const n of t.need) expect(ORDERS.story.indexOf(get(n)) < ORDERS.story.indexOf(t) || (get(n).date ?? '9') < (t.date ?? '9'), `${t.id} needs ${n}`).toBe(true); });
	it('leads to other titles only', () => { for (const t of TITLES) expect(leadsTo(t.id)).not.toContain(t); });
});
describe('coming titles', () => {
	const story = (id: string) => ORDERS.story.indexOf(get(id)), release = (id: string) => ORDERS.release.indexOf(get(id));
	it('stand where they belong in both orders', () => {
		for (const [a, b] of [['daredevil-born-again-s2', 'daredevil-born-again-s3'], ['daredevil-born-again-s3', 'avengers-secret-wars'], ['avengers-secret-wars', 'x-men-2028'], ['x-men-2028', 'ghost-rider'], ['ghost-rider', 'black-panther-3'], ['x-men-97-s2', 'x-men-97-s3'], ['x-men-97-s3', 'x-men-97-s4'], ['whih-newsfront-s2', 'captain-america-civil-war'], ['marvel-zombies', 'marvel-zombies-the-winter-soldier']]) expect(story(a), `${a} before ${b}`).toBeLessThan(story(b));
		for (const [a, b] of [['avengers-doomsday', 'your-friendly-neighborhood-spider-man-s2'], ['your-friendly-neighborhood-spider-man-s2', 'daredevil-born-again-s3'], ['daredevil-born-again-s3', 'avengers-secret-wars'], ['black-panther-3', 'zodiac'], ['zodiac', 'armor-wars']]) expect(release(a), `${a} before ${b}`).toBeLessThan(release(b));
	});
	it('are not out as long as the day is unknown', () => { for (const t of TITLES) if ((t.date ?? '').length < 10) expect(isSoon(t), t.id).toBe(true); });
	it('show their date as exactly as it is known', () => { expect(day('2028')).toBe('2028'); expect(day('2027-10')).toBe('October 2027'); expect(day('2028-05-05')).toBe('5 May 2028'); expect(day(undefined)).toBe(''); });
});
describe('streaming', () => {
	it('has an icon for every service in both countries', () => { for (const t of TITLES) for (const w of Object.values(details(t.id).where ?? {})) for (const s of [...w.on, ...(w.buy ?? [])]) expect(existsSync(`static/img/on/${s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`), s).toBe(true); });
	it('guesses the country without asking', () => {
		expect(guessRegion('Europe/Berlin', ['en-US'])).toBe('DE'); expect(guessRegion('America/Los_Angeles', ['de-DE'])).toBe('US'); expect(guessRegion('Europe/Vienna', ['de-AT', 'en'])).toBe('DE'); expect(guessRegion('Europe/London', ['en-GB'])).toBe('US'); expect(guessRegion()).toBe('US');
	});
});
describe('search', () => {
	const first = (q: string) => search(q, 'story')[0]?.id;
	it('finds titles the way people type them', () => {
		expect(first('iron man')).toBe('iron-man'); expect(first('spiderman')).toMatch(/spider-man/); expect(first('x2')).toBe('x-men-2'); expect(first('loki s2')).toBe('loki-s2'); expect(first('no way')).toBe('spider-man-no-way-home'); expect(search('phase 4', 'release').length).toBeGreaterThan(10); expect(search('zzz', 'story')).toEqual([]);
	});
});
