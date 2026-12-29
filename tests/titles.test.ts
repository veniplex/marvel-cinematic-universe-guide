import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BY_ID, CHARACTERS, ORDERS, ROWS, TITLES, day, episodeKey, get, isSoon, leadsTo, lengthShare, named, nearest, phaseTitles, rowsOf, search, typeLabel, worldLabel, type Details } from '../src/lib/titles.ts';
import { guessRegion } from '../src/lib/region.ts';
import { scoreOf } from '../src/lib/score.ts';
import { STONES } from '../src/lib/stones.ts';
import { TEAMS } from '../src/lib/teams.ts';
import { ARCS, SHORTS, EVENTS } from '../src/lib/universes.ts';

const details = (id: string) => JSON.parse(readFileSync(`src/lib/data/details/${id}.json`, 'utf8')) as Details;

describe('titles', () => {
	it('are complete and only point to titles that exist', () => {
		expect(TITLES).toHaveLength(149); expect(BY_ID.size).toBe(149);
		for (const id of [...ARCS.flat(), ...SHORTS, ...EVENTS, ...TITLES.flatMap((t) => t.need)]) expect(BY_ID.has(id), id).toBe(true);
	});
	it('have pictures and details, and their episodes match the ticks', () => {
		for (const t of TITLES) {
			if (t.still) expect(existsSync(`static/img/still/${t.id}-1280.avif`), t.id).toBe(true); expect(existsSync(`static/img/og/${t.id}.jpg`), `share picture of ${t.id}`).toBe(true);
			expect(existsSync(`static/img/poster/${t.id}-600.avif`), t.id).toBe(true);
			const eps = details(t.id).episodes; if (t.seasons) expect(eps.map((e) => episodeKey(t, e.season, e.number)).sort(), t.id).toEqual([...t.units].sort());
		}
	});
	it('show faces and episode pictures that are there, and nobody from behind the camera', () => {
		for (const t of TITLES) { const d = details(t.id); for (const c of d.cast ?? []) { if (c.pic) expect(existsSync(`static/img/face/${c.pic}.avif`), `${c.name} in ${t.id}`).toBe(true); expect(c.role, t.id).not.toMatch(/archive|stand-in|puppet|uncredited|double$/i); } for (const x of d.episodes) if (x.still) expect(existsSync(`static/img/ep/${x.still}.avif`), `${t.id} ${x.season}x${x.number}`).toBe(true); }
	});
	it('use the watch keys of mcu.guide', () => { expect(get('iron-man').units).toEqual(['iron-man']); expect(get('daredevil-s1').units[0]).toBe('ep:61889:1:1'); });
	it('never share a watch key', () => { const all = TITLES.flatMap((t) => t.units); expect(new Set(all).size).toBe(all.length); });
});
describe('lengths and characters', () => {
	it('series are as long as their episodes together', () => { for (const t of TITLES) { if (t.seasons && !isSoon(t)) { expect(t.mins, t.id).toHaveLength(t.units.length); expect(t.mins!.reduce((a, b) => a + b), t.id).toBe(t.min); } else if (!isSoon(t)) expect(t.min, t.id).toBeGreaterThan(0); } });
	it('every character belongs to one team', () => { expect(TEAMS.flatMap((t) => t.ids).sort()).toEqual(CHARACTERS.map((c) => c.id).sort()); });
	it('every character has a round picture to choose', () => { for (const c of CHARACTERS) expect(existsSync(`static/img/me/${c.id}.avif`), c.id).toBe(true); });
	it('supporting cast of a series is there, however short the part', () => {
		const roles = (id: string) => details(id).cast!.map((c) => c.role).join();
		for (const [t, r] of [['eyes-of-wakanda', 'Noni'], ['hawkeye', 'Yelena'], ['luke-cage-s1', 'Cottonmouth'], ['loki-s1', 'Sylvie'], ['loki-s1', 'He Who Remains'], ['wandavision', 'Agatha Harkness'], ['she-hulk', 'Daredevil'], ['x-men-animated', 'Magneto']]) expect(roles(t), t).toContain(r);
	});
	it('characters stand in the titles they appear in, namesakes do not', () => {
		const has = (t: string, c: string) => get(t).characters.includes(c);
		for (const [t, c] of [['x-men', 'professor-x'], ['logan', 'professor-x'], ['black-widow', 'red-guardian'], ['iron-man', 'happy-hogan'], ['echo', 'daredevil'], ['iron-man-3', 'hulk'], ['the-avengers', 'thanos']]) expect(has(t, c), `${c} in ${t}`).toBe(true);
		for (const [t, c] of [['logan', 'war-machine'], ['guardians-of-the-galaxy-vol-2', 'quake'], ['the-amazing-spider-man-2', 'mystique'], ['hawkeye', 'loki']]) expect(has(t, c), `${c} in ${t}`).toBe(false);
	});
});
describe('orders', () => {
	it('hold every title once', () => { for (const o of ['story', 'release'] as const) { expect(new Set(ORDERS[o]).size).toBe(149); expect(ROWS[o].filter((r) => r.type === 'title')).toHaveLength(149); } });
	it('titles beside the line change sides every time, filtered or not', () => {
		for (const o of ['story', 'release'] as const) for (const list of [ORDERS[o], ORDERS[o].filter((t) => !t.universes.includes('mcu'))]) {
			const sides = rowsOf(o, list).flatMap((r) => (r.type === 'title' && r.side ? [r.side] : [])); expect(sides.every((s, i) => !i || s === -sides[i - 1])).toBe(true);
		}
	});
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
describe('where to watch', () => {
	it('leads somewhere for every title that is out', () => { for (const t of TITLES) if (!isSoon(t)) expect(t.tmdb || details(t.id).watch, t.id).toBeTruthy(); });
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
describe('cards', () => {
	it('score is the median of the ratings there are', () => {
		expect(scoreOf({ imdb: '7.9', rt: '94', mc: '79' })).toBe(79); expect(scoreOf({ imdb: '7.0', rt: '66', mc: '66' })).toBe(66);
		expect(scoreOf({ imdb: '6.6', rt: '86' })).toBe(76); expect(scoreOf({ imdb: '7.3' })).toBe(73); expect(scoreOf({})).toBeUndefined();
		for (const t of TITLES) { const r = details(t.id).ratings; expect(t.score, t.id).toBe(scoreOf(r)); expect(r.mc, t.id).not.toBe('0'); }
	});
	it('bring in one Infinity Stone each, all in the Infinity Saga', () => { expect(new Set(STONES.map((s) => s.film)).size).toBe(STONES.length); for (const s of STONES) expect(get(s.film).ownPhase, s.id).toBeLessThan(4); });
	it('name type and universe', () => {
		expect(['iron-man', 'item-47', 'loki-s2', 'werewolf-by-night', 'team-thor', 'whih-newsfront', 'marvel-zombies-the-winter-soldier'].map((id) => typeLabel(get(id)))).toEqual(['Film', 'One-Shot', 'Series, Season 2', 'Special', 'Short film', 'Web series, Season 1', 'Special']);
		expect(['logan', 'x-men-97-s1', 'deadpool-and-wolverine'].map((id) => worldLabel(get(id)))).toEqual(['X-Men universe', 'Animated X-Men universe', '2 universes meet']);
	});
});

describe('search finds what is meant', () => {
	const ids = (q: string, order: 'story' | 'release' = 'story') => search(q, order).map((t) => t.id);
	it('by whole short numbers', () => { expect(ids('loki 2')[0]).toBe('loki-s2'); expect(ids('loki season 1')[0]).toBe('loki-s1'); expect(ids('loki staffel 1')[0]).toBe('loki-s1'); expect(ids('phase 2')).toHaveLength(6); expect(ids('iron man 2')[0]).toBe('iron-man-2'); });
	it('written as one word', () => { expect(ids('xmen')[0]).toMatch(/^x-men/); expect(ids('spiderman').filter((x) => /spider-man/.test(x)).length).toBeGreaterThan(8); expect(ids('antman').slice(0, 3).every((x) => x.startsWith('ant-man'))).toBe(true); });
	it('only where words begin', () => { expect(ids('ant')).not.toContain('the-fantastic-four-first-steps'); expect(ids('ant')[0]).toBe('ant-man'); });
	it('the same in both orders, each in its own', () => { for (const q of ['thor', 'hulk', '2012', 'spider']) { expect(ids(q).sort()).toEqual(ids(q, 'release').sort()); expect(ids(q).length).toBeGreaterThan(0); } });
	it('characters too', () => { expect(named('Spider-Man', 'spiderman')).toBe(true); expect(named('Iron Man', 'man')).toBe(true); expect(named('Mantis', 'ant')).toBe(false); });
	it('and the nearest place for what is hidden', () => { const l = ORDERS.release.filter((t) => t.id !== 'thor'); expect(l[nearest('release', l, 'thor')]).toBe(ORDERS.release[ORDERS.release.findIndex((t) => t.id === 'thor') + 1]); });
});

describe('bars of the strip', () => {
	it('are as high as titles are long', () => { const known = TITLES.filter((t) => t.min).sort((a, b) => a.min! - b.min!); known.forEach((t, i) => i && expect(lengthShare(t)).toBeGreaterThanOrEqual(lengthShare(known[i - 1]))); expect(lengthShare(known.at(-1)!)).toBe(1); expect(lengthShare(get('avengers-endgame'))).toBeGreaterThan(lengthShare(get('thor'))); });
	it('take a fitting length where none is known yet', () => { expect(lengthShare(get('x-men-97-s4'))).toBe(lengthShare(get('x-men-97-s2'))); for (const t of TITLES) expect(lengthShare(t)).toBeGreaterThan(0); });
});
