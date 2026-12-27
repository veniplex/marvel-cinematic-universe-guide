/** Finds the best-known characters in the cast lists that scripts/tmdb.ts left in .cache/roles.json. Writes src/lib/data/characters.json. */
import { readFileSync, writeFileSync } from 'node:fs';
import { LIST, NOT } from './cast.ts';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
/**
 * Checked by hand against the full credits. `+`: appearances the cast lists lack. `-`: namesakes, stage performers and archive footage.
 * Surprise appearances in Avengers: Doomsday and VisionQuest are left out on purpose, the filter would give them away.
 */
const FIX: Record<string, string> = {
	'Captain America': '+x-men-animated +x-men-97-s1 +x-men-97-s2 +avengers-secret-wars -agent-carter-one-shot -whih-newsfront-s2', Thor: '-deadpool-and-wolverine', Hulk: '+iron-man-3 +avengers-secret-wars', 'Black Widow': '-hawkeye -whih-newsfront-s2', Hawkeye: '-whih-newsfront-s2', 'Spider-Man': '-venom -avengers-doomsday', 'Doctor Strange': '-avengers-doomsday', 'Scarlet Witch': '-visionquest -avengers-doomsday',
	Loki: '-hawkeye -thor-love-and-thunder +avengers-doomsday', Shuri: '-ironheart +avengers-doomsday +avengers-secret-wars', 'Bucky Barnes': '+avengers-doomsday +marvel-zombies-the-winter-soldier', 'War Machine': '-logan', Drax: '+what-if-s1', Groot: '+what-if-s2 +what-if-s3', 'Maria Hill': '+agents-of-shield-s2', 'Phil Coulson': '+agents-of-shield-s6',
	'Peggy Carter': '+doctor-strange-multiverse-of-madness -avengers-doomsday', 'Happy Hogan': '+iron-man', Wong: '+what-if-s3 -avengers-doomsday', Thanos: '+the-avengers -visionquest', 'Red Guardian': '-daredevil-s1 +black-widow +avengers-doomsday', 'Kate Bishop': '-avengers-doomsday', 'Ms. Marvel': '-avengers-doomsday', 'Moon Knight': '+what-if-s3 +marvel-zombies-the-fist-of-khonshu',
	Daredevil: '+your-friendly-neighborhood-spider-man-s1 +echo +daredevil-born-again-s3', Kingpin: '+daredevil-born-again-s3', 'Luke Cage': '+daredevil-born-again-s2', Quake: '-guardians-of-the-galaxy-vol-2', Wolverine: '+x-men-apocalypse -avengers-doomsday', 'Professor X': '+x-men +logan +avengers-doomsday -ironheart -spider-man-homecoming -punisher-one-last-kill', Magneto: '+x-men-97-s2 +avengers-doomsday', Mystique: '-the-amazing-spider-man-2 -venom-let-there-be-carnage +x-men-97-s2 +avengers-doomsday',
	'Jean Grey': '+avengers-secret-wars', Storm: '+x-men-97-s2', Cyclops: '+avengers-doomsday', Beast: '+avengers-doomsday', Rogue: '+x-men-97-s2', Gambit: '+x-men-97-s2', Nightcrawler: '+avengers-doomsday', Deadpool: '-avengers-doomsday', 'J. Jonah Jameson': '+the-daily-bugle', 'Human Torch': '+avengers-doomsday', 'Doctor Doom': '-visionquest'
};
const roles = read('.cache/roles.json') as Record<string, { id: number; name: string; role: string }[]>;
const titles = read('src/lib/data/titles.json') as { id: string }[], pics = new Map<string, string>();
const details = Object.fromEntries(titles.map((t) => [t.id, read(`src/lib/data/details/${t.id}.json`)]));
for (const d of Object.values(details)) for (const c of d.cast ?? []) if (c.pic) pics.set(c.name, c.pic);
const characters = Object.entries(LIST).map(([name, is]) => {
	const actors = new Map<string, number>(), ids: string[] = [];
	for (const t of titles) { const hit = (roles[t.id] ?? []).filter((c) => c.role.split(' / ').some((r) => is.test(r.trim()) && !NOT.test(r))); if (hit.length) { ids.push(t.id); if (pics.has(hit[0].name)) actors.set(hit[0].name, (actors.get(hit[0].name) ?? 0) + 1); } }
	const fix = (FIX[name] ?? '').split(' ').filter(Boolean), sure = fix.filter((f) => f[0] === '+').map((f) => f.slice(1)), not = fix.filter((f) => f[0] === '-').map((f) => f.slice(1));
	for (const id of [...sure, ...not]) if (!titles.some((t) => t.id === id)) throw new Error(`${name}: ${id}`);
	const [face] = [...actors].sort((a, b) => b[1] - a[1])[0] ?? [];
	return { id: name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''), name, pic: face && pics.get(face), in: titles.map((t) => t.id).filter((id) => (ids.includes(id) || sure.includes(id)) && !not.includes(id)) };
});
writeFileSync('src/lib/data/characters.json', JSON.stringify(characters));
for (const c of characters) console.log(c.name, c.in.length, c.pic ? '' : 'NO PICTURE', c.in.length < 3 ? c.in.join() : '');
