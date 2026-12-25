/**
 * Keeps src/lib/data up to date. A failed or empty answer never removes a known value.
 *
 *   npm run update:ratings   IMDb, Rotten Tomatoes and Metacritic (daily)
 *   npm run update:data      dates, episodes, running times, streaming services and trailers from TMDB (weekly)
 *
 * Needs TMDB_API_KEY and OMDB_API_KEY in .env. On GitHub, .github/workflows/update-data.yml runs both.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { REGIONS as COUNTRIES } from '../src/lib/region.ts';

const { TMDB_API_KEY, OMDB_API_KEY } = process.env, jobs = process.argv.slice(2), today = new Date().toISOString().slice(0, 10);
const REGIONS = Object.keys(COUNTRIES), DATA = 'src/lib/data', read = (f: string) => JSON.parse(readFileSync(f, 'utf8')), titles = read(`${DATA}/titles.json`) as any[];
const details = new Map<string, any>(titles.map((t) => [t.id, existsSync(`${DATA}/details/${t.id}.json`) ? read(`${DATA}/details/${t.id}.json`) : { overview: '', ratings: {}, episodes: [] }]));
const changes: string[] = [], problems: string[] = [];
/** Sets a value only if there is one, and notes what changed */
function put(o: any, key: string, value: unknown, where: string) {
	if (value === undefined || value === null || value === '' || JSON.stringify(o[key]) === JSON.stringify(value)) return;
	if (o[key] !== undefined && typeof value !== 'object') changes.push(`${where} ${key}: ${o[key]} -> ${value}`); o[key] = value;
}
const wait = (ms: number) => new Promise((f) => setTimeout(f, ms));
async function get(url: string, as: 'json' | 'text' = 'json'): Promise<any> {
	for (let n = 0; n < 4; n++) {
		const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(25_000) }).catch(() => null);
		if (r?.ok) return r[as](); if (r && r.status < 500 && r.status !== 429) return null; await wait(1200 * (n + 1));
	}
	return null;
}
async function each<T>(list: T[], many: number, f: (x: T) => Promise<void>) { const q = [...list]; await Promise.all(Array.from({ length: many }, async () => { for (let x; (x = q.shift()) !== undefined; ) await f(x).catch((e) => problems.push(String(e))); })); }
const tmdb = (path: string, more = '') => get(`https://api.themoviedb.org/3/${path}?api_key=${TMDB_API_KEY}&language=en-US${more}`);
const omdb = async (query: string) => { const d = await get(`https://www.omdbapi.com/?${query}&apikey=${OMDB_API_KEY}`); return d?.Response === 'True' ? d : null; };
export const icon = (service: string) => service.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---- TMDB ---- */
/** Official dates that TMDB lists differently */
const OFFICIAL: Record<string, string> = { 'spider-man-3': '2007-05-04', 'thor-love-and-thunder': '2022-07-08' };
/** The day Marvel names: first showing in US cinemas, otherwise the US start on a streaming service or TV. Premieres do not count. */
function released(m: any): string | undefined {
	const us = m.release_dates?.results?.find((r: any) => r.iso_3166_1 === 'US')?.release_dates ?? [], first = (...types: number[]) => us.filter((r: any) => types.includes(r.type) && !/re-?release|anniversary|imax only/i.test(r.note ?? '')).map((r: any) => r.release_date.slice(0, 10)).sort()[0];
	const cinema = first(3) ?? first(2), other = first(4, 5, 6);
	/* Short films: a much later date is only their arrival on Disney+ */
	return cinema ?? (other && +new Date(other) - +new Date(m.release_date || other) < 60 * 864e5 ? other : m.release_date || undefined);
}
const clip = (v: any) => { const l = (v?.results ?? []).filter((x: any) => x.site === 'YouTube' && /Trailer|Teaser/.test(x.type)); return (l.find((x: any) => x.official && x.type === 'Trailer') ?? l.find((x: any) => x.type === 'Trailer') ?? l[0])?.key; };
const services = (l: any[] = []) => [...new Map(l.sort((a, b) => a.display_priority - b.display_priority).map((p) => [p.provider_name as string, p.logo_path as string]))];

async function data() {
	if (!TMDB_API_KEY) throw new Error('TMDB_API_KEY is missing');
	const logos = new Map<string, string>();
	await each(titles.filter((t) => t.tmdb), 8, async (t) => {
		const d = details.get(t.id), movie = t.tmdb.startsWith('movie'), id = t.tmdb.split('/')[1];
		const m = await tmdb(t.tmdb, `&append_to_response=videos,external_ids,watch/providers${movie ? ',release_dates' : ',content_ratings'}`); if (!m) { problems.push(`TMDB does not answer for ${t.id}`); return; }
		const soon = (t.date ?? '9') > today;
		const story = (text?: string) => { text = text?.replace(/\s*(Plot )?TBA\.$/, ''); if (text && t.id !== 'black-panther-3' /* gives away the end of the film before */ && (!d.overview || (soon && text.length > 60))) put(d, 'overview', text, t.id); };
		put(d, 'imdb', d.imdb ?? (m.imdb_id || m.external_ids?.imdb_id), t.id); if (!d.home) put(d, 'home', m.homepage, t.id); if (!d.trailer && !(t.season > 1)) put(d, 'trailer', clip(m.videos), t.id);
		if (movie) { story(m.overview); put(t, 'date', OFFICIAL[t.id] ?? released(m), t.id); if (m.runtime) put(t, 'min', m.runtime, t.id); }
		else for (const n of t.seasons?.map((s: number[]) => s[0]) ?? [t.season ?? 1]) {
			const s = await tmdb(`tv/${id}/season/${n}`, '&append_to_response=videos'); story(s?.overview || (t.season && t.season > 1 ? '' : m.overview)); const eps = (s?.episodes ?? []) as any[]; if (!eps.some((e) => e.air_date)) continue;
			if (!d.trailer) put(d, 'trailer', clip(s.videos), t.id);
			/* A finished season keeps its number of episodes: somebody may have ticked them all */
			const mine = t.seasons?.find((x: number[]) => x[0] === n), last = d.episodes.findLast((e: any) => e.season === n)?.date;
			if (!mine) t.seasons = [...(t.seasons ?? []), [n, eps.length]]; else if ((!last || last > new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)) && eps.length > mine[1]) { changes.push(`${t.id} season ${n}: ${mine[1]} -> ${eps.length} episodes`); mine[1] = eps.length; }
			for (const e of eps.filter((e) => e.episode_number <= t.seasons.find((x: number[]) => x[0] === n)[1])) {
				let x = d.episodes.find((y: any) => y.season === n && y.number === e.episode_number); if (!x) d.episodes.push((x = { season: n, number: e.episode_number, title: e.name }));
				const w = `${t.id} ${n}x${e.episode_number}`; if ((x.date ?? '9') > today || /^Episode \d+$/.test(x.title)) put(x, 'title', e.name, w); put(x, 'date', e.air_date, w); put(x, 'min', e.runtime || undefined, w); if (!x.about) put(x, 'about', e.overview, w);
				if (!x.still && e.still_path) { const f = e.still_path.slice(1).replace(/\.\w+$/, ''); if (existsSync(`static/img/ep/${f}.avif`)) x.still = f; }
				if (!x.imdb && e.air_date && e.air_date <= today) put(x, 'imdb', (await tmdb(`tv/${id}/season/${n}/episode/${e.episode_number}/external_ids`))?.imdb_id, w);
			}
			d.episodes.sort((a: any, b: any) => a.season - b.season || a.number - b.number);
			if (n === (t.seasons[0]?.[0] ?? n)) put(t, 'date', d.episodes[0].date, t.id);
		}
		/* Age rating of each country */
		for (const c of REGIONS) { const list = (movie ? m.release_dates : m.content_ratings)?.results?.find((r: any) => r.iso_3166_1 === c), age = movie ? list?.release_dates.map((r: any) => r.certification).find(Boolean) : list?.rating; if (age && age !== 'NR') d.age = { ...d.age, [c]: age }; }
		/* Services come and go, so a real answer replaces the list */
		const w = m['watch/providers']?.results; if (!w || !t.date || t.date.length < 10 || t.date > today) return;
		const old = d.where ?? {}; d.where = {};
		for (const c of REGIONS) {
			const here = w[c] ?? {}, on = services([...(here.flatrate ?? []), ...(here.free ?? []), ...(here.ads ?? [])]), buy = on.length ? [] : services([...(here.rent ?? []), ...(here.buy ?? [])]).slice(0, 6), names = on.map((x) => x[0]);
			if (names.join() !== (old[c]?.on ?? []).join()) changes.push(`${t.id} in ${c}: ${old[c]?.on.join(', ') || 'nowhere'} -> ${names.join(', ') || 'nowhere'}`);
			d.where[c] = { on: names, ...(buy.length && { buy: buy.map((x) => x[0]) }), ...(here.link && { link: here.link }) }; for (const [name, logo] of [...on, ...buy]) logos.set(name, logo);
		}
	});
	/* Length of a series: the sum of its episodes, one value per unit */
	for (const t of titles) if (t.seasons) {
		const mins = t.seasons.flatMap(([s, n]: number[]) => Array.from({ length: n }, (_, i) => details.get(t.id).episodes.find((e: any) => e.season === s && e.number === i + 1)?.min ?? 0)), sum = mins.reduce((a: number, b: number) => a + b, 0);
		if (sum) { put(t, 'mins', mins, t.id); put(t, 'min', sum, t.id); }
	}
	await each([...logos], 6, async ([name, logo]) => { const f = `static/img/on/${icon(name)}.webp`; if (existsSync(f)) return; const r = await fetch(`https://image.tmdb.org/t/p/w92${logo}`); // browsers go by the content, not by the ending
		 if (r.ok) writeFileSync(f, Buffer.from(await r.arrayBuffer())); else problems.push(`no icon for ${name}`); });
}

/* ---- Ratings ---- */
const plain = (s: string) => s.replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/^marvel'?s /, '').replace(/[^a-z0-9]+/g, '');
const pageTitle = (html: string) => (html.match(/<title>([^<|]*)/)?.[1] ?? '').replace(/ Reviews - Metacritic.*$/, '').trim();
/** Ratings of films from OMDb; seasons, and what OMDb does not know, from the page of the title itself */
const score = {
	rt: (html: string) => { const block = html.match(/"criticsScore":\{[^}]*\}/)?.[0] ?? ''; return block.match(/"scorePercent":"(\d{1,3})%"/)?.[1] ?? block.match(/"score":"(\d{1,3})"/)?.[1]; },
	mc: (html: string) => html.match(/"ratingValue":\s*"?(\d{1,3})\b/)?.[1]
};
const site = { rt: 'https://www.rottentomatoes.com/', mc: 'https://www.metacritic.com/' };
export const pageOf = (kind: 'rt' | 'mc', path: string, season?: number) => site[kind] + path + (kind === 'rt' ? (season ? `/s${String(season).padStart(2, '0')}` : '') : season ? `/season-${season}/` : '/');
/** Other shows and films share these names, so a page only counts if it names somebody from the cast */
const right = (html: string | null, t: any) => { const d = details.get(t.id), people = [...(d.cast ?? []).slice(0, 12).map((c: any) => c.name), ...(d.by ?? [])]; return !!html && plain(pageTitle(html)).includes(plain(t.name)) && (!people.length || people.some((p) => plain(html).includes(plain(p)))); };
/** Finds the page of a title that has none yet: name, cast, and the year where the site shows one, have to match */
async function find(kind: 'rt' | 'mc', t: any): Promise<string | undefined> {
	const tv = t.tmdb.startsWith('tv'), year = +(details.get(t.id).episodes[0]?.date ?? t.date).slice(0, 4), name = plain(t.name);
	if (kind === 'rt') {
		const html = (await get(`${site.rt}search?search=${encodeURIComponent(t.name)}`, 'text')) ?? '';
		for (const row of html.split('<search-page-media-row').slice(1)) {
			const href = row.match(/href="https:\/\/www\.rottentomatoes\.com\/((?:m|tv)\/[^"]+)"/)?.[1], label = row.match(/slot="title"[^>]*>\s*([^<]+)/)?.[1] ?? '', y = +(row.match(/(?:release|start)-year="(\d{4})"/)?.[1] ?? 0);
			if (href?.startsWith(tv ? 'tv/' : 'm/') && plain(label) === name && (tv && t.season > 1 ? true : Math.abs(y - year) < 2)) { if (right(await get(pageOf('rt', href, tv ? (t.season ?? 1) : undefined), 'text'), t)) return href; }
		}
		return;
	}
	const slug = t.name.normalize('NFD').replace(/[\u0300-\u036f'’*.:]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
	for (const s of tv ? [slug, `marvels-${slug}`] : [`${slug}-${year}`, slug]) { const path = `${tv ? 'tv' : 'movie'}/${s}`, html = await get(pageOf('mc', path, tv ? t.season : undefined), 'text'); if (right(html, t) && (tv || Math.abs(+(html.match(/"datePublished":"(\d{4})/)?.[1] ?? 0) - year) < 2)) return path; }
}
async function ratings() {
	if (!OMDB_API_KEY) problems.push('OMDB_API_KEY is missing: films are read from the pages instead');
	const zip = await fetch('https://datasets.imdbws.com/title.ratings.tsv.gz').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null), imdb = new Map<string, string>();
	if (zip) for (const line of gunzipSync(Buffer.from(zip)).toString('utf8').split('\n').slice(1)) { const [id, value] = line.split('\t', 2); imdb.set(id, value); } else problems.push('IMDb file not available');
	await each(titles.filter((t) => t.tmdb && t.date && t.date.length > 4 && t.date <= today), 5, async (t) => {
		const d = details.get(t.id), tv = t.tmdb.startsWith('tv'), short = !tv && (t.min ?? 99) < 40;
		put(d.ratings, 'imdb', imdb.get(d.imdb), t.id);
		for (const e of d.episodes) put(e, 'rating', imdb.get(e.imdb), `${t.id} ${e.season}x${e.number}`);
		if (short) return;
		const film = !tv && OMDB_API_KEY && d.imdb ? await omdb(`i=${d.imdb}`) : null, from = { rt: film?.Ratings?.find((r: any) => r.Source === 'Rotten Tomatoes')?.Value.replace('%', ''), mc: /^\d+$/.test(film?.Metascore) ? film.Metascore : undefined };
		for (const kind of ['rt', 'mc'] as const) {
			if (!d[kind]) put(d, kind, await find(kind, t), t.id);
			/* The page is the original: what it says counts, OMDb only fills in */
			const html = d[kind] ? await get(pageOf(kind, d[kind], tv ? (t.season ?? (kind === 'rt' && t.seasons?.length === 1 ? 1 : undefined)) : undefined), 'text') : null;
			put(d.ratings, kind, (right(html, t) ? score[kind](html) : undefined) ?? from[kind], t.id); if (!d.ratings[kind]) problems.push(`no ${kind} score: ${t.id}${d[kind] ? ` (${d[kind]})` : ', no page'}`);
			await wait(250);
		}
	});
}

if (!jobs.length || jobs.includes('data')) await data();
if (!jobs.length || jobs.includes('ratings')) await ratings();

/* ---- Save, with what the cards and the search need ---- */
const cards = read(`${DATA}/cards.json`), episodes: unknown[] = [];
for (const t of titles) {
	const d = details.get(t.id); writeFileSync(`${DATA}/details/${t.id}.json`, JSON.stringify(d, null, 1) + '\n');
	cards[t.id] = { ...cards[t.id], ...(d.ratings.imdb && { imdb: +d.ratings.imdb }) }; for (const e of d.episodes) episodes.push([t.id, e.season, e.number, e.title]);
}
writeFileSync(`${DATA}/titles.json`, '[\n' + titles.map((t) => JSON.stringify(t)).join(',\n') + '\n]\n'); writeFileSync(`${DATA}/cards.json`, JSON.stringify(cards)); writeFileSync(`${DATA}/episodes.json`, JSON.stringify(episodes));
const have = (f: (d: any) => unknown) => [...details.values()].filter(f).length;
console.log(`${changes.length} changes\n${changes.join('\n')}\n\n${problems.length} open\n${problems.join('\n')}\n\nOf ${titles.length} titles: IMDb ${have((d) => d.ratings.imdb)}, Rotten Tomatoes ${have((d) => d.ratings.rt)}, Metacritic ${have((d) => d.ratings.mc)}, streaming ${have((d) => d.where?.DE?.on.length)}, in the US ${have((d) => d.where?.US?.on.length)}`);
