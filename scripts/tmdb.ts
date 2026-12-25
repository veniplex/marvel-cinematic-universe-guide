/**
 * Adds cast, crew, tagline, genres and episode texts from TMDB to src/lib/data/details,
 * and collects the pictures they need in .cache/tmdb. Afterwards run scripts/people.py.
 * Run for new titles: npm run add -- <id> <id>, or without ids for all of them. Trailers, dates and ratings come from update.ts.
 * Run: node --env-file=.env scripts/tmdb.ts   (needs TMDB_API_KEY)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const KEY = process.env.TMDB_API_KEY; if (!KEY) throw new Error('TMDB_API_KEY is missing');
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
async function tmdb(path: string, more = ''): Promise<any> {
	for (let n = 0; ; n++) {
		const r = await fetch(`https://api.themoviedb.org/3/${path}?api_key=${KEY}&language=en-US${more}`).catch(() => null);
		if (r?.ok) return r.json(); if (r?.status === 404) return null; if (n > 4) throw new Error(`${r?.status} ${path}`);
		await new Promise((f) => setTimeout(f, 800 * (n + 1)));
	}
}
async function each<T>(list: T[], many: number, f: (x: T) => Promise<void>) { const q = [...list]; await Promise.all(Array.from({ length: many }, async () => { for (let x; (x = q.shift()) !== undefined; ) await f(x); })); }

const only = process.argv.slice(2), pictures = new Set<string>(), roles: Record<string, any[]> = only.length && existsSync('.cache/roles.json') ? read('.cache/roles.json') : {};
const clean = (r: string) => r.replace(/\s*\((voice|archive footage|uncredited|credit only|cameo).*?\)/gi, '').trim();

await each(read('src/lib/data/titles.json') as any[], 8, async (t) => {
	if (!t.tmdb || (only.length && !only.includes(t.id))) return;
	const [type, id] = t.tmdb.split('/'), file = `src/lib/data/details/${t.id}.json`, d = read(file), movie = type === 'movie';
	const m = await tmdb(t.tmdb, `&append_to_response=${movie ? 'credits' : 'external_ids'}`); if (!m) { console.log('not found', t.id); return; }
	let cast: any[] = [], crew: any[] = [];
	if (movie) { cast = m.credits.cast; crew = m.credits.crew; }
	else for (const [n] of t.seasons ?? [[t.season ?? 1]]) {
		const s = await tmdb(`tv/${id}/season/${n}`, '&append_to_response=aggregate_credits'); if (!s) continue;
		for (const c of s.aggregate_credits?.cast ?? []) if (!cast.some((x) => x.id === c.id)) cast.push({ ...c, character: c.roles?.map((r: any) => r.character).filter(Boolean).slice(0, 2).join(' / ') });
		for (const e of s.episodes ?? []) { const mine = d.episodes.find((x: any) => x.season === n && x.number === e.episode_number); if (mine) { mine.about = e.overview || undefined; mine.still = e.still_path ? e.still_path.slice(1).replace(/\.\w+$/, '') : undefined; if (e.still_path) pictures.add('w300' + e.still_path); } }
	}
	cast = cast.filter((c) => c.character && !/On-Set|Stand-in|Additional Voices/i.test(c.character));
	if (!movie) cast.sort((a, b) => (b.total_episode_count ?? 0) - (a.total_episode_count ?? 0) || a.order - b.order);
	const fresh = (t.date ?? '9') > '2026-07'; // brand-new or upcoming: no surprise guests
	roles[t.id] = cast.slice(0, fresh ? 12 : 90).map((c) => ({ id: c.id, name: c.name, role: clean(c.character), quiet: /uncredited/i.test(c.character) }));
	d.cast = cast.filter((c) => !/uncredited|#\d/i.test(c.character)).slice(0, fresh ? 10 : 14).map((c) => { if (c.profile_path) pictures.add('w185' + c.profile_path); return { name: c.name, role: clean(c.character), pic: c.profile_path ? c.profile_path.slice(1).replace(/\.\w+$/, '') : undefined }; });
	const by = (movie ? crew.filter((c) => c.job === 'Director') : (m.created_by ?? [])).map((c: any) => c.name); d.by = [...new Set(by)].slice(0, 3); if (!d.by.length) delete d.by;
	d.tagline = ((t.season ?? 1) < 2 && m.tagline) || undefined; /* a series has only one, for its newest season */ d.genres = (m.genres ?? []).map((g: any) => g.name).slice(0, 3);
	writeFileSync(file, JSON.stringify(d, null, 1) + '\n');
});
writeFileSync('.cache/roles.json', JSON.stringify(roles));
mkdirSync('.cache/tmdb', { recursive: true });
console.log(pictures.size, 'pictures');
await each([...pictures], 24, async (p) => { const f = '.cache/tmdb/' + p.replace('/', '-'); if (existsSync(f)) return; const r = await fetch('https://image.tmdb.org/t/p/' + p).catch(() => null); if (r?.ok) writeFileSync(f, Buffer.from(await r.arrayBuffer())); else console.log('missing', p); });
