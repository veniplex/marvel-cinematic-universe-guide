import type { Group } from '../src/lib/titles.ts';
import type { Universe } from '../src/lib/universes.ts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
vi.stubGlobal('addEventListener', () => {});
const { progress } = await import('../src/lib/progress.svelte.ts');
const { clock } = await import('../src/lib/clock.svelte.ts');
const { ORDERS, get, isSoon } = await import('../src/lib/titles.ts');
const { view } = await import('../src/lib/view.svelte.ts');
const { read, restore, write } = await import('../src/lib/backup.ts');
const { BADGES, badgeAt, builtOn, earned, minutesLeft, partsIn, seenIn } = await import('../src/lib/stats.ts');

beforeEach(() => { progress.release(); progress.setOrder('story'); view.clear(); });
describe('progress', () => {
	it('ticks films and whole series', () => {
		const s = get('daredevil-s1'); progress.toggle(s); expect(progress.seen(s)).toBe(true); expect(progress.count(s)).toBe(13);
		progress.set([s.units[3]], false); expect(progress.seen(s)).toBe(false); expect(progress.count(s)).toBe(12);
	});
	it('next follows the chosen order', () => { expect(view.next?.id).toBe('eyes-of-wakanda'); progress.setOrder('release'); expect(view.next?.id).toBe('x-men-animated'); });
	it('queues nothing without an account', () => { progress.toggle(get('thor')); expect(progress.pending).toEqual({}); });
	it('joins guest progress with the account on first sign-in', () => {
		progress.toggle(get('thor')); progress.rate('thor', 8); progress.adopt('me', { 'iron-man': 5 }, { thor: 3, 'iron-man': 9 });
		expect(Object.keys(progress.units).sort()).toEqual(['iron-man', 'thor']); expect(progress.pending).toHaveProperty('thor'); expect(progress.pending).not.toHaveProperty('iron-man'); expect(progress.ratings).toEqual({ thor: 3, 'iron-man': 9 });
	});
	it('afterwards the account wins, except for changes still on their way', () => {
		progress.adopt('me', { thor: 1, 'iron-man': 1 }, {}); progress.set(['thor'], false); progress.adopt('me', { thor: 1 }, {});
		expect(progress.units).toEqual({}); expect(progress.pending).toEqual({ thor: 0 });
	});
	it('leaves skipped titles out of next', () => { progress.skip(['eyes-of-wakanda'], true); expect(view.next?.id).toBe('captain-america-the-first-avenger'); progress.skip(['eyes-of-wakanda'], false); expect(view.next?.id).toBe('eyes-of-wakanda'); });
	it('never mixes two accounts', () => { progress.adopt('a', { thor: 1 }, {}); progress.set(['iron-man'], true); progress.adopt('b', {}, {}); expect(progress.units).toEqual({}); expect(progress.pending).toEqual({}); });
	it('offers earlier open titles only', () => { expect(view.earlier(get('iron-man')).length).toBeGreaterThan(3); progress.set(view.earlier(get('iron-man')).flatMap((t) => t.units), true); expect(view.earlier(get('iron-man'))).toEqual([]); });
});
describe('filters', () => {
	it('combine: any choice within a group, all groups together', () => {
		view.only({ characters: ['loki'], groups: ['series'] }); expect(view.list.map((t) => t.id)).toContain('loki-s1'); expect(view.list.every((t) => t.group === 'series' && t.characters.includes('loki'))).toBe(true);
		view.only({ phases: [1, 2] }); expect(view.list).toHaveLength(12);
	});
	it('split by progress', () => {
		progress.toggle(get('thor')); view.setStatus('open'); expect(view.list.some((t) => t.id === 'thor')).toBe(false);
		view.setStatus('seen'); expect(view.list.map((t) => t.id)).toEqual(['thor']);
	});
	it('count what they show, in every combination', () => {
		progress.set(ORDERS.story.slice(0, 30).flatMap((t) => t.units), true); progress.set(get('loki-s1').units.slice(0, 2), true); progress.skip(['thor-ragnarok'], true);
		for (const status of ['all', 'open', 'started', 'seen'] as const) for (const groups of [[], ['film'], ['series', 'special']] as Group[][]) for (const universes of [[], ['mcu'], ['fox', 'sony']] as Universe[][]) for (const phases of [[], [6]]) for (const characters of [[], ['loki', 'wolverine']]) {
			const f = { status, groups, universes, phases, characters, packs: [] }; view.only(f); expect(view.count({}), JSON.stringify(f)).toBe(view.list.length); expect(view.now.length).toBe(view.list.length);
		}
	});
	it('work the same in both orders', () => {
		progress.set(ORDERS.story.slice(0, 40).flatMap((t) => t.units), true); progress.skip(['logan', 'thor'], true);
		for (const hideSeen of [false, true]) for (const hideSkipped of [false, true]) for (const status of ['all', 'open', 'started', 'seen'] as const) for (const characters of [[], ['loki', 'wolverine']]) {
			view.set('hideSeen', hideSeen); view.set('hideSkipped', hideSkipped); view.only({ status, characters });
			const ids = (['story', 'release'] as const).map((o) => { progress.setOrder(o); expect(view.list.map((t) => t.id)).toEqual(ORDERS[o].filter((t) => view.list.includes(t)).map((t) => t.id)); expect(view.stale).toBe(false); expect(view.count({})).toBe(view.list.length); expect(view.next).toBe(view.list.find(progress.open) ?? null); return view.list.map((t) => t.id).sort(); });
			expect(ids[0]).toEqual(ids[1]); if (hideSeen && status !== 'seen') expect(view.list.some(progress.seen)).toBe(false);
		}
		view.set('hideSeen', false); view.set('hideSkipped', false);
	});
	it('can hide watched titles, but not from the filter that asks for them', () => {
		progress.toggle(get('thor')); view.set('hideSeen', true); expect(view.list).toHaveLength(148); expect(seenIn(view.scope)).toBe(1); view.setStatus('seen'); expect(view.list.map((t) => t.id)).toEqual(['thor']); view.clear(); view.set('hideSeen', false);
	});
	it('keep a skipped title that has been watched', () => { progress.skip(['thor'], true); progress.toggle(get('thor')); view.set('hideSkipped', true); expect(view.list).toContain(get('thor')); view.set('hideSkipped', false); });
	it('measure progress against everything that fits, watched or not', () => { progress.toggle(get('spider-man')); view.only({ universes: ['raimi'], status: 'open' }); expect(view.list).toHaveLength(3); expect(view.scope).toHaveLength(4); });
	it('never suggest skipped or coming titles as "To watch"', () => { progress.skip(['thor'], true); view.setStatus('open'); expect(view.list.map((t) => t.id)).not.toContain('thor'); expect(view.list.every(progress.open)).toBe(true); });
	it('ignore saved choices that no longer exist', () => { store.set('mcu-view-1', JSON.stringify({ filters: { packs: ['quick'], characters: ['nobody'], phases: [9] } })); view.load(); expect(view.active).toBe(0); expect(view.list).toHaveLength(149); });
	it('decide what comes next', () => { view.only({ universes: ['fox'] }); expect(view.next?.universes).toContain('fox'); });
	it('can hide skipped titles', () => { progress.skip(['thor'], true); view.set('hideSkipped', true); expect(view.list).toHaveLength(148); view.set('hideSkipped', false); expect(view.list).toHaveLength(149); });
});
describe('overview', () => {
	it('earns badges from progress alone', () => {
		const b = (id: string) => BADGES.find((x) => x.id === id)!; expect(BADGES.every((x) => x.goal > 0 && badgeAt(x) === 0)).toBe(true);
		progress.toggle(get('iron-man')); expect(earned(b('first'))).toBe(true); expect(badgeAt(b('phase-1'))).toBe(1);
		progress.set(b('phase-1').list!.flatMap((t) => t.units), true); expect(earned(b('phase-1'))).toBe(true);
		expect(b('events').list).toHaveLength(10);
	});
	it('keeps a badge when something new comes out later, and asks for everything out until then', () => {
		const b = BADGES.find((x) => x.id === 'xmen')!, all = b.list!; expect(all.some(isSoon)).toBe(false); progress.set(all.flatMap((t) => t.units), true); expect(earned(b)).toBe(true);
		const s3 = get('x-men-97-s3'), date = s3.date; const today = clock.today; s3.date = '2027-07-01'; clock.today = '2027-08-01'; expect(isSoon(s3)).toBe(false); expect(earned(b)).toBe(true);
		progress.set(get('logan').units, false); expect(earned(b)).toBe(false); s3.date = date; clock.today = today;
	});
	it('lets nobody finish a phase before its last film is out', () => { progress.set(ORDERS.story.filter((t) => !isSoon(t)).flatMap((t) => t.units), true); expect(earned(BADGES.find((x) => x.id === 'phase-6')!)).toBe(false); expect(earned(BADGES.find((x) => x.id === 'all')!)).toBe(true); });
	it('counts every episode as one', () => {
		const s = get('loki-s1'); progress.set(s.units.slice(0, 2), true); progress.toggle(get('thor')); expect(progress.total).toBe(3); expect(seenIn([s, get('thor')])).toBe(3); expect(partsIn([s, get('thor')])).toBe(7);
		expect(badgeAt(BADGES.find((x) => x.id === '25')!)).toBe(3);
	});
	it('counts remaining time by episode', () => { const s = get('loki-s1'); progress.set(s.units.slice(0, 3), true); expect(minutesLeft([s])).toBe(s.mins!.slice(3).reduce((a, b) => a + b)); });
	it('knows what a title builds on', () => { const l = builtOn('avengers-endgame').map((t) => t.id); expect(l).toContain('avengers-infinity-war'); expect(l).not.toContain('avengers-endgame'); });
	it('replaces everything with a backup, after a round trip through a file', () => {
		progress.toggle(get('thor')); progress.rate('thor', 5); progress.skip(['venom'], true); progress.setOrder('release'); view.set('hero', 'thor'); view.set('hours', 12); const file = write();
		progress.toggle(get('iron-man')); progress.toggle(get('thor')); progress.setOrder('story'); view.set('hero', ''); view.set('hours', 3);
		restore(read(file)!); expect(Object.keys(progress.units)).toEqual(['thor']); expect(progress.ratings).toEqual({ thor: 5 }); expect(progress.skipped).toEqual({ venom: 1 }); expect(progress.order).toBe('release'); expect(view.settings).toMatchObject({ hero: 'thor', hours: 12 });
	});
	it('keeps only what it knows from a file', () => {
		expect(read('{}')).toBe(null); expect(read('no json')).toBe(null);
		const b = read(JSON.stringify({ app: 'mcu-timeline', units: { 'iron-man': 5, nonsense: 3, thor: 'x' }, stones: { thor: 5, 'iron-man': 99 }, order: 'sideways', settings: { hours: 999, hero: 'nobody', region: 'DE' } }))!;
		expect(b).toMatchObject({ units: { 'iron-man': 5 }, stones: { thor: 5 }, order: undefined }); restore(b); expect(view.settings).toMatchObject({ hours: 40, hero: '' }); expect(view.settings).not.toHaveProperty('region');
		expect(read(JSON.stringify({ app: 'mcu-timeline', ratings: { thor: 10 } }))!.stones).toEqual({ thor: 6 });
	});
	it('tells the account what a backup takes away', () => {
		progress.toggle(get('thor')); progress.adopt('me', { thor: 1 }, { thor: 3 }); progress.replace({ units: { 'iron-man': 7 }, stones: {}, skipped: { venom: 1 } });
		expect(progress.pending).toMatchObject({ thor: 0, 'iron-man': 7 }); expect(progress.pendingRatings).toEqual({ thor: 0 }); expect(progress.pendingSkipped).toEqual({ venom: 1 });
	});
	it('takes a title off the timeline as soon as it is skipped, if skipped ones are hidden', () => {
		view.set('hideSkipped', true); progress.skip(['thor'], true); expect(view.list.some((t) => t.id === 'thor')).toBe(false); progress.skip(['thor'], false); expect(view.list.some((t) => t.id === 'thor')).toBe(true); view.set('hideSkipped', false);
	});
	it('turns ratings from 1 to 10 into Infinity Stones, once', async () => {
		const { fromTen, STONES, stonesFor } = await import('../src/lib/stones.ts'); expect([0, 16, 17, 33, 34, 50, 51, 66, 67, 83, 84, 100].map(stonesFor)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]); expect(STONES).toHaveLength(6); expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(fromTen)).toEqual([0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6]);
		const { Progress } = await import('../src/lib/progress.svelte.ts'); store.set('mcu-timeline-1', JSON.stringify({ units: {}, ratings: { thor: 10, 'iron-man': 5 }, owner: null }));
		const a = new Progress(); a.load(); expect(a.ratings).toEqual({ thor: 6, 'iron-man': 3 }); a.save(); const b = new Progress(); b.load(); expect(b.ratings).toEqual({ thor: 6, 'iron-man': 3 });
	});
});
