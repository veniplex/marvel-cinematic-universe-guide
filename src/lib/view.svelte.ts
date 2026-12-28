import { untrack } from 'svelte';
import { guessRegion, type Region } from './region.ts';
import { PACKS } from './packs.ts';
import { progress } from './progress.svelte.ts';
import { CHARACTERS, ORDERS, isSoon, type Group, type Title } from './titles.ts';
import { UNIVERSES, type Universe } from './universes.ts';

const KEY = 'mcu-view-1';
export const MOST_HOURS = 40;
export type Status = 'all' | 'open' | 'started' | 'seen';
interface Filters { status: Status; groups: Group[]; universes: Universe[]; phases: number[]; characters: string[]; packs: string[] }
interface Settings { hideSpoilers: boolean; hideSkipped: boolean; /** Watched titles leave the timeline, unless the filter asks for them */ hideSeen: boolean; hours: number; /** Character on the profile */ hero: string }
type List = 'groups' | 'universes' | 'phases' | 'characters' | 'packs';
const none = (): Filters => ({ status: 'all', groups: [], universes: [], phases: [], characters: [], packs: [] });

/** What the timeline shows: filters and personal settings. Both stay on this device, except for the picture, which goes along with an account. */
class View {
	filters = $state<Filters>(none());
	settings = $state<Settings>({ hideSpoilers: false, hideSkipped: false, hideSeen: false, hours: 5, hero: '' });
	/** Country for the age rating, found out by itself */
	region = $state<Region>('US');
	ready = $state(false);
	/** Counts up with every change. "Not watched" is judged at that moment, so a title does not vanish while it is being ticked. */
	stamp = $state(0);

	active = $derived.by(() => (this.filters.status !== 'all' ? 1 : 0) + this.filters.groups.length + this.filters.universes.length + this.filters.phases.length + this.filters.characters.length + this.filters.packs.length);
	/** Skipped titles are hidden only while they are unwatched: once watched, they count like any other */
	private away = (t: Title) => this.settings.hideSkipped && !!progress.skipped[t.id] && !progress.seen(t);
	private wanted = (s: Status) => (s === 'all' && this.settings.hideSeen ? 'unseen' : s);
	list = $derived.by(() => { void this.stamp; void progress.ready; if (this.settings.hideSkipped) void Object.keys(progress.skipped).length; const all = ORDERS[progress.order], f = this.filters, s = this.wanted(f.status); return this.active || s !== 'all' || this.settings.hideSkipped ? all.filter((t) => matches(t, f) && untrack(() => !this.away(t) && fits(t, s))) : all; });
	positions = $derived.by(() => new Map(this.list.map((t, i) => [t.id, i])));
	next = $derived.by(() => this.list.find(progress.open) ?? null);

	/** What the filter is about, whether watched or not: progress is measured against this */
	scope = $derived.by(() => ORDERS.story.filter((t) => matches(t, this.filters) && !this.away(t)));
	/** What fits the filter right now. The timeline itself keeps a title that has just been ticked until the filter changes. */
	now = $derived.by(() => this.scope.filter((t) => fits(t, this.wanted(this.filters.status))));
	/** The timeline still shows something that no longer fits, or lacks something that does */
	stale = $derived.by(() => { const now = new Set(this.now); return now.size !== this.list.length || this.list.some((t) => !now.has(t)); });
	/** Judges every title again */
	refresh() { this.stamp++; }
	/** How many titles there would be with one part of the filter changed */
	count(change: Partial<Filters>) { const f = { ...this.filters, ...change }; return ORDERS.story.filter((t) => matches(t, f) && fits(t, this.wanted(f.status)) && !this.away(t)).length; }

	load() {
		try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); this.filters = known({ ...none(), ...s.filters }); this.settings = valid({ ...this.settings, ...s.settings }); } catch { /* unreadable: defaults */ }
		try { this.region = guessRegion(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages); } catch { /* stays as it is */ }
		this.ready = true; this.stamp++;
	}
	private save() { this.stamp++; try { localStorage.setItem(KEY, JSON.stringify({ filters: this.filters, settings: this.settings })); } catch { /* private mode */ } }
	setStatus(s: Status) { this.filters.status = s; this.save(); }
	toggle<K extends List>(list: K, value: Filters[K][number]) { const l = this.filters[list] as unknown[]; this.filters[list] = (l.includes(value) ? l.filter((v) => v !== value) : [...l, value]) as Filters[K]; this.save(); }
	/** Only this, nothing else */
	only(f: Partial<Filters>) { this.filters = { ...none(), ...f }; this.save(); }
	clear() { this.only({}); }
	set<K extends keyof Settings>(key: K, value: Settings[K]) { this.settings[key] = value; this.save(); }
	/** The person's picture, on their other devices too */
	pick(hero: string) { this.set('hero', hero); progress.queueHero(hero); }
	/** Settings from a backup */
	restore(s: Record<string, unknown>) { const before = this.settings.hero; this.settings = valid({ ...this.settings, ...s }); this.save(); if (this.settings.hero !== before) progress.queueHero(this.settings.hero); }
	/** The picture chosen on another device */
	take(hero: string) { if (hero !== this.settings.hero) { this.settings = valid({ ...this.settings, hero }); this.save(); } }
	/** Released, still open titles before this one, among those on screen */
	earlier(t: Title) { const i = this.list.indexOf(t); return i < 0 ? [] : this.list.slice(0, i).filter(progress.open); }
}
/** Only settings that exist, with values that make sense */
const valid = (s: Settings): Settings => ({ hideSpoilers: s.hideSpoilers === true, hideSkipped: s.hideSkipped === true, hideSeen: s.hideSeen === true, hours: Math.min(MOST_HOURS, Math.max(1, Math.round(+s.hours) || 5)), hero: CHARACTERS.some((c) => c.id === s.hero) ? s.hero : '' });
/** Saved choices that no longer exist would leave the timeline empty */
const known = (f: Filters): Filters => ({ ...f, status: ['open', 'started', 'seen'].includes(f.status) ? f.status : 'all', groups: f.groups.filter((g) => ['film', 'series', 'special'].includes(g)), universes: f.universes.filter((u) => u in UNIVERSES), phases: f.phases.filter((p) => p >= 1 && p <= 6), characters: f.characters.filter((c) => CHARACTERS.some((x) => x.id === c)), packs: f.packs.filter((p) => PACKS.some((x) => x.id === p)) });
/** Within one group any choice will do, all groups have to fit. */
export const matches = (t: Title, f: Filters) =>
	(!f.groups.length || f.groups.includes(t.group)) && (!f.universes.length || t.universes.some((u) => f.universes.includes(u))) && (!f.phases.length || f.phases.includes(t.ownPhase ?? 0)) && (!f.characters.length || f.characters.some((c) => t.characters.includes(c))) && (!f.packs.length || PACKS.some((p) => f.packs.includes(p.id) && p.ids.has(t.id)));
function fits(t: Title, s: Status | 'unseen') {
	if (s === 'all') return true;
	const n = progress.count(t), seen = n === t.units.length;
	return s === 'seen' ? seen : s === 'unseen' ? !seen : s === 'started' ? n > 0 && !seen : progress.open(t);
}
export const view = new View();
