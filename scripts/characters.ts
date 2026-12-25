/** Finds the best-known characters in the cast lists that scripts/tmdb.ts left in .cache/roles.json. Writes src/lib/data/characters.json. */
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
/** name: what the credits call them */
const LIST: Record<string, RegExp> = {
	'Iron Man': /Tony Stark/, 'Captain America': /Steve Rogers/, Thor: /^Thor\b(?!')/, Hulk: /Bruce Banner|^Hulk$/, 'Black Widow': /Natasha Romanoff/, Hawkeye: /Clint Barton/,
	'Spider-Man': /Peter Parker|^Spider-Man$/, 'Doctor Strange': /Stephen Strange|Doctor Strange/, 'Scarlet Witch': /Wanda Maximoff/, Vision: /^(The )?Vision\b/, Loki: /\bLoki\b/, 'Captain Marvel': /Carol Danvers/,
	'Black Panther': /T'Challa/, Shuri: /Shuri/, Okoye: /Okoye/, 'Sam Wilson': /Sam Wilson/, 'Bucky Barnes': /Bucky|James Buchanan/, 'War Machine': /Rhodes|Rhodey/, 'Ant-Man': /Scott Lang/, Wasp: /Hope [Vv]an Dyne/,
	'Star-Lord': /Peter Quill/, Gamora: /Gamora/, Drax: /Drax/, Rocket: /^Rocket\b/, Groot: /Groot/, Mantis: /Mantis/, Nebula: /Nebula/, Yondu: /Yondu/,
	'Nick Fury': /Nick Fury|Nicholas J/, 'Maria Hill': /Maria Hill/, 'Phil Coulson': /Coulson/, 'Peggy Carter': /Peggy Carter|Captain Carter/, 'Howard Stark': /Howard Stark/, 'Pepper Potts': /Pepper Potts/, 'Happy Hogan': /Happy Hogan|^Hogan$/, Wong: /^Wong\b/, Valkyrie: /Valkyrie/, Thanos: /Thanos/, Ultron: /Ultron/,
	'Yelena Belova': /Yelena/, 'Red Guardian': /Alexei Shostakov|^Alexei$/, 'John Walker': /John Walker/, 'Kate Bishop': /Kate Bishop/, 'Ms. Marvel': /Kamala Khan/, 'Monica Rambeau': /Monica Rambeau/, 'Agatha Harkness': /Agatha/, 'Shang-Chi': /Shang-Chi/, 'She-Hulk': /Jennifer Walters/, 'Moon Knight': /Marc Spector|Moon Knight/, Valentina: /Valentina/,
	Daredevil: /Matt Murdock|^Daredevil/, Kingpin: /Wilson Fisk/, 'Foggy Nelson': /Foggy/, 'Karen Page': /Karen Page/, 'Jessica Jones': /Jessica Jones/, 'Luke Cage': /Luke Cage/, 'Iron Fist': /Danny Rand/, Punisher: /Frank Castle/, 'Claire Temple': /Claire Temple/, Quake: /Daisy|Quake/, 'Melinda May': /Melinda May/,
	Wolverine: /^Logan|Wolverine/, 'Professor X': /Charles Xavier|Professor X|^Xavier$|^Charles$/, Magneto: /Magneto|Erik Lehnsherr/, Mystique: /Mystique|Raven/, 'Jean Grey': /Jean Grey/, Storm: /Ororo|^Storm$/, Cyclops: /Scott Summers|Cyclops/, Beast: /Hank McCoy|^Beast$/, Rogue: /^Rogue|Rogue$/, Gambit: /Gambit|Remy L[ea]Beau/, Nightcrawler: /Nightcrawler|Kurt Wagner/, Deadpool: /Wade Wilson|^Deadpool$/,
	Venom: /Eddie Brock|^Venom$/, 'Green Goblin': /Norman Osborn|Green Goblin/, 'Doctor Octopus': /Otto Octavius/, 'J. Jonah Jameson': /Jonah Jameson/, 'Mister Fantastic': /Reed Richards/, 'Invisible Woman': /Sue Storm/, 'Human Torch': /Johnny Storm/, 'The Thing': /Ben Grimm/, 'Doctor Doom': /Doom\b/
};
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
const NOT = /^Actor|Impersonator|Young Actor|Puppet|'s /;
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
// link each cast entry to its character
for (const t of titles) {
	const d = details[t.id]; if (!d.cast) continue;
	for (const c of d.cast) { const hit = characters.find((x) => x.in.includes(t.id) && c.role.split(' / ').some((r: string) => LIST[x.name].test(r.trim()) && !NOT.test(r))); if (hit) c.who = hit.id; else delete c.who; }
	writeFileSync(`src/lib/data/details/${t.id}.json`, JSON.stringify(d, null, 1) + '\n');
}
writeFileSync('src/lib/data/characters.json', JSON.stringify(characters));
for (const c of characters) console.log(c.name, c.in.length, c.pic ? '' : 'NO PICTURE', c.in.length < 3 ? c.in.join() : '');
