/** Chooses which characters a page shows, from the full credits of TMDB. Used by tmdb.ts, and by update.ts for new titles. */
import { readFileSync } from 'node:fs';
/** name: what the credits call them */
export const LIST: Record<string, RegExp> = {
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
export const NOT = /^Actor|Impersonator|Young Actor|Puppet|'s |Reader|Escort|On[- ]Set|Sister #|\bFan$|Shoots|Interrogator|^'/;
/** Main cast as billed, from the English Wikipedia. TMDB often lists leads of a series behind the extras, and guests by number of episodes alone. */
const BILLED = JSON.parse(readFileSync('scripts/billed.json', 'utf8')) as Record<string, string[]>;
BILLED['eyes-of-wakanda']?.push('Anika Noni Rose', 'Patricia Belcher', 'Lynn Whitfield', 'Isaac Robinson-Smith', 'Gary Anthony Williams');
/** Names the credits keep quiet about */
const NAMES: Record<string, Record<string, string>> = { 'loki-s1': { 'Sophia Di Martino': 'Sylvie' }, 'loki-s2': { 'Sophia Di Martino': 'Sylvie', 'Ke Huy Quan': 'Ouroboros' }, 'werewolf-by-night': { 'Carey Jones': 'Man-Thing' } };
/** Only seen in old footage, though the credits do not say so */
const FOOTAGE: Record<string, string[]> = { 'whih-newsfront-s2': ['Chris Evans', 'Scarlett Johansson', 'Jeremy Renner'] };
const CREW = /additional .*(voice|vocal)|on[- ]set|\breference\b|stand-in|\bdouble\b|performer|puppeteer|stunt|mo-?cap|\bset pa\b/i;
/** Parts without a name. They only fill up very short lists. */
const EXTRA = /#?\d+$|\bagent( \d.*)?$|\bjudge$|\b(guards?|clerk|soldiers?|commandos?|robber|analyst|waitress|bartender|barman|villager|reporter|anchor|nurse|cops?|officer|driver|pilot|man|woman|guys?|girl|boy|lady|host|trader|thug|goon|member|narrator|tuba|patient|bully|mugger|emt|translator|zealot|servant|security|federale|announcer|dancer|singer|scientist|technician|administrator|swordsman|archer|warrior|shieldmaiden|prisoner|customer|student|teacher|tourist|kid|dad|half-sibling|witness|victim|oligarch|ancestor|band|receptionist|worker|analysts?|new yorker|maitre d'|voice|watchman|musical)\b/i;
const flat = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f'’"“”]/g, '').toLowerCase().replace(/[.-]/g, ' ').replace(/\b(\w) (?=\w\b)/g, '$1').split(/\s+/).filter(Boolean);
/** Same person, also with a middle name or the names the other way round */
const same = (a: string, b: string) => { const x = flat(a), y = flat(b), [few, many] = x.length < y.length ? [x, y] : [y, x]; return few.length > 1 && few.every((w) => many.includes(w)); };

export interface Credit { id: number; name: string; order: number; profile_path?: string | null; character?: string; roles?: { character: string; episode_count: number }[]; total_episode_count?: number }
export interface Shown { name: string; role: string; pic?: string; who?: string }
/** For half a year after the release only the first names and announced characters: no surprise guests */
export const isFresh = (t: { date?: string }) => (t.date ?? '9') > new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);

export function castOf(t: { id: string; date?: string; tmdb?: string }, credits: Credit[], characters: { id: string; name: string; in: string[] }[]): Shown[] {
	const tv = !!t.tmdb?.startsWith('tv'), fresh = isFresh(t), here = characters.filter((c) => c.in.includes(t.id)), billed = fresh ? [] : (BILLED[t.id] ?? []);
	const all = credits.flatMap((c, at) => {
		if (FOOTAGE[t.id]?.includes(c.name)) return [];
		const parts = (c.roles ? [...c.roles].sort((a, b) => b.episode_count - a.episode_count).map((r) => r.character) : [c.character]).filter((r): r is string => !!r && !/archive|archival/i.test(r));
		const quiet = parts.length > 0 && parts.every((r) => /uncredited/i.test(r));
		let names = parts.flatMap((r) => r.replace(/\s*\((voice|uncredited|credit only|cameo)[^)]*\)?/gi, '').split(/\s*\/\s*/)).map((r) => r.replace(/(?<=\w{4}) #\d+$/, (n, at, all) => (EXTRA.test(all.slice(0, at)) || /agent|minuteman|sister/i.test(all) ? n : '')).trim()).filter((r) => r && !CREW.test(r) && r !== c.name || (r === c.name && !tv));
		names = [...new Map(names.map((n) => [flat(n).join(' '), n])).values()]; if (NAMES[t.id]?.[c.name]) names = [NAMES[t.id][c.name]]; if (!names.length) return [];
		const who = here.find((k) => names.some((n) => LIST[k.name].test(n) && !NOT.test(n))), main = who && names.find((n) => LIST[who.name].test(n) && !NOT.test(n));
		if (main && !LIST[who.name].test(names[0])) names = [main, ...names.filter((n) => n !== main)];
		/* "Peggy Carter / Captain Carter / Peggy": once is enough. A second part without a name is left out */
		if (!EXTRA.test(names[0])) names = names.filter((n, i) => !i || !EXTRA.test(n));
		names = names.filter((n, i) => !names.some((m, j) => j !== i && (j < i || i > 0) && flat(n).every((w) => flat(m).includes(w))));
		const bill = billed.findIndex((b) => same(b, c.name)); if (quiet && !who && bill < 0) return [];
		return [{ c, at, bill, who, count: Math.min(c.total_episode_count ?? 0, (c.roles ?? []).filter((r) => !CREW.test(r.character) && !/archive/i.test(r.character)).reduce((n, r) => n + r.episode_count, 0)), role: names.slice(0, 2).join(' / '), extra: !NAMES[t.id]?.[c.name] && EXTRA.test(names[0]) }];
	});
	if (tv) all.sort((a, b) => b.count - a.count || (a.bill < 0 ? 99 : a.bill) - (b.bill < 0 ? 99 : b.bill) || a.c.order - b.c.order);
	/* Two voices of the same character: the one with the most episodes */
	const met = new Set<string>(), once = all.filter((x) => { const k = tv ? x.role.split(' / ')[0].toLowerCase() : `${x.at}`; if (met.has(k)) return false; met.add(k); return true; });
	const young = (x: (typeof all)[number]) => /^(Young|Teen|Little)/i.test(x.role) || /\((\d+ Years|Age)/i.test(x.role), main = new Set<string>();
	/* Always there: who is billed, and everybody the filter knows */
	const sure = [...once.filter((x) => !young(x)), ...once.filter(young)].filter((x) => { const fresh = x.who && !main.has(x.who.id); if (x.who) main.add(x.who.id); return fresh || x.bill >= 0; });
	const list = new Set(sure), most = fresh ? 10 : 14, rest = once.filter((x) => !list.has(x));
	for (const x of rest) if (!x.extra && (tv && !fresh ? list.size < most && (x.count > 1 || list.size < 8) : once.indexOf(x) < most)) list.add(x);
	for (const x of rest) { if (list.size >= 4) break; list.add(x); }
	const show = once.filter((x) => list.has(x)); if (tv) show.sort((a, b) => +!sure.includes(a) - +!sure.includes(b));
	return show.map(({ c, role, who }) => ({ name: c.name, role, pic: c.profile_path ? c.profile_path.slice(1).replace(/\.\w+$/, '') : undefined, who: who?.id }));
}

const HEROES = JSON.parse(readFileSync('scripts/heroes.json', 'utf8')) as Record<string, { of: string; actor: string | null }>;
/** Big picture of a character. A face only stands beside the actor it belongs to. Masks fit everyone, and so do drawn versions. */
export const heroOf = (c: Shown, drawn: boolean) => (c.who ? Object.entries(HEROES).find(([k, h]) => h.of === c.who && (h.actor === null || h.actor === c.name || (drawn && k === c.who)))?.[0] : undefined);

/** All credits of a film, or of the seasons a title stands for */
export async function creditsOf(t: { tmdb: string; season?: number; seasons?: number[][] }, get: (path: string) => Promise<any>): Promise<Credit[]> {
	if (t.tmdb.startsWith('movie')) return (await get(`${t.tmdb}/credits`))?.cast ?? [];
	const all = new Map<number, Credit>();
	for (const [n] of t.seasons ?? [[t.season ?? 1]]) for (const c of ((await get(`${t.tmdb}/season/${n}/aggregate_credits`))?.cast ?? []) as Credit[]) {
		const old = all.get(c.id); if (!old) all.set(c.id, c); else { old.roles = [...(old.roles ?? []), ...(c.roles ?? [])]; old.total_episode_count = (old.total_episode_count ?? 0) + (c.total_episode_count ?? 0); }
	}
	return [...all.values()];
}
