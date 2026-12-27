/** Links the hero pictures to characters and cast, and collects what cards and search need from the details. Run after characters.ts and heroes.py. */
import { readFileSync, writeFileSync } from 'node:fs';
import { scoreOf } from '../src/lib/score.ts';
import { heroOf } from './cast.ts';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const heroes = read('scripts/heroes.json') as Record<string, { of: string; actor: string | null }>, people = read('src/lib/data/characters.json') as any[], titles = read('src/lib/data/titles.json') as any[];
for (const c of people) if (heroes[c.id]) c.hero = true; else delete c.hero;
const played = new Map<string, Map<string, number>>();
const cards: Record<string, { imdb?: number; score?: number }> = {}, episodes: [string, number, number, string][] = [];
for (const t of titles) {
	const f = `src/lib/data/details/${t.id}.json`, d = read(f), drawn = !!d.genres?.includes('Animation');
	for (const c of d.cast ?? []) { const h = heroOf(c, drawn); if (h) c.hero = h; else delete c.hero; if (c.who && !/^(young|teen|little|kid|baby) /i.test(c.role) && !/\d+ years|\(age/i.test(c.role)) { const m = played.get(c.who) ?? played.set(c.who, new Map()).get(c.who)!; m.set(c.name, (m.get(c.name) ?? 0) + 1); } }
	writeFileSync(f, JSON.stringify(d, null, 1) + '\n');
	cards[t.id] = { ...(d.ratings?.imdb && { imdb: +d.ratings.imdb }), score: scoreOf(d.ratings) };
	for (const e of d.episodes ?? []) episodes.push([t.id, e.season, e.number, e.title]);
}
/* Up to four actors: everybody with more than one title, or else the one there is */
for (const c of people) { const all = [...(played.get(c.id) ?? [])].sort((a, b) => b[1] - a[1]), often = all.filter((x) => x[1] > 1); c.by = (often.length ? often : all.slice(0, 1)).slice(0, 4).map((x) => x[0]); }
writeFileSync('src/lib/data/characters.json', JSON.stringify(people));
writeFileSync('src/lib/data/cards.json', JSON.stringify(cards)); writeFileSync('src/lib/data/episodes.json', JSON.stringify(episodes));
console.log(Object.values(cards).filter((c) => c.score).length, 'with a score,', episodes.length, 'episodes');
