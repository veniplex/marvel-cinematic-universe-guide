import { T } from './lang.svelte.ts';
import { progress } from './progress.svelte.ts';
import { TITLES, isSoon, plural, type Title } from './titles.ts';
import { UNIVERSES } from './universes.ts';
import { view } from './view.svelte.ts';

interface Message { text: string; action?: string; run?: () => void }
class Toast {
	current = $state<Message | null>(null);
	private timer = 0;
	show(m: Message, ms = 7000) { clearTimeout(this.timer); this.current = m; this.timer = window.setTimeout(() => (this.current = null), ms); }
	hide() { clearTimeout(this.timer); this.current = null; }
}
export const toast = new Toast();

let passed = 0; // offers nobody took, so it stops asking
/** Ticks a title on or off. With several earlier ones still open, offers to tick those as well. */
export function tick(t: Title) {
	const on = progress.toggle(t);
	if (on && navigator.userActivation?.isActive) navigator.vibrate?.(12);
	const open = on ? view.earlier(t) : [];
	if (open.length < 3 || passed >= 3) { toast.hide(); return on; }
	passed++;
	toast.show({
		text: T('{titles} still open', { titles: plural(open.length, 'earlier title') }), action: T('Mark as watched'),
		run: () => {
			passed = 0; const units = open.flatMap((e) => e.units).filter((u) => !progress.units[u]); progress.set(units, true);
			toast.show({ text: T('{titles} marked as watched', { titles: plural(open.length, 'title') }), action: T('Undo'), run: () => { progress.set(units, false); toast.hide(); } });
		}
	});
	return on;
}

/** Leaves a title out of "next up". For titles of another universe it offers to skip that whole universe. */
export function skip(t: Title) {
	const on = !progress.skipped[t.id]; progress.skip([t.id], on); toast.hide();
	const u = t.universes[0]; if (u === 'mcu') return;
	const rest = TITLES.filter((e) => e.universes[0] === u && !isSoon(e) && !progress.seen(e) && !!progress.skipped[e.id] !== on).map((e) => e.id);
	if (rest.length) toast.show({ text: T('{n} more from {name}', { n: rest.length, name: T(UNIVERSES[u].name) }), action: T(on ? 'Skip too' : 'Bring back'), run: () => { progress.skip(rest, on); toast.hide(); } });
}
