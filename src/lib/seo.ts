import { ORDERS, TITLES, day, duration, isSoon, phaseLabel, positionOf, settingLabel, type Details, type Order, type Title } from './titles.ts';
import { UNIVERSES } from './universes.ts';

/* What search engines and AI assistants read: structured data (schema.org) and plain sentences. Only facts that are on the page as well. */
export const OUT = TITLES.filter((t) => !isSoon(t)).length, COMING = TITLES.length - OUT;
const KIND = { film: 'Film', series: 'Series', special: 'Short or special' };

/** One line of facts about a title */
export const factsOf = (t: Title) => [KIND[t.group], isSoon(t) ? (t.date ? `coming ${day(t.date)}` : 'announced, no date yet') : `released ${day(t.date)}`, settingLabel(t).replace(/^Takes place/, 'set').replace(/^\D+$/, (s) => s.replace(/^./, (c) => c.toLowerCase())), phaseLabel(t), t.min && duration(t.min), t.universes[0] !== 'mcu' && UNIVERSES[t.universes[0]].name].filter(Boolean).join(', ');

/** Where a title stands, for the description of its page */
export function placeOf(t: Title) {
	const at = positionOf('story', t.id), before = ORDERS.story[at - 1], after = ORDERS.story[at + 1];
	return `${t.label} in the Marvel timeline: ${[before && `after ${before.label}`, after && `before ${after.label}`].filter(Boolean).join(', ')}.`;
}

/** A script tag as text. `<` is escaped, so nothing in the data can end the tag. */
export const ld = (data: object) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

const crumbs = (origin: string, name: string, path: string) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'MCU Timeline', item: `${origin}/` }, { '@type': 'ListItem', position: 2, name, item: origin + path }] });

export const site = (origin: string, about: string) => ld({ '@graph': [
	{ '@type': 'WebSite', '@id': `${origin}/#site`, name: 'MCU Timeline', alternateName: ['Marvel Timeline', 'MCU Guide'], url: `${origin}/`, description: about, inLanguage: 'en' },
	{ '@type': 'WebApplication', name: 'MCU Timeline', url: `${origin}/`, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }
] });

export const orderList = (origin: string, order: Order, name: string, path: string) => ld({ '@graph': [
	{ '@type': 'ItemList', name, url: origin + path, numberOfItems: TITLES.length, itemListOrder: 'https://schema.org/ItemListOrderAscending', itemListElement: ORDERS[order].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.label, url: `${origin}/${t.id}` })) },
	crumbs(origin, name, path)
] });

export function work(origin: string, t: Title, d: Details) {
	const people = d.by?.map((name) => ({ '@type': 'Person', name })), series = t.group === 'series';
	const common = { url: `${origin}/${t.id}`, image: `${origin}${t.still ? `/img/og/${t.id}.jpg` : '/og.jpg'}`, description: d.overview || undefined, datePublished: t.date, genre: d.genres, actor: d.cast?.slice(0, 10).map((c) => ({ '@type': 'Person', name: c.name })), sameAs: [d.imdb && `https://www.imdb.com/title/${d.imdb}/`, t.tmdb && `https://www.themoviedb.org/${t.tmdb}`].filter(Boolean) };
	return ld({ '@graph': [
		!series ? { '@type': 'Movie', name: t.name, ...common, director: people, duration: t.min ? `PT${t.min}M` : undefined }
			: t.season ? { '@type': 'TVSeason', name: t.label, seasonNumber: t.season, numberOfEpisodes: t.seasons ? t.units.length : undefined, partOfSeries: { '@type': 'TVSeries', name: t.name }, ...common }
				: { '@type': 'TVSeries', name: t.name, numberOfEpisodes: t.seasons ? t.units.length : undefined, ...common, creator: people },
		crumbs(origin, t.label, `/${t.id}`)
	] });
}
