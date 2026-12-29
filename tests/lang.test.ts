import { globSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
vi.stubGlobal('addEventListener', () => {});
const de = (await import('../src/lib/de.ts')).default;
const { T, lang, plural } = await import('../src/lib/lang.svelte.ts');
const { NEXT_SAGA, SAGAS, TITLES, day, get, settingLabel, typeLabel, worldName } = await import('../src/lib/titles.ts');
const { BADGES } = await import('../src/lib/stats.ts');
const { PACKS } = await import('../src/lib/packs.ts');
const { TEAMS } = await import('../src/lib/teams.ts');
const { STONES, WORDS } = await import('../src/lib/stones.ts');
const { UNIVERSES, nameIn } = await import('../src/lib/universes.ts');

/** Every text in quotes inside T(...), up to its first comma */
function texts() {
	const all = new Set<string>();
	for (const f of globSync('src/**/*.{ts,svelte}')) {
		if (/de\.ts$|lang\.svelte/.test(f)) continue; const s = readFileSync(f, 'utf8');
		for (const m of s.matchAll(/(?<![\w.])T\(/g)) for (let i = m.index + 2, deep = 1; deep && i < s.length; i++) {
			const q = s[i] === "'" && /^'((?:[^'\\\n]|\\.)*)'/.exec(s.slice(i, i + 400));
			if (q) { const compared = /===? $/.test(s.slice(i - 5, i)); i += q[0].length - 1; if (!compared && !/^(auth\/|$)/.test(q[1])) all.add(q[1]); }
			else if ('({'.includes(s[i])) deep++; else if (')}'.includes(s[i])) deep--; else if (s[i] === ',' && deep === 1) break;
		}
		for (const m of s.matchAll(/plural\([^\n]{0,60}?'([a-z ]+)'\)/g)) all.add(m[1]).add(m[1] + 's');
	}
	return all;
}
describe('German', () => {
	it('has every text of the code', () => { const all = texts(); expect(all.size).toBeGreaterThan(200); expect([...all].filter((t) => !(t in de))).toEqual([]); });
	it('has every text that comes from lists', () => {
		const genres = new Set(globSync('src/lib/data/details/*.json').flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).genres ?? []));
		const all = [...BADGES.flatMap((b) => [b.name, b.text]), ...PACKS.flatMap((p) => [p.name, p.text]), ...SAGAS.map((s) => s.name), NEXT_SAGA.name, ...TEAMS.map((t) => t.name), ...WORDS.slice(1), ...STONES.map((s) => s.name), ...genres, ...Object.values(UNIVERSES).map((u) => u.name).filter((n) => n !== 'MCU'), ...TITLES.flatMap((t) => t.universes.map((u) => nameIn(t.id, u))).filter((n) => n !== 'MCU'), ...TITLES.map((t) => t.setting).filter((s) => /^\D+$/.test(s))];
		const errors = [...readFileSync('src/lib/account.svelte.ts', 'utf8').matchAll(/'auth\/[\w-]+': '([^']+)'/g), ...readFileSync('src/lib/sync.ts', 'utf8').matchAll(/on\.error\('([^']+)'\)/g)].map((m) => m[1]);
		expect(errors.length).toBeGreaterThan(5); expect([...new Set([...all, ...errors])].filter((t) => !(t in de))).toEqual([]);
	});
	/* How much is there is up to TMDB, so gaps must not hold up the daily update */
	it('has German texts only for titles and episodes there are', () => {
		const lost: string[] = [], files = globSync('src/lib/data/de/*.json'); expect(files.length).toBeGreaterThan(100);
		for (const f of files) {
			const id = f.split('/').at(-1)!.slice(0, -5), g = JSON.parse(readFileSync(f, 'utf8')); if (!TITLES.some((t) => t.id === id)) { lost.push(id); continue; }
			const there = JSON.parse(readFileSync(`src/lib/data/details/${id}.json`, 'utf8')).episodes.map((e: { season: number; number: number }) => `${e.season}.${e.number}`);
			for (const k of [...Object.keys(g.episodes ?? {}), ...Object.keys(g.titles ?? {})]) if (!there.includes(k)) lost.push(`${id} ${k}`);
		}
		expect(lost).toEqual([]);
	});
	it('keeps the places to fill in', () => { const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(); expect(Object.entries(de).filter(([a, b]) => holes(a) !== holes(b))).toEqual([]); });
	describe('in use', () => {
		beforeAll(() => lang.set('de'));
		it('reaches titles, numbers and dates', () => {
			expect(get('loki-s1').label).toBe('Loki, Staffel 1'); expect(typeLabel(get('loki-s1'))).toBe('Serie, Staffel 1'); expect(plural(1, 'episode')).toBe('1 Folge'); expect(plural(3, 'episode')).toBe('3 Folgen');
			expect(day('2012-05-04')).toBe('4. Mai 2012'); expect(settingLabel(get('eyes-of-wakanda'))).toBe('Spielt 1260 v. Chr.–1896'); expect(worldName(get('logan'), 'fox')).toBe('X-Men-Universum'); expect(T('Next up')).toBe('Als Nächstes');
		});
		it('goes back to English', async () => { await lang.set('en'); expect(get('loki-s1').label).toBe('Loki, Season 1'); expect(day('2012-05-04')).toBe('4 May 2012'); });
	});
});
