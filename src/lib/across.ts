import { STRANDS, UNIVERSES, type Universe } from './universes.ts';

/** The strands of the timeline laid on their side, for the row of titles on a page. Every universe keeps its place: what runs left of the MCU there runs above it here. */
export interface Stop { x: number; universes: Universe[] }
export interface Across { universe: Universe; color: string; near: boolean; threads: { d: string; tone: string }[] }

const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const EVERY = [...STRANDS, { universe: 'mcu' as Universe, side: 0, rank: -1, color: UNIVERSES.mcu.color }];

/** `edge`: lower edge of the pictures, where a strand meets its titles. `middle`: height of the MCU */
export function across(width: number, edge: number, middle: number, stops: Stop[], step = 6): Across[] {
	return EVERY.map((s, q) => {
		const base = middle + s.side * (s.rank + 1) * step, mine = stops.filter((t) => t.universes.includes(s.universe)), bend = 46;
		const Y = (x: number) => { let up = 0; for (const t of mine) up = Math.max(up, ease(1 - Math.abs(x - t.x) / bend)); return base + (edge - base) * up; };
		/* Three threads wind around each other and draw together at a title */
		const thread = (k: number) => {
			let d = '';
			for (let x = 0; x <= width; x += 6) {
				const near = Math.min(1e9, ...mine.map((t) => Math.abs(t.x - x))), wide = 1.9 * (0.2 + 0.8 * ease(near / 40));
				d += `${d ? 'L' : 'M'}${x} ${(Y(x) + wide * Math.sin((x / (84 + (q % 3) * 9) + k / 3) * Math.PI * 2 + q)).toFixed(1)}`;
			}
			return d;
		};
		return { universe: s.universe, color: s.color, near: mine.length > 0, threads: [`color-mix(in srgb, ${s.color} 72%, #0a0f1d)`, s.color, `color-mix(in srgb, ${s.color} 50%, #fff)`].map((tone, k) => ({ d: thread(k), tone })) };
	});
}
