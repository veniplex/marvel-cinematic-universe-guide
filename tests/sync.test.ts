import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Small stand-in for Firestore: one user document and the watched collection, with an off switch for the network. */
const cloud = vi.hoisted(() => ({ doc: {} as Record<string, any>, watched: new Map<string, any>(), online: true, commits: 0, listeners: [] as ((cached?: boolean) => void)[], user: { uid: 'me', metadata: { lastSignInTime: new Date().toUTCString() }, providerData: [] }, auth: null as null | ((u: unknown) => void) }));
const REMOVE = vi.hoisted(() => Symbol('remove'));
vi.mock('firebase/app', () => ({ initializeApp: () => ({}) }));
vi.mock('firebase/auth', () => ({ getAuth: () => ({ get currentUser() { return cloud.user; } }), deleteUser: async () => cloud.auth!(null), reauthenticateWithPopup: async () => {}, reauthenticateWithRedirect: async () => {}, getRedirectResult: async () => null, signInWithRedirect: async () => {}, onAuthStateChanged: (_: unknown, f: (u: unknown) => void) => { cloud.auth = f; }, signOut: async () => cloud.auth!(null), signInWithPopup: async () => {}, GoogleAuthProvider: class {}, GithubAuthProvider: class {} }));
vi.mock('firebase/firestore', () => {
	const merge = (into: any, from: any) => { for (const [k, v] of Object.entries(from)) if (v === REMOVE) delete into[k]; else if (v && typeof v === 'object') merge((into[k] ??= {}), v); else into[k] = v; };
	return {
		Timestamp: { fromMillis: (n: number) => ({ toMillis: () => n }) }, deleteField: () => REMOVE, initializeFirestore: () => ({}), persistentLocalCache: () => ({}), persistentMultipleTabManager: () => ({}), getDoc: async () => ({}), getDocs: async () => ({ docs: [...cloud.watched.keys()].map((unit) => ({ ref: { unit } })) }),
		collection: () => 'watched', doc: (_: unknown, ...p: string[]) => (p.length > 2 ? { unit: p[3] } : 'doc'),
		onSnapshot: (ref: unknown, _: unknown, f: (s: any) => void) => {
			const send = (cached = false) => f(ref === 'doc' ? { metadata: { fromCache: cached }, data: () => structuredClone(cloud.doc) } : { metadata: { fromCache: cached }, docs: [...cloud.watched].map(([id, v]) => ({ id, data: () => v })) });
			cloud.listeners.push(send); return () => { cloud.listeners = cloud.listeners.filter((l) => l !== send); };
		},
		setDoc: async (_: unknown, data: any) => { if (!cloud.online) throw new Error('offline'); merge(cloud.doc, data); },
		writeBatch: () => { const jobs: (() => void)[] = []; return { set: (r: { unit: string }, v: any) => jobs.push(() => cloud.watched.set(r.unit, v)), delete: (r: { unit: string }) => jobs.push(() => { if (r === ('doc' as unknown)) cloud.doc = {}; else cloud.watched.delete(r.unit); }), commit: async () => { if (!cloud.online) throw new Error('offline'); if (jobs.length > 500) throw new Error('too many'); cloud.commits++; jobs.forEach((j) => j()); } }; }
	};
});
const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
const { progress } = await import('../src/lib/progress.svelte.ts');
const { TITLES, get } = await import('../src/lib/titles.ts');
const { BADGES, earned } = await import('../src/lib/stats.ts');
const sync = await import('../src/lib/sync.ts');
const errors: string[] = [], orders: string[] = [], heroes: (string | undefined)[] = [];
sync.start({}, { user: () => {}, error: (m) => errors.push(m), order: (o) => orders.push(o), hero: (h) => heroes.push(h) });
const settle = () => new Promise((r) => setTimeout(r, 5)), push = (cached = false) => cloud.listeners.forEach((l) => l(cached));
const signIn = async (uid = 'me') => { cloud.auth!({ uid, displayName: 'A', photoURL: null }); push(); await settle(); };

beforeEach(async () => { cloud.online = true; cloud.auth!(null); progress.release(); progress.setOrder('story'); cloud.doc = {}; cloud.watched.clear(); cloud.commits = 0; errors.length = orders.length = heroes.length = 0; await settle(); });
describe('account sync', () => {
	it('uploads what was ticked before signing in and keeps the account data', async () => {
		cloud.watched.set('iron-man', { watchedAt: { toMillis: () => 7 } }); cloud.doc = { locale: 'de', sortMode: 'release', ratings: { 'iron-man': 9 }, stones: { hulk: 2 } };
		progress.toggle(get('thor')); progress.rate('thor', 4); progress.skip(['x-men-animated'], true); await signIn();
		expect([...cloud.watched.keys()].sort()).toEqual(['iron-man', 'thor']); expect(cloud.doc.stones).toEqual({ 'iron-man': 5, hulk: 2, thor: 4 }); expect(cloud.doc.ratings).toBeUndefined(); expect(cloud.doc.skipped).toEqual({ 'x-men-animated': 1 }); expect(cloud.doc.locale).toBe('de');
		expect(progress.units['iron-man']).toBe(7); expect(orders).toEqual(['release']); expect(progress.pending).toEqual({});
	});
	it('takes over an account of the earlier version: nothing is lost, badges unlock by themselves', async () => {
		/* Exactly what the earlier mcu.guide stored: keys of its catalogue, its preferences, and a day long ago */
		const old = JSON.parse(readFileSync('tests/old-units.json', 'utf8')) as string[], day = Date.parse('2026-08-01');
		for (const u of old) cloud.watched.set(u, { watchedAt: { toMillis: () => day } }); cloud.doc = { locale: 'de', theme: 'light', sortMode: 'chronological', filters: { media: 'films', hideWatched: true } }; const before = structuredClone(cloud.doc);
		await signIn(); const known = new Set(TITLES.flatMap((t) => t.units));
		expect(old.filter((u) => !known.has(u))).toEqual([]); expect(Object.keys(progress.units)).toHaveLength(old.length); expect(progress.seenAt(get('iron-man'))).toBe(day);
		const has = BADGES.filter(earned).map((b) => b.id); for (const id of ['first', '25', 'half', 'day', '100', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5', 'saga-0', 'street', 'shield']) expect(has).toContain(id);
		expect(cloud.watched.size).toBe(old.length); expect(cloud.commits).toBe(0); expect(cloud.doc).toEqual(before);
	});
	it('deletes an account completely', async () => {
		await signIn(); progress.toggle(get('thor')); progress.rate('thor', 6); await settle(); cloud.auth!; await sync.remove(); await settle();
		expect(cloud.watched.size).toBe(0); expect(cloud.doc).toEqual({}); expect(progress.units).toEqual({}); expect(progress.owner).toBeNull();
	});
	it('splits large uploads', async () => { progress.set(TITLES.flatMap((t) => t.units), true); const n = Object.keys(progress.units).length; await signIn(); await settle(); expect(cloud.watched.size).toBe(n); expect(cloud.commits).toBeGreaterThan(1); });
	it('writes, removes and unrates', async () => {
		await signIn(); progress.toggle(get('thor')); progress.rate('thor', 5); await settle(); expect(cloud.watched.has('thor')).toBe(true); expect(cloud.doc.stones.thor).toBe(5);
		progress.toggle(get('thor')); progress.rate('thor', 5); await settle(); expect(cloud.watched.has('thor')).toBe(false); expect(cloud.doc.stones).toEqual({});
	});
	it('does not merge with an empty cache before the server answered', async () => { progress.toggle(get('thor')); cloud.auth!({ uid: 'me' }); push(true); await settle(); expect(progress.owner).toBeNull(); push(); await settle(); expect(progress.owner).toBe('me'); });
	it('keeps changes made offline and sends them later', async () => {
		await signIn(); cloud.online = false; progress.toggle(get('thor')); await settle(); expect(errors.at(-1)).toMatch(/kept on this device/); expect(progress.pending).toHaveProperty('thor');
		push(); expect(progress.seen(get('thor'))).toBe(true); cloud.online = true; push(); await settle(); expect(cloud.watched.has('thor')).toBe(true); expect(progress.pending).toEqual({});
	});
	it('keeps the chosen picture in the account', async () => {
		await signIn(); expect(heroes.at(-1)).toBeUndefined(); progress.queueHero('thor'); await settle(); expect(cloud.doc.hero).toBe('thor'); expect(progress.pendingHero).toBeNull();
		cloud.doc.hero = 'loki'; push(); expect(heroes.at(-1)).toBe('loki'); cloud.online = false; progress.queueHero(''); await settle(); const n = heroes.length; push(); expect(heroes).toHaveLength(n); expect(progress.pendingHero).toBe('');
		cloud.online = true; push(); await settle(); expect(cloud.doc.hero).toBe(''); await sync.signOut(); expect(heroes.at(-1)).toBe(''); expect(cloud.doc.hero).toBe('');
	});
	it('signing out forgets the progress on this device only', async () => { await signIn(); progress.toggle(get('thor')); await settle(); await sync.signOut(); expect(progress.units).toEqual({}); expect(cloud.watched.has('thor')).toBe(true); });
	it('saves a changed order under the name mcu.guide uses', async () => { await signIn(); progress.setOrder('release'); await settle(); expect(cloud.doc.sortMode).toBe('release'); });
});
