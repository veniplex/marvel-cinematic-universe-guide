import { STRANDS, UNIVERSES, type Universe } from './universes.ts';

/** The strands of the timeline laid on their side, for the row of titles on a page. Every universe keeps its place: what runs left of the MCU there runs above it here. */
export interface Stop { /** Both edges of its picture */ from: number; to: number; universes: Universe[] }
export interface Across { universe: Universe; color: string; near: boolean; threads: { d: string; tone: string }[] }

const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const EVERY = [...STRANDS, { universe: 'mcu' as Universe, side: 0, rank: -1, color: UNIVERSES.mcu.color }];

/** Height of a strand. `middle`: that of the MCU */
export const heightOf = (u: Universe, middle: number, step: number) => { const s = EVERY.find((e) => e.universe === u)!; return middle + s.side * (s.rank + 1) * step; };

/** They run straight on behind the pictures and show between them */
export function across(width: number, middle: number, stops: Stop[], step: number): Across[] {
	return EVERY.map((s, q) => {
		const base = heightOf(s.universe, middle, step), mine = stops.filter((t) => t.universes.includes(s.universe)), ends = mine.flatMap((t) => [t.from, t.to]);
		/* Three threads wind around each other and draw together where they reach a title and where they leave it */
		const thread = (k: number) => {
			let d = '';
			for (let x = 0; x <= width; x += 6) {
				const near = Math.min(1e9, ...ends.map((e) => Math.abs(e - x))), wide = 2.6 * (0.2 + 0.8 * ease(near / 26));
				d += `${d ? 'L' : 'M'}${x} ${(base + wide * Math.sin((x / (84 + (q % 3) * 9) + k / 3) * Math.PI * 2 + q)).toFixed(1)}`;
			}
			return d;
		};
		return { universe: s.universe, color: s.color, near: mine.length > 0, threads: [`color-mix(in srgb, ${s.color} 72%, #0a0f1d)`, s.color, `color-mix(in srgb, ${s.color} 50%, #fff)`].map((tone, k) => ({ d: thread(k), tone })) };
	});
}
