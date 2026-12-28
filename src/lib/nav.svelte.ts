/** The header stays until the page is this far down */
const FOLD = 64;
/**
 * The header of the timeline. It moves out of sight with the page on the way down and comes back on the way up,
 * at the speed of the finger.
 */
class Nav {
	/** Pixels it has moved out of sight */
	away = $state(0);
	/** The most it can move */
	room = $state(48);
	/** Called while it comes to rest by itself, without any scrolling */
	onmove: (() => void) | null = null;
	private last = 0; private timer = 0; private raf = 0; private held = new Set<string>();

	/** The page has been scrolled. Leaps of more than a screen are no scrolling by hand and leave the header as it is. */
	follow() {
		const y = Math.max(0, scrollY), d = y - this.last; if (!d) return; this.still();
		this.away = this.held.size ? 0 : Math.max(0, Math.min(this.room, y - FOLD, this.away + (Math.abs(d) > innerHeight ? 0 : d)));
		if (this.away > 0 && this.away < this.room) this.timer = window.setTimeout(() => this.rest(this.away > this.room / 2 && scrollY - FOLD >= this.room ? this.room : 0), 160);
	}
	/** The page has been put somewhere else by the site itself */
	still() { clearTimeout(this.timer); cancelAnimationFrame(this.raf); this.last = Math.max(0, scrollY); }
	show() { if (this.away) this.rest(0); }
	/** Stays in sight as long as a menu hangs on it */
	hold(id: string, on: boolean) { if (on) { this.held.add(id); this.show(); } else this.held.delete(id); }
	private rest(to: number) {
		clearTimeout(this.timer); cancelAnimationFrame(this.raf);
		const from = this.away, start = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 200;
		const step = (now: number) => { const p = Math.max(0, Math.min(1, (now - start) / ms)); this.away = from + (to - from) * (1 - (1 - p) ** 3); this.onmove?.(); if (p < 1) this.raf = requestAnimationFrame(step); };
		this.raf = requestAnimationFrame(step);
	}
}
export const nav = new Nav();
