/** Chooses the trailer of a title from the videos TMDB lists, and finds out which ones have gone offline. */
export interface Video { key: string; name: string; site: string; type: string; official?: boolean; published_at?: string; iso_639_1?: string; season?: number }
interface For { id: string; date?: string; season?: number }

/** Checked by hand, where TMDB has nothing or something wrong. For the One-Shots, which never had trailers, an official clip. */
export const BY_HAND: Record<string, string> = {
	'agent-carter-one-shot': 'Sxw2PCdqN1U', 'the-consultant': 'TBJMq-isHU4', 'all-hail-the-king': 'Ja5ngzBOziQ', 'team-darryl': 'HXJw9SFSPS8',
	'agent-carter-s2': 'yytkckAnyUQ', 'agents-of-shield-s2': 'Cqo-7oli7iA', 'agents-of-shield-s3': 'N4VoMgVN1O4', 'agents-of-shield-s4': 'BEvkbtJAFIY', 'agents-of-shield-s5': 'YQJKgtAktLQ', 'agents-of-shield-s6': 'wrKssByuVt0', 'agents-of-shield-s7': 'A4du3_6QGm8',
	'luke-cage-s1': 'ORa4hPhGrpo', 'luke-cage-s2': 'S1kwJEwHhVM', 'jessica-jones-s2': '-u2AV8z_CX0', 'jessica-jones-s3': '7DBKS2qH51I', 'cloak-and-dagger-s2': '_lgkZV2oRT8',
	'runaways-s1': 'y-OJVwUG76k', 'runaways-s2': 'UZdzQs4ftF4', 'runaways-s3': 'a9aEo0jgHRc',
	'x-men': 'VNxwlx6etXI', 'x-men-2': 'KNIdceH7XOw', 'x-men-the-last-stand': 'ZQ0v5dXbw7M', 'thunderbolts': '-sAOWhvheK8'
};
/** Not trailers, though TMDB files them as such: the commentary of a short, a reaction to it */
const NEVER = new Set(['AqcnUD468no', 'XlJuWdLpdNw', '5fqkhw1jiZI', 'Nl3VkYkMa6Q']);
const OTHER = /describ|commentary|retro|rom-com|on digital|blu-?ray|\b4k\b|imax|\b3d\b|ticket|now playing|now streaming|in theaters now|encore|re-?release|anniversary|mid-season|sneak|special look|featurette|clip|\bspot\b|character|reaction|recap|in color|remaster|online now|trailer tomorrow|countdown|red band/;

/** How well a video serves as the trailer: an official one in English, made before the release, for this very season */
export function rate(v: Video, t: For): number {
	if (v.site !== 'YouTube' || NEVER.has(v.key) || (v.type !== 'Trailer' && v.type !== 'Teaser')) return -99;
	const n = v.name.toLowerCase(); let p = v.type === 'Trailer' ? 40 : 10;
	if (v.official) p += 8; if (/official trailer/.test(n)) p += 25; else if (/\btrailer\b/.test(n)) p += 15;
	if (/final trailer/.test(n)) p -= 3; if (/teaser/.test(n)) p -= 12; if (OTHER.test(n)) p -= 35; if (v.iso_639_1 && v.iso_639_1 !== 'en') p -= 30;
	if (t.date?.length === 10 && v.published_at) { const days = (+new Date(v.published_at) - +new Date(t.date)) / 864e5; if (days <= 2 && days > -600) p += 12; else if (days > 20 && t.date > '2008') p -= 12; }
	const found = n.match(/season (\d+)/)?.[1], named = found ? +found : v.season;
	if (named !== undefined && named !== (t.season ?? 1)) p -= 80; if (named === undefined && (t.season ?? 1) > 1) p -= 80;
	return p;
}
/** Nothing rather than something that is not a trailer */
export function trailerOf(t: For, videos: Video[], offline?: string): string | undefined {
	if (BY_HAND[t.id] && BY_HAND[t.id] !== offline) return BY_HAND[t.id];
	const best = videos.filter((v) => v.key !== offline).map((v) => ({ v, p: rate(v, t) })).sort((a, b) => b.p - a.p || (b.v.published_at ?? '').localeCompare(a.v.published_at ?? ''))[0];
	return best && best.p >= 25 ? best.v.key : undefined;
}

/** Titles whose video is gone. YouTube answers 404 for deleted and 403 for private ones. If it says so for many at once, the fault is elsewhere. */
export async function alive(list: [string, string | undefined][], problems: string[]): Promise<Set<string>> {
	const gone = new Set<string>(), queue = list.filter(([, key]) => key);
	await Promise.all(Array.from({ length: 8 }, async () => {
		for (let x; (x = queue.shift()); ) { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${x[1]}`, { signal: AbortSignal.timeout(20_000) }).catch(() => null); if (r && (r.status === 404 || r.status === 403)) gone.add(x[0]); }
	}));
	if (gone.size > 12) { problems.push(`YouTube turns down ${gone.size} trailers at once, so none was changed`); return new Set(); }
	return gone;
}
