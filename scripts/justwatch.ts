/**
 * The page of a title on JustWatch, for every country in region.ts. JustWatch has no public list of addresses, so likely ones are tried:
 * a page only counts if it carries the IMDb number of the title. The other countries are named by the page itself.
 */
import { REGIONS } from '../src/lib/region.ts';
const SITE = 'https://www.justwatch.com/';
/** Addresses that cannot be guessed from the name, checked by hand */
const KNOWN: Record<string, string> = {
	'iron-man-2': 'movie/iron-man-ii',
	'thor': 'movie/thor-god-of-thunder',
	'the-avengers': 'movie/avengers-assemble',
	'black-widow': 'movie/black-widow-2020',
	'spider-man-2': 'movie/spiderman-2',
	'the-amazing-spider-man-2': 'movie/the-amazing-spider-man-2-rise-of-electro',
	'venom-the-last-dance': 'movie/venom-3',
	'black-panther-wakanda-forever': 'movie/black-panther-ii',
	'the-marvels': 'movie/captain-marvel-2',
	'ant-man-quantumania': 'movie/ant-man-3',
	'the-wolverine': 'movie/x-men-origins-wolverine-2',
	'deadpool-and-wolverine': 'movie/deadpool-3',
	'captain-america-brave-new-world': 'movie/captain-america-new-world-order',
	'the-fantastic-four-first-steps': 'movie/the-fantastic-four-2023',
	'avengers-doomsday': 'movie/avengers-the-kang-dynasty',
	'agent-carter-one-shot': 'movie/marvel-one-shot-agent-carter',
	'the-consultant': 'movie/marvel-one-shot-the-consultant',
	'item-47': 'movie/marvel-one-shot-item-47',
	'all-hail-the-king': 'movie/marvel-one-shot-all-hail-the-king',
	'she-hulk': 'tv-show/she-hulk',
	'agatha-all-along': 'tv-show/agatha-house-of-harkness',
	'x-men-animated': 'tv-show/x-men',
	'your-friendly-neighborhood-spider-man-s1': 'tv-show/spider-man-freshman-year',
	'what-if-s2': 'tv-show/what-if-2021',
	'what-if-s3': 'tv-show/what-if-2021',
	'i-am-groot-s2': 'tv-show/i-am-groot-2022',
	'spider-man': 'movie/spider-man',
	'spider-man-3': 'movie/spider-man-3'
};
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f'\u2019.]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function justwatchOf(t: any, d: any, get: (url: string, as: 'text') => Promise<string | null>): Promise<Record<string, string> | undefined> {
	if (!d.imdb && !KNOWN[t.id]) return;
	const tv = t.tmdb?.startsWith('tv'), names = [t.name, t.name.replace(/&/g, ' '), t.name.replace(/[.'\u2019]/g, ' '), t.name.replace(/^[^:]+: /, '')].map(slug), year = +(d.episodes[0]?.date ?? t.date).slice(0, 4);
	const paths = KNOWN[t.id] ? [KNOWN[t.id]] : [...new Set(names.flatMap((n) => [n, `${n}-${year}`, `marvels-${n}`, `marvel-${n}`]))].flatMap((n) => (tv ? [`tv-show/${n}`] : [`movie/${n}`]));
	for (const path of paths) {
		const show = await get(`${SITE}us/${path}`, 'text'); await new Promise((f) => setTimeout(f, 400));
		if (!show || (!KNOWN[t.id] && !new RegExp(`\\b${d.imdb}\\b`).test(show))) continue;
		/* A season has a page of its own */
		const html = (tv && t.season && (await get(`${SITE}us/${path}/season-${t.season}`, 'text'))) || show, found: Record<string, string> = {};
		for (const c of Object.keys(REGIONS)) { const at = html.match(new RegExp(`<link[^>]*href="${SITE.replace(/[./]/g, '\\$&')}(${c.toLowerCase()}/[^"]+)"[^>]*hreflang="\\w+-${c}"`))?.[1]; if (at) found[c] = at; }
		return Object.keys(found).length ? found : undefined;
	}
}
