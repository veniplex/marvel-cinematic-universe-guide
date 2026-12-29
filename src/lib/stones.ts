/**
 * Your own rating is given in Infinity Stones, from one to all six. They light up in the order Thanos collects them in Avengers: Infinity War.
 * `film`: the first one whose story it plays a part in.
 * `cut`: corners, half width, half height and turn of the gem, so each one can be told apart without its colour.
 */
export const STONES = [
	{ id: 'power', name: 'Power Stone', film: 'guardians-of-the-galaxy', color: '#a44df0', cut: [6, 15, 19, 0] },
	{ id: 'space', name: 'Space Stone', film: 'captain-america-the-first-avenger', color: '#2f7dff', cut: [8, 17, 18, 0.5] },
	{ id: 'reality', name: 'Reality Stone', film: 'thor-the-dark-world', color: '#ee2536', cut: [4, 17, 21, 0] },
	{ id: 'soul', name: 'Soul Stone', film: 'avengers-infinity-war', color: '#ff8a1f', cut: [10, 14, 20, 0] },
	{ id: 'time', name: 'Time Stone', film: 'doctor-strange', color: '#1fc16b', cut: [5, 18, 19, 0] },
	{ id: 'mind', name: 'Mind Stone', film: 'the-avengers', color: '#ffd21f', cut: [12, 17, 17, 0.5] }
] as const;
export type Stone = (typeof STONES)[number];
export const MOST = STONES.length;
export const WORDS = ['', 'Weak', 'Meh', 'Okay', 'Good', 'Great', 'Masterpiece'];

const ring = ([n, w, h, turn]: Stone['cut'], size: number, up = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + turn) / n) * Math.PI * 2 - Math.PI / 2; return [20 + Math.cos(a) * w * size, 24 - up + Math.sin(a) * h * size]; });
const path = (p: number[][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}z`;
/** The gem in a field of 40 by 48: outline, flat top, and the facets around it with the light falling on each (-1 dark to 1 bright, from the upper left) */
export function gem(s: Stone) {
	const out = ring(s.cut, 1), top = ring(s.cut, 0.56, 1);
	return { outline: path(out), top: path(top), facets: out.map((p, i) => { const j = (i + 1) % out.length, a = Math.atan2((p[1] + out[j][1]) / 2 - 24, (p[0] + out[j][0]) / 2 - 20); return { d: path([p, out[j], top[j], top[i]]), light: Math.cos(a + Math.PI * 0.68) }; }) };
}

/** A score from 0 to 100 on the same scale: each stone stands for a sixth of it */
export const stonesFor = (score: number) => Math.max(1, Math.min(MOST, Math.ceil((score / 100) * MOST)));

/** Before the stones, ratings went from 1 to 10 */
export const fromTen = (v: number) => (v > 0 ? Math.max(1, Math.min(MOST, Math.round((v / 10) * MOST))) : 0);
export const allFromTen = (m: Record<string, number> = {}) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, fromTen(v)]));
