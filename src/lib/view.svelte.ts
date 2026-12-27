import { untrack } from 'svelte';
import { REGIONS, guessRegion, type Region } from './region.ts';
import { PACKS } from './packs.ts';
import { progress } from './progress.svelte.ts';
import { CHARACTERS, ORDERS, isSoon, type Group, type Title } from './titles.ts';
import { UNIVERSES, type Universe } from './universes.ts';

const KEY = 'mcu-view-1';
export const MOST_HOURS = 40;
export type Status = 'all' | 'open' | 'started' | 'seen';
interface Filters { status: Status; groups: Group[]; universes: Universe[]; phases: number[]; characters: string[]; packs: string[] }
interface Settings { hideSpoilers: boolean; hideSkipped: boolean; hours: number; /** Character on the profile */ hero: string; /** Country for streaming links, empty: found out by itself */ region: Region | '' }
type List = 'groups' | 'universes' | 'phases' | 'characters' | 'packs';
const none = (): Filters => ({ status: 'all', groups: [], universes: [], phases: [], characters: [], packs: [] });

/** What the timeline shows: filters and personal settings. Both stay on this device. */
class View {
	filters = $state<Filters>(none());
	settings = $state<Settings>({ hideSpoilers: false, hideSkipped: false, hours: 5, hero: '', region: '' });
	private guessed = $state<Region>('US');
	region = $derived.by((): Region => this.settings.region || this.guessed);
	ready = $state(false);
	/** Counts up with every change. "Not watched" is judged at that moment, so a title does not vanish while it is being ticked. */
	stamp = $state(0);

	active = $derived.by(() => (this.filters.status !== 'all' ? 1 : 0) + this.filters.groups.length + this.filters.universes.length + this.filters.phases.length + this.filters.characters.length + this.filters.packs.length);
	list = $derived.by(() => { void this.stamp; void progress.ready; const all = ORDERS[progress.order], f = this.filters, hide = this.settings.hideSkipped; return this.active || hide ? all.filter((t) => matches(t, f) && !(hide && progress.skipped[t.id]) && untrack(() => fits(t, f.status))) : all; });
	positions = $derived.by(() => new Map(this.list.map((t, i) => [t.id, i])));
	next = $derived.by(() => this.list.find(progress.open) ?? null);

	/** What the filter is about, whether watched or not: progress is measured against this */
	scope = $derived.by(() => ORDERS.story.filter((t) => matches(t, this.filters) && !(this.settings.hideSkipped && progress.skipped[t.id])));
	/** What fits the filter right now. The timeline itself keeps a title that has just been ticked until the filter changes. */
	now = $derived.by(() => this.scope.filter((t) => fits(t, this.filters.status)));
	/** How many titles there would be with one part of the filter changed */
	count(change: Partial<Filters>) { const f = { ...this.filters, ...change }; return ORDERS.story.filter((t) => matches(t, f) && fits(t, f.status) && !(this.settings.hideSkipped && progress.skipped[t.id])).length; }

	load() {
		try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); this.filters = known({ ...none(), ...s.filters }); this.settings = valid({ ...this.settings, ...s.settings }); } catch { /* unreadable: defaults */ }
		try { this.guessed = guessRegion(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages); } catch { /* stays as it is */ }
		this.ready = true; this.stamp++;
	}
	private save() { this.stamp++; try { localStorage.setItem(KEY, JSON.stringify({ filters: this.filters, settings: this.settings })); } catch { /* private mode */ } }
	setStatus(s: Status) { this.filters.status = s; this.save(); }
	toggle<K extends List>(list: K, value: Filters[K][number]) { const l = this.filters[list] as unknown[]; this.filters[list] = (l.includes(value) ? l.filter((v) => v !== value) : [...l, value]) as Filters[K]; this.save(); }
	/** Only this, nothing else */
	only(f: Partial<Filters>) { this.filters = { ...none(), ...f }; this.save(); }
	clear() { this.only({}); }
	set<K extends keyof Settings>(key: K, value: Settings[K]) { this.settings[key] = value; this.save(); }
	/** Settings from a backup */
	restore(s: Record<string, unknown>) { this.settings = valid({ ...this.settings, ...s }); this.save(); }
	/** Released, still open titles before this one, among those on screen */
	earlier(t: Title) { const i = this.list.indexOf(t); return i < 0 ? [] : this.list.slice(0, i).filter(progress.open); }
}
/** Only settings that exist, with values that make sense */
const valid = (s: Settings): Settings => ({ hideSpoilers: s.hideSpoilers === true, hideSkipped: s.hideSkipped === true, hours: Math.min(MOST_HOURS, Math.max(1, Math.round(+s.hours) || 5)), hero: CHARACTERS.some((c) => c.id === s.hero) ? s.hero : '', region: Object.hasOwn(REGIONS, s.region) ? s.region : '' });
/** Saved choices that no longer exist would leave the timeline empty */
const known = (f: Filters): Filters => ({ ...f, status: ['open', 'started', 'seen'].includes(f.status) ? f.status : 'all', groups: f.groups.filter((g) => ['film', 'series', 'special'].includes(g)), universes: f.universes.filter((u) => u in UNIVERSES), phases: f.phases.filter((p) => p >= 1 && p <= 6), characters: f.characters.filter((c) => CHARACTERS.some((x) => x.id === c)), packs: f.packs.filter((p) => PACKS.some((x) => x.id === p)) });
/** Within one group any choice will do, all groups have to fit. */
export const matches = (t: Title, f: Filters) =>
	(!f.groups.length || f.groups.includes(t.group)) && (!f.universes.length || t.universes.some((u) => f.universes.includes(u))) && (!f.phases.length || f.phases.includes(t.ownPhase ?? 0)) && (!f.characters.length || f.characters.some((c) => t.characters.includes(c))) && (!f.packs.length || PACKS.some((p) => f.packs.includes(p.id) && p.ids.has(t.id)));
function fits(t: Title, s: Status) {
	if (s === 'all') return true;
	const n = progress.count(t), seen = n === t.units.length;
	return s === 'seen' ? seen : s === 'started' ? n > 0 && !seen : progress.open(t);
}
export const view = new View();
