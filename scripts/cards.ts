/** Links the hero pictures to characters and cast, and collects what cards and search need from the details. Run after characters.ts and heroes.py. */
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const heroes = read('scripts/heroes.json') as Record<string, { of: string; actor: string | null }>, people = read('src/lib/data/characters.json') as any[], titles = read('src/lib/data/titles.json') as any[];
for (const c of people) if (heroes[c.id]) c.hero = true; else delete c.hero;
writeFileSync('src/lib/data/characters.json', JSON.stringify(people));
/** A face only stands beside the actor it belongs to. Masks fit everyone, and so do drawn versions. */
const picture = (who: string, name: string, drawn: boolean) => Object.entries(heroes).find(([k, h]) => h.of === who && (h.actor === null || h.actor === name || (drawn && k === who)))?.[0];
const cards: Record<string, { imdb?: number; who?: string[] }> = {}, episodes: [string, number, number, string][] = [];
for (const t of titles) {
	const f = `src/lib/data/details/${t.id}.json`, d = read(f), drawn = !!d.genres?.includes('Animation');
	for (const c of d.cast ?? []) { const h = c.who && picture(c.who, c.name, drawn); if (h) c.hero = h; else delete c.hero; }
	writeFileSync(f, JSON.stringify(d, null, 1) + '\n');
	const who = [...new Set((d.cast ?? []).map((c: any) => c.hero).filter(Boolean))].slice(0, 4) as string[];
	cards[t.id] = { ...(d.ratings?.imdb && { imdb: +d.ratings.imdb }), ...(who.length && { who }) };
	for (const e of d.episodes ?? []) episodes.push([t.id, e.season, e.number, e.title]);
}
writeFileSync('src/lib/data/cards.json', JSON.stringify(cards)); writeFileSync('src/lib/data/episodes.json', JSON.stringify(episodes));
console.log(Object.values(cards).filter((c) => c.imdb).length, 'with a rating,', Object.values(cards).filter((c) => c.who).length, 'with heroes,', episodes.length, 'episodes');
