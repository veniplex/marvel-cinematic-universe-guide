import { allFromTen } from './stones.ts';
import { TITLES, isSoon, type Order, type Title } from './titles.ts';

const KEY = 'mcu-timeline-1';
type Units = Record<string, number>;
interface Saved { units: Units; stones: Record<string, number>; order: Order; skipped: Record<string, number> }
/** Written before ratings were given in stones */
interface Older { ratings?: Record<string, number> }

/** Watched titles, ratings and the chosen order. All of it lives in this browser only. */
export class Progress {
	units = $state<Units>({});
	/** One to six Infinity Stones */
	ratings = $state<Record<string, number>>({});
	/** Titles this person does not want to watch: never suggested as next */
	skipped = $state<Record<string, number>>({});
	order = $state<Order>('story');
	ready = $state(false);
	/** Just replaced by a backup: nothing in it was earned now */
	replaced = false;

	load() {
		if (this.ready) return;
		this.read();
		this.ready = true;
		addEventListener('storage', (e) => { if (e.key === KEY) this.read(); });
	}
	private read() {
		try {
			const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved> & Older;
			this.units = s.units ?? {}; this.ratings = s.stones ?? allFromTen(s.ratings); this.skipped = s.skipped ?? {};
			if (s.order === 'release' || s.order === 'story') this.order = s.order;
			else if (localStorage.getItem('sortMode') === 'release') this.order = 'release'; // chosen in the earlier version of mcu.guide
		} catch { /* unreadable or blocked storage: start empty */ }
	}
	save() {
		try { localStorage.setItem(KEY, JSON.stringify({ units: this.units, stones: this.ratings, order: this.order, skipped: this.skipped } satisfies Saved)); } catch { /* private mode */ }
	}

	count = (t: Title) => t.units.reduce((n, u) => n + (this.units[u] ? 1 : 0), 0);
	seen = (t: Title) => t.units.every((u) => this.units[u]);
	seenAt = (t: Title) => Math.max(...t.units.map((u) => this.units[u] ?? 0));
	/** Released, not watched and not skipped */
	open = (t: Title) => !isSoon(t) && !this.skipped[t.id] && !this.seen(t);
	/** Every film and every single episode counts as one */
	total = $derived.by(() => TITLES.reduce((n, t) => n + this.count(t), 0));

	set(units: string[], on: boolean) {
		const now = Date.now();
		for (const u of units) {
			if (on === !!this.units[u]) continue;
			if (on) this.units[u] = now; else delete this.units[u];
		}
		this.save();
	}
	toggle(t: Title) { const on = !this.seen(t); this.set(t.units, on); return on; }
	rate(id: string, value: number) {
		if (this.ratings[id] === value || !value) { delete this.ratings[id]; } else this.ratings[id] = value;
		this.save();
	}
	skip(ids: string[], on: boolean) {
		for (const id of ids) { if (on) this.skipped[id] = 1; else delete this.skipped[id]; }
		this.save();
	}
	setOrder(order: Order) { this.order = order; this.save(); }
	/** Takes the place of everything that is here */
	replace(b: { units: Units; stones: Record<string, number>; skipped: Record<string, number>; order?: Order }) {
		this.replaced = true; this.units = { ...b.units }; this.ratings = { ...b.stones }; this.skipped = { ...b.skipped };
		if (b.order) this.order = b.order;
		this.save();
	}
}
export const progress = new Progress();
