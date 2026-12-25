/**
 * Opens every outgoing link and checks that it leads to the right title: npm run check:links [rt|mc|imdb|trailer|home]
 * Rating pages must name the title and one of its actors or makers, IMDb numbers the title and year. Needs OMDB_API_KEY for IMDb.
 */
import { readFileSync } from 'node:fs';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')), titles = read('src/lib/data/titles.json') as any[], only = process.argv.slice(2), want = (k: string) => !only.length || only.includes(k);
const plain = (s = '') => s.replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/marvel'?s (?!-|reviews|\|)(?=\S)/g, '').replace(/[^a-z0-9]+/g, '');
const jobs: (() => Promise<void>)[] = [], bad: string[] = []; let good = 0;
const get = (u: string) => fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(25_000) }).catch(() => null);
const tell = (ok: boolean, text: string) => { if (ok) good++; else bad.push(text); };
const once = new Set<string>(), open = (kind: string, url: string | undefined, of: string, check: (r: Response) => Promise<string>) => { if (!url || !want(kind) || once.has(url)) return; once.add(url); jobs.push(async () => { const r = await get(url), why = r ? (r.ok ? await check(r) : `answers ${r.status}`) : 'no answer'; tell(!why, `${kind} ${of}: ${why} ${url}`); }); };
for (const t of titles) {
	const d = read(`src/lib/data/details/${t.id}.json`), tv = t.tmdb?.startsWith('tv'), people = [...(d.cast ?? []).slice(0, 12).map((c: any) => c.name), ...(d.by ?? [])].map((x: string) => plain(x));
	const same = async (r: Response) => { const html = await r.text(), title = html.match(/<title>([^<|]*)/)?.[1] ?? ''; return !plain(title).includes(plain(t.name)) ? `is called "${title.trim()}"` : people.length && !people.some((p) => plain(html).includes(p)) ? `nobody from the cast on "${title.trim()}"` : ''; };
	const n = tv ? (t.season ?? (t.seasons?.length === 1 ? 1 : 0)) : 0;
	open('rt', d.rt && `https://www.rottentomatoes.com/${d.rt}${n ? `/s${String(n).padStart(2, '0')}` : ''}`, t.id, same);
	open('mc', d.mc && `https://www.metacritic.com/${d.mc}${n ? `/season-${n}` : ''}/`, t.id, same);
	open('trailer', d.trailer && `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${d.trailer}`, t.id, async (r) => { const v = await r.json(); if (process.env.SHOW) console.log(t.id, '|', v.title, '|', v.author_name); return ''; });
	/* The only homepages the site links to. The TMDB pages come from TMDB itself, which turns scripts away. */
	if (/disneyplus|netflix/.test(d.home ?? '')) open('home', d.home, t.id, async (r) => { const title = (await r.text()).match(/<title>([^<]*)/)?.[1] ?? ''; return plain(title).includes(plain(t.name)) ? '' : `is called "${title}"`; });
	if (want('imdb') && d.imdb && process.env.OMDB_API_KEY) jobs.push(async () => { const o = await (await get(`https://www.omdbapi.com/?i=${d.imdb}&apikey=${process.env.OMDB_API_KEY}`))?.json().catch(() => null), y = +(d.episodes[0]?.date ?? t.date ?? '0').slice(0, 4); tell(o && (plain(o.Title).includes(plain(t.name)) || plain(t.name).includes(plain(o.Title))) && (!(+o.Year.slice(0, 4)) || !y || tv && t.season > 1 || Math.abs(+o.Year.slice(0, 4) - y) < 2), `imdb ${t.id}: ${d.imdb} is "${o?.Title}" ${o?.Year}`); });
}
await Promise.all(Array.from({ length: 8 }, async () => { for (let j; (j = jobs.shift()); ) await j(); }));
console.log(`${good} links are right, ${bad.length} to look at\n${bad.sort().join('\n')}`);
