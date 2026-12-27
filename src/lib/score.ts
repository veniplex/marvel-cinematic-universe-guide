/** What the sites give: IMDb out of 10, the critics of Rotten Tomatoes and Metacritic out of 100 */
export interface Ratings { imdb?: string; rt?: string; mc?: string }

/** One score from 1 to 100: the median of all ratings there are. Of two ratings that is the middle between them. */
export function scoreOf(r: Ratings = {}): number | undefined {
	const all = [r.imdb && +r.imdb * 10, r.rt && +r.rt, r.mc && +r.mc].filter((n): n is number => typeof n === 'number' && Number.isFinite(n)).sort((a, b) => a - b);
	if (!all.length) return;
	const half = all.length >> 1, median = all.length % 2 ? all[half] : (all[half - 1] + all[half]) / 2;
	return Math.max(1, Math.min(100, Math.round(+median.toFixed(4))));
}
