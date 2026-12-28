import { allFromTen } from './stones.ts';
import { TITLES, isSoon, type Order, type Title } from './titles.ts';

const KEY = 'mcu-timeline-1';
type Units = Record<string, number>;
interface Saved { units: Units; stones: Record<string, number>; order: Order; owner: string | null; skipped: Record<string, number>; pending: Units; pendingStones: Record<string, number>; pendingSkipped: Record<string, number>; pendingHero: string | null }
/** Written before ratings were given in stones */
interface Older { ratings?: Record<string, number>; pendingRatings?: Record<string, number> }

/**
 * Watched titles, ratings and the chosen order. Lives in this browser first; while signed in,
 * every change is also queued in `pending` until the account has taken it (0 means removed).
 */
export class Progress {
	units = $state<Units>({});
	/** One to six Infinity Stones */
	ratings = $state<Record<string, number>>({});
	/** Titles this person does not want to watch: never suggested as next */
	skipped = $state<Record<string, number>>({});
	order = $state<Order>('story');
	ready = $state(false);
	/** Chosen on this page view: the account's older choice must not flip it back */
	orderPicked = false;
	/** Just replaced by a backup: nothing in it was earned now */
	replaced = false;
	owner: string | null = null;
	pending: Units = {};
	pendingRatings: Record<string, number> = {};
	pendingSkipped: Record<string, number> = {};
	/** Profile picture the account does not know yet: a character, or '' for the person's own photo */
	pendingHero: string | null = null;
	onchange: (() => void) | null = null;

	load() {
		if (this.ready) return;
		this.read();
		this.ready = true;
		addEventListener('storage', (e) => { if (e.key === KEY) this.read(); });
	}
	private read() {
		try {
			const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved> & Older;
			this.units = s.units ?? {}; this.ratings = s.stones ?? allFromTen(s.ratings); this.owner = s.owner ?? null; this.pending = s.pending ?? {}; this.pendingRatings = s.pendingStones ?? allFromTen(s.pendingRatings); this.skipped = s.skipped ?? {}; this.pendingSkipped = s.pendingSkipped ?? {}; this.pendingHero = s.pendingHero ?? null;
			if (s.order === 'release' || s.order === 'story') this.order = s.order;
			else if (localStorage.getItem('sortMode') === 'release') this.order = 'release'; // chosen in the earlier version of mcu.guide
		} catch { /* unreadable or blocked storage: start empty */ }
	}
	save() {
		try { localStorage.setItem(KEY, JSON.stringify({ units: this.units, stones: this.ratings, order: this.order, owner: this.owner, pending: this.pending, pendingStones: this.pendingRatings, skipped: this.skipped, pendingSkipped: this.pendingSkipped, pendingHero: this.pendingHero } satisfies Saved)); } catch { /* private mode */ }
	}
	private changed() { this.save(); if (this.owner) this.onchange?.(); }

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
			if (this.owner) this.pending[u] = on ? now : 0;
		}
		this.changed();
	}
	toggle(t: Title) { const on = !this.seen(t); this.set(t.units, on); return on; }
	rate(id: string, value: number) {
		if (this.ratings[id] === value || !value) { delete this.ratings[id]; value = 0; } else this.ratings[id] = value;
		if (this.owner) this.pendingRatings[id] = value;
		this.changed();
	}
	skip(ids: string[], on: boolean) {
		for (const id of ids) { if (on) this.skipped[id] = 1; else delete this.skipped[id]; if (this.owner) this.pendingSkipped[id] = on ? 1 : 0; }
		this.changed();
	}
	/** The picture itself is one of the settings in view.svelte.ts */
	queueHero(id: string) { if (this.owner) { this.pendingHero = id; this.changed(); } }
	setOrder(order: Order) { this.orderPicked = true; this.order = order; this.changed(); }
	/** Takes the place of everything that is here, also in the account */
	replace(b: { units: Units; stones: Record<string, number>; skipped: Record<string, number>; order?: Order }) {
		if (this.owner) for (const [old, now, wait] of [[this.units, b.units, this.pending], [this.ratings, b.stones, this.pendingRatings], [this.skipped, b.skipped, this.pendingSkipped]])
			for (const k of new Set([...Object.keys(old), ...Object.keys(now)])) if (old[k] !== now[k]) wait[k] = now[k] ?? 0;
		this.replaced = true; this.units = { ...b.units }; this.ratings = { ...b.stones }; this.skipped = { ...b.skipped };
		if (b.order) { this.orderPicked = true; this.order = b.order; }
		this.changed();
	}

	/** The account has answered. What was ticked here before signing in joins it; another account's leftovers do not. */
	adopt(uid: string, units: Units, ratings: Record<string, number>, skipped: Record<string, number> = {}) {
		if (this.owner === null) {
			for (const [u, at] of Object.entries(this.units)) if (!units[u]) this.pending[u] = at;
			for (const [id, v] of Object.entries(this.ratings)) if (!ratings[id]) this.pendingRatings[id] = v;
			for (const id of Object.keys(this.skipped)) if (!skipped[id]) this.pendingSkipped[id] = 1;
		} else if (this.owner !== uid) { this.pending = {}; this.pendingRatings = {}; this.pendingSkipped = {}; this.pendingHero = null; }
		this.owner = uid;
		this.units = overlay(units, this.pending); this.ratings = overlay(ratings, this.pendingRatings); this.skipped = overlay(skipped, this.pendingSkipped);
		this.save();
	}
	/** Signed out: the progress stays in the account, this device forgets it */
	release() { this.owner = null; this.units = {}; this.ratings = {}; this.pending = {}; this.pendingRatings = {}; this.skipped = {}; this.pendingSkipped = {}; this.pendingHero = null; this.save(); }
}
export function overlay(base: Record<string, number>, changes: Record<string, number>) {
	const out = { ...base };
	for (const [k, v] of Object.entries(changes)) if (v) out[k] = v; else delete out[k];
	return out;
}
export const progress = new Progress();
