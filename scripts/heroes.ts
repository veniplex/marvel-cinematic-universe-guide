/**
 * Collects official posters of the titles below from TMDB, many of which show a single character. Leaves small versions in .cache/heroes.
 * Which one stands for which character, and how it is cropped, is chosen by hand in scripts/heroes.json; scripts/heroes.py builds the pictures.
 * Run: node --env-file=<file> scripts/heroes.ts   (needs TMDB_API_KEY)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const KEY = process.env.TMDB_API_KEY; if (!KEY) throw new Error('TMDB_API_KEY is missing');
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const FROM = `avengers-endgame avengers-infinity-war captain-america-civil-war avengers-age-of-ultron the-avengers thor-ragnarok guardians-of-the-galaxy guardians-of-the-galaxy-vol-2 guardians-of-the-galaxy-vol-3 black-panther black-panther-wakanda-forever ant-man-and-the-wasp captain-marvel doctor-strange doctor-strange-multiverse-of-madness spider-man-no-way-home spider-man-homecoming the-marvels shang-chi thunderbolts captain-america-the-winter-soldier captain-america-the-first-avenger iron-man-3 iron-man-2 x-men x-men-2 x-men-the-last-stand x-men-days-of-future-past x-men-apocalypse dark-phoenix x-men-first-class x-men-origins-wolverine deadpool-and-wolverine deadpool-2 venom spider-man spider-man-2 the-fantastic-four-first-steps thor-love-and-thunder avengers-doomsday
wandavision loki-s1 the-falcon-and-the-winter-soldier hawkeye she-hulk moon-knight ms-marvel secret-invasion agatha-all-along daredevil-s1 daredevil-born-again-s1 the-defenders jessica-jones-s1 luke-cage-s1 iron-fist-s1 the-punisher-s1 agents-of-shield-s1 agents-of-shield-s5 agent-carter-s1`.split(/\s+/);
async function get(path: string): Promise<any> {
	for (let n = 0; n < 4; n++) { const r = await fetch(`https://api.themoviedb.org/3/${path}?api_key=${KEY}`).catch(() => null); if (r?.ok) return r.json(); if (r?.status === 404) return null; await new Promise((f) => setTimeout(f, 700 * (n + 1))); }
	return null;
}
async function each<T>(list: T[], many: number, f: (x: T) => Promise<void>) { const q = [...list]; await Promise.all(Array.from({ length: many }, async () => { for (let x; (x = q.shift()) !== undefined; ) await f(x); })); }
const titles = new Map<string, any>(read('src/lib/data/titles.json').map((t: any) => [t.id, t])), out: Record<string, string[]> = {}, files: string[] = [];
mkdirSync('.cache/heroes', { recursive: true });
await each(FROM, 8, async (id) => {
	const t = titles.get(id); if (!t?.tmdb) { console.log('no address', id); return; }
	const lists = [await get(`${t.tmdb}/images`)]; if (t.tmdb.startsWith('tv/')) for (const [n] of t.seasons ?? []) lists.push(await get(`${t.tmdb}/season/${n}/images`));
	out[id] = [...new Set(lists.flatMap((l) => l?.posters ?? []).map((p: any) => p.file_path as string))].slice(0, 260); files.push(...out[id]);
});
writeFileSync('.cache/heroes.json', JSON.stringify(out)); console.log(files.length, 'posters');
await each([...new Set(files)], 24, async (p) => { const f = '.cache/heroes' + p; if (existsSync(f)) return; const r = await fetch('https://image.tmdb.org/t/p/w154' + p).catch(() => null); if (r?.ok) writeFileSync(f, Buffer.from(await r.arrayBuffer())); });
