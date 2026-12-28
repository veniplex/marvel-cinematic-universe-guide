import { STRANDS, UNIVERSES, type Universe } from './universes.ts';
import type { Row } from './titles.ts';

export interface Node { x: number; y: number; color: string; /** Title it belongs to */ i: number }
export interface Lane { universe: Universe; color: string; /** The markup for one stretch of the timeline. All of it at once would be megabytes, so only what is near the screen gets made */ paint: (from: number, to: number) => string; /** Where it begins, and where it is at a given height */ start: number; /** A point on one of its three threads */ thread: (k: number, y: number) => [number, number]; tones: string[] }
export interface Drawing { width: number; height: number; /** Middle of each title */ dots: number[]; lanes: Lane[]; nodes: Node[]; keys: Node[]; /** The pieces of strand running into a title */ into: (i: number) => { d: string; color: string }[] }
/** A bit of a strand from `a` to `z`, made when it first comes near the screen */
interface Piece { a: number; z: number; make: () => string; made?: string }
type TitleRow = Extract<Row, { type: 'title' }>;
interface Box { t: number; b: number; l: number; r: number; y: number }

const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const all = (q: string, r: ParentNode) => [...r.querySelectorAll<HTMLElement>(q)];

/** Side titles sit staggered on both sides of the axis (`one`: small screens, everything in one column on it), the big events and headings take the full width. */
function place(list: HTMLElement, stag: number, one: boolean) {
	const els = [...list.children] as HTMLElement[], hs = els.map((e) => e.offsetHeight), mids = els.map((e) => (e.querySelector<HTMLElement>('.pic')?.offsetHeight ?? 0) / 2);
	/* Titles below each other on one side get more air, so the strands can swing back between them */
	const air = 34; let l = 0, r = 0, prev = -999;
	const ys = els.map((e, i) => {
		let y: number;
		if (!one && e.classList.contains('lt')) { y = Math.max(l && l + air, prev + stag - mids[i]); l = y + hs[i]; prev = y + mids[i]; }
		else if (!one && e.classList.contains('rt')) { y = Math.max(r && r + air, prev + stag - mids[i]); r = y + hs[i]; prev = y + mids[i]; }
		else { y = Math.max(l, r); l = r = y + hs[i]; prev = -999; }
		return y;
	});
	els.forEach((e, i) => (e.style.top = ys[i] + 'px')); list.style.height = Math.max(l, r) + 'px';
}

/** Places all titles, then draws every strand the same way: bending to its own titles and running straight down behind the headings. The MCU runs in the middle, the others beside it. */
/** `#rrggbb` moved towards another colour */
const mix = (a: string, b: string, part: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - part) + parseInt(b.slice(i, i + 2), 16) * part).toString(16).padStart(2, '0')).join('');

export function draw(box: HTMLElement, titles: TitleRow[]): Drawing {
	const css = getComputedStyle(box), step = parseFloat(css.getPropertyValue('--step'));
	place(box.querySelector<HTMLElement>('#items')!, parseFloat(css.getPropertyValue('--stag')), box.clientWidth < 700);
	const b = box.getBoundingClientRect(), w = b.width, H = b.height, m = w / 2, big = w >= 700;
	const rect = (e: Element): Box => { const r = e.getBoundingClientRect(); return { t: r.top - b.top, b: r.bottom - b.top, l: r.left - b.left, r: r.right - b.left, y: r.top + r.height / 2 - b.top }; };
	const cards = all('.row .card', box).map(rect), dots = all('.row .pic', box).map((e) => rect(e).y), heads = all('.flow', box).map(rect);
	const glow = big ? 190 : 130;
	const nodes: Node[] = [], keys: Node[] = [], into: (() => { d: string; color: string })[][] = titles.map(() => []);

	const every: { universe: Universe; side: -1 | 0 | 1; rank: number; color: string }[] = [...STRANDS, { universe: 'mcu', side: 0, rank: -1, color: UNIVERSES.mcu.color }];
	const lanes = every.filter((s) => titles.some((t) => t.title.universes.includes(s.universe))).map((s, q): Lane => {
		const mcu = !s.side, bend = (big ? 66 : 44) * (mcu ? 1.35 : 1), link = big ? 430 : 300, off = mcu ? 0 : (s.rank + 1) * step + (big ? 4 : 2), base = m + s.side * off;
		const touch: { i: number; z: number; x?: number }[] = [];
		titles.forEach((t, i) => {
			if (!t.title.universes.includes(s.universe)) return;
			if (!t.side || !big) touch.push({ i, z: (cards[i].t + cards[i].b) / 2 });
			else if (mcu || t.side === s.side) touch.push({ i, z: dots[i], x: t.side < 0 ? cards[i].r : cards[i].l });
		});
		/* Out to a title and back. Two titles of the middle line that face each other are joined by one long curve instead of two hooks. On the same side it always comes back to the middle in between. */
		const outs = touch.filter((t) => t.x !== undefined).map((t) => ({ z: t.z, d: t.x! - base })), bends: { a: number; z: number; d: number; f: (y: number) => number }[] = [];
		const free = (a: number, z: number) => !heads.some((h) => h.b > a && h.t < z) && !touch.some((t) => t.x === undefined && t.z > a && t.z < z);
		outs.forEach((t, n) => {
			const p = outs[n - 1], q = outs[n + 1], joined = (a: typeof t, c: typeof t) => mcu && a.d * c.d < 0 && c.z - a.z < link && free(a.z, c.z);
			if (p && joined(p, t)) bends.push({ a: p.z, z: t.z, d: 1, f: (y) => p.d + (t.d - p.d) * ease((y - p.z) / (t.z - p.z)) });
			else { const l = p ? Math.min(bend, (t.z - p.z) / 2) : bend; bends.push({ a: t.z - l, z: t.z, d: t.d, f: (y) => ease((y - t.z + l) / l) }); }
			if (!q || !joined(t, q)) { const l = q ? Math.min(bend, (q.z - t.z) / 2) : bend; bends.push({ a: t.z, z: t.z + l, d: t.d, f: (y) => ease((t.z + l - y) / l) }); }
		});
		/* A strand begins at its name with the same swing it has at a title, the MCU right below its name */
		const key = rect(mcu ? box.querySelector('#mcu')! : box.querySelector(`[data-key="${s.universe}"]`)!), start = mcu ? key.b + 8 : key.y, from = mcu ? m : s.side < 0 ? key.r : key.l, swing = big ? 92 : 64;
		const events = mcu ? bends : [{ a: start - 9, z: start + swing, d: from - base, f: (y: number) => ease((start + swing - y) / swing) }, ...bends];
		/* The last bend that has begun counts, if it is not over yet. Asked for thousands of times, so it is looked up and not searched from the top. */
		const ends: number[] = []; events.forEach((e, i) => ends.push(Math.max(ends[i - 1] ?? -Infinity, e.z)));
		const X = (y: number) => {
			let lo = 0, hi = events.length - 1;
			while (lo <= hi) { const c = (lo + hi) >> 1; if (events[c].a > y) hi = c - 1; else lo = c + 1; }
			for (; hi >= 0 && ends[hi] >= y; hi--) if (y <= events[hi].z) return base + events[hi].d * events[hi].f(y);
			return base;
		};
		const line = (a: number, z: number) => {
			let d = `M${X(a).toFixed(1)} ${a.toFixed(1)}`, at = a;
			for (const e of events) { if (e.z <= at) continue; if (e.a >= z) break; for (let y = Math.max(at, e.a); y < Math.min(z, e.z); y += 4) d += `L${X(y).toFixed(1)} ${y.toFixed(1)}`; at = Math.min(z, e.z); d += `L${X(at).toFixed(1)} ${at.toFixed(1)}`; }
			return d + `L${X(z).toFixed(1)} ${z.toFixed(1)}`;
		};
		const defs: Piece[] = [], dim: Piece[] = [], lit: Piece[] = [], out: Piece[] = [];
		/* Three fine threads wind around each other. They draw together where a title sits and where the strand begins. */
		const tones = [s.color, mix(s.color, '#ffffff', 0.5), mix(s.color, '#0a0f1d', 0.28)], reach = (big ? 2.7 : 1.7) * (mcu ? 1.15 : 1), turn = (big ? 104 : 84) + (q % 3) * 9, fine = big ? 1.3 : 1.1;
		const knots = () => [start, ...touch.flatMap((t) => (t.x === undefined ? [cards[t.i].t, cards[t.i].b] : [t.z]))];
		let tied: number[] = [];
		const thread = (k: number, y: number): [number, number] => {
			let near = 1e9, lo = 0, hi = tied.length - 1;
			while (lo <= hi) { const c = (lo + hi) >> 1, d = tied[c] - y; near = Math.min(near, Math.abs(d)); if (d < 0) lo = c + 1; else hi = c - 1; }
			const wide = reach * (0.86 + 0.14 * Math.sin(y / 190 + q)) * (0.2 + 0.8 * ease(Math.min(1, near / 46))), o = wide * Math.sin((y / turn + k / 3) * Math.PI * 2 + q), lean = (X(y + 1.5) - X(y - 1.5)) / 3, n = Math.hypot(1, lean);
			return [X(y) + o / n, y - (o * lean) / n];
		};
		/** In pieces, so the browser only paints those on screen */
		const weave = (k: number, a: number, z: number, look: string) => {
			const pieces: Piece[] = [], dot = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
			for (let from = a; from < z - 0.5; from += 1400) {
				const to = Math.min(z, from + 1400); pieces.push({ a: from, z: to, make: () => {
				const n = Math.max(1, Math.round((to - from) / 12)), at = (i: number) => thread(k, from + ((to - from) * i) / n);
				let p = at(0), d = `M${dot(p)}`; for (let i = 1; i <= n; i++) { const e = at(i); d += i < n ? `Q${dot(p)} ${dot([(p[0] + e[0]) / 2, (p[1] + e[1]) / 2])}` : `Q${dot(p)} ${dot(e)}`; p = e; }
				return `<path ${look} d="${d}"/>`;
				} });
			}
			return pieces;
		};
		keys.push({ x: from, y: start, color: s.color, i: -1 });
		tied = knots().sort((a, b) => a - b);
		for (const k of [2, 0, 1]) dim.push(...weave(k, start, H, `class="far" stroke="${tones[k]}" stroke-width="${fine}"`));
		// bright pieces around the strand's own titles; close ones merge
		const runs: [number, number][] = [[start, start + swing + glow]];
		for (const t of touch) { const c = t.x === undefined ? (cards[t.i].b - cards[t.i].t) / 2 : 0, a = Math.max(start, t.z - c - glow), z = Math.min(H, t.z + c + glow), p = runs.at(-1); if (p && a <= p[1]) p[1] = Math.max(p[1], z); else runs.push([a, z]); }
		runs.forEach(([a, z], n) => { for (const k of [2, 0, 1]) { const id = `g${q}-${n}-${k}`, f = Math.min(0.5, (glow * 0.6) / (z - a)); defs.push({ a, z, make: () => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${z}"><stop offset="0" stop-color="${tones[k]}" stop-opacity="${n ? 0 : 1}"/><stop offset="${f}" stop-color="${tones[k]}"/><stop offset="${1 - f}" stop-color="${tones[k]}"/><stop offset="1" stop-color="${tones[k]}" stop-opacity="0"/></linearGradient>` }); lit.push(...weave(k, a, z, `stroke="url(#${id})" stroke-width="${fine + 0.2}"`)); } });
		/* One node a title, on its first strand */
		const first = (i: number) => titles[i].title.universes[0] === s.universe;
		/* Where a strand leaves a card: it flares out of the edge and runs on as a solid line that fades into the threads */
		const exit = (i: number, y: number, many: boolean) => {
			const id = `x${q}-${i}`, long = big ? 120 : 84;
			defs.push({ a: y - 3, z: y + long, make: () => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y}" y2="${y + long}"><stop offset=".25" stop-color="${s.color}"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>` });
			out.push({ a: y - 3, z: y + long, make: () => {
			const r = many ? step / 2 + 1 : big ? 13 : 10, f = big ? 2.4 : 2, h = big ? 22 : 17;
			const l: string[] = [], g: string[] = [];
			for (let d = -3; d <= long; d += d < h ? 1.5 : 5) { const o = f + (r - f) * (1 - Math.min(1, Math.max(0, d) / h)) ** 3, c = X(y + d), lean = (X(y + d + 1.5) - X(y + d - 1.5)) / 3, n = Math.hypot(1, lean); l.push(`${(c - o / n).toFixed(1)} ${(y + d + (o * lean) / n).toFixed(1)}`); g.push(`${(c + o / n).toFixed(1)} ${(y + d - (o * lean) / n).toFixed(1)}`); }
			return `<path class="exit" fill="url(#${id})" stroke="none" d="M${l.join('L')}L${g.reverse().join('L')}Z"/>`;
			} });
		};
		for (const t of touch) {
			const c = cards[t.i];
			if (t.x === undefined) { if (first(t.i)) nodes.push({ x: base, y: c.t, color: s.color, i: t.i }); into[t.i].push(() => ({ d: line(Math.max(start, c.t - glow), c.t), color: s.color })); exit(t.i, c.b, titles[t.i].title.universes.length > 1); continue; }
			if (first(t.i)) nodes.push({ x: t.x, y: t.z, color: s.color, i: t.i }); into[t.i].push(() => ({ d: line(Math.max(start, t.z - glow), t.z), color: s.color }));
		}
		// where it leaves its place it passes over the strands between it and its titles
		if (s.rank < 2) {
			const away: [number, number][] = []; for (const e of bends) { const p = away.at(-1); if (p && e.a <= p[1] + 1) p[1] = e.z; else away.push([e.a, e.z]); }
			for (const [a, z] of away) lit.push({ a, z, make: () => `<path d="${line(a + 6, z - 6)}" stroke="var(--bg)" stroke-width="${reach * 2 + 5}"/>` }, ...[2, 0, 1].flatMap((k) => weave(k, a, z, `stroke="${tones[k]}" stroke-width="${fine + 0.2}"`)));
		}
		const near = (all: Piece[], from: number, to: number) => all.reduce((text, p) => (p.a < to && p.z > from ? text + (p.made ??= p.make()) : text), ''), over = [...dim, ...lit, ...out];
		return { universe: s.universe, color: s.color, paint: (from, to) => `<defs>${near(defs, from, to)}</defs>${near(over, from, to)}`, start, thread, tones };
	});
	return { width: w, height: H, dots, lanes, nodes, keys, into: (i) => (into[i] ?? []).map((make) => make()) };
}
