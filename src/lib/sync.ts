import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { GithubAuthProvider, GoogleAuthProvider, deleteUser, getAuth, onAuthStateChanged, getRedirectResult, reauthenticateWithPopup, reauthenticateWithRedirect, signInWithPopup, signInWithRedirect, signOut as leave, type Auth, type User } from 'firebase/auth';
import { Timestamp, collection, deleteField, doc, getDoc, getDocs, initializeFirestore, onSnapshot, persistentLocalCache, persistentMultipleTabManager, setDoc, writeBatch, type Firestore } from 'firebase/firestore';
import { progress } from './progress.svelte.ts';
import { allFromTen } from './stones.ts';
import type { Order } from './titles.ts';

interface Listeners { user: (u: { name: string; photo: string | null } | null) => void; error: (message: string) => void; order: (o: Order) => void; /** Picture in the account, undefined if none was ever chosen there */ hero: (id: string | undefined) => void }
let auth: Auth, db: Firestore, uid: string | null = null, on: Listeners, stops: (() => void)[] = [];

/**
 * users/{uid}                  settings, ratings (`stones`, 1 to 6), skipped titles and the picture (`hero`), shared with mcu.guide (always merged)
 * users/{uid}/watched/{unit}   one document per watched title or episode
 */
export function start(config: FirebaseOptions, listeners: Listeners) {
	on = listeners;
	const app = initializeApp(config);
	auth = getAuth(app);
	db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
	progress.onchange = flush;
	onAuthStateChanged(auth, (u) => {
		stop(); uid = u?.uid ?? null;
		on.user(u && { name: u.displayName || u.email || 'Signed in', photo: photoOf(u) });
		if (u) listen(u.uid); else if (progress.owner) { progress.release(); on.hero(''); }
	});
}
/** Large enough for the profile page. Google hands out 96 pixels unless asked for more. */
const photoOf = (u: User) => (u.photoURL ?? u.providerData?.find((p) => p.photoURL)?.photoURL ?? null)?.replace(/=s\d+-c$/, '=s300-c') ?? null;
function stop() { stops.forEach((f) => f()); stops = []; }

function listen(id: string) {
	let units: Record<string, number> | null = null, ratings: Record<string, number> | null = null, skipped: Record<string, number> = {}, hero: string | undefined, first = true;
	const apply = () => { if (!units || !ratings || uid !== id) return; progress.adopt(id, units, ratings, skipped); if (progress.pendingHero === null) on.hero(hero); flush(); };
	const failed = () => on.error('Your progress could not be loaded. It is still saved on this device.');
	stops.push(
		onSnapshot(collection(db, 'users', id, 'watched'), { includeMetadataChanges: true }, (s) => {
			if (s.metadata.fromCache && !units) return; // wait for the real answer before merging
			units = Object.fromEntries(s.docs.map((d) => [d.id, (d.data({ serverTimestamps: 'estimate' }).watchedAt as Timestamp | undefined)?.toMillis?.() ?? Date.now()])); apply();
		}, failed),
		onSnapshot(doc(db, 'users', id), { includeMetadataChanges: true }, (s) => {
			if (s.metadata.fromCache && !ratings) return;
			const older = s.data()?.ratings as Record<string, number> | undefined;
			ratings = { ...allFromTen(older), ...s.data()?.stones }; skipped = s.data()?.skipped ?? {}; const h = s.data()?.hero; hero = typeof h === 'string' ? h : undefined;
			if (first) { first = false; const m = s.data()?.sortMode; if (m) on.order(m === 'release' ? 'release' : 'story'); }
			/* Ratings from before the stones: converted once, then the old ones go */
			if (older && !s.metadata.fromCache) setDoc(doc(db, 'users', id), { stones: ratings, ratings: deleteField() }, { merge: true }).catch(() => {});
			apply();
		}, failed)
	);
}

const waiting = () => progress.pendingHero !== null || [progress.pending, progress.pendingRatings, progress.pendingSkipped].some((m) => Object.keys(m).length > 0);
let sending = false, again = false, retry: ReturnType<typeof setTimeout> | undefined, sentOrder: Order | null = null;
/** Sends queued changes. Entries leave the queue once stored, so a closed tab or a lost connection loses nothing. */
async function flush() {
	if (!uid || progress.owner !== uid) return;
	if (sending) { again = true; return; }
	sending = true;
	const id = uid;
	try {
		do {
			again = false;
			const units = Object.entries(progress.pending).slice(0, 450), ratings = { ...progress.pendingRatings }, skipped = { ...progress.pendingSkipped }, hero = progress.pendingHero, order = progress.order;
			if (units.length) {
				const b = writeBatch(db);
				for (const [u, at] of units) { const ref = doc(db, 'users', id, 'watched', u); if (at) b.set(ref, { watchedAt: Timestamp.fromMillis(at) }); else b.delete(ref); }
				await b.commit();
				if (progress.owner !== id) return;
				for (const [u, at] of units) if (progress.pending[u] === at) delete progress.pending[u];
			}
			const maps = { stones: ratings, skipped }, changed = Object.entries(maps).filter(([, m]) => Object.keys(m).length);
			if (changed.length || hero !== null || (sentOrder !== null && sentOrder !== order)) {
				await setDoc(doc(db, 'users', id), { sortMode: order === 'story' ? 'chronological' : 'release', ...(hero !== null && { hero }), ...Object.fromEntries(changed.map(([n, m]) => [n, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v || deleteField()]))])) }, { merge: true });
				if (progress.owner !== id) return;
				for (const [k, v] of Object.entries(ratings)) if (progress.pendingRatings[k] === v) delete progress.pendingRatings[k];
				if (progress.pendingHero === hero) progress.pendingHero = null;
				for (const [k, v] of Object.entries(skipped)) if (progress.pendingSkipped[k] === v) delete progress.pendingSkipped[k];
			}
			sentOrder = order;
			progress.save();
			if (waiting()) again = true;
		} while (again);
		on.error('');
	} catch {
		on.error('Changes could not be saved to your account. They are kept on this device.');
		clearTimeout(retry); retry = setTimeout(flush, again ? 0 : 30_000);
	} finally { sending = false; }
}

/** Removes the account with everything stored in it. Asks to sign in once more first if that was a while ago, so nothing is half deleted. */
export async function remove(here = false) {
	const u = auth.currentUser; if (!u) throw new Error('signed out');
	if (Date.now() - Date.parse(u.metadata.lastSignInTime ?? '1970') > 240_000) await (here ? reauthenticateWithRedirect : reauthenticateWithPopup)(u, u.providerData[0]?.providerId === 'github.com' ? new GithubAuthProvider() : new GoogleAuthProvider());
	const id = u.uid; stop(); clearTimeout(retry); uid = null;
	try {
		const all = (await getDocs(collection(db, 'users', id, 'watched'))).docs;
		for (let i = 0; i < all.length; i += 450) { const b = writeBatch(db); all.slice(i, i + 450).forEach((d) => b.delete(d.ref)); await b.commit(); }
		const b = writeBatch(db); b.delete(doc(db, 'users', id)); await b.commit(); await deleteUser(u);
	} catch (e) { uid = id; listen(id); throw e; }
}
/** `here`: the page itself goes to Google or GitHub and comes back, instead of a window on top of it */
export async function signIn(provider: 'google' | 'github', here = false) { await (here ? signInWithRedirect : signInWithPopup)(auth, provider === 'google' ? new GoogleAuthProvider() : new GithubAuthProvider()); }
/** Back from Google or GitHub: fails if that did not work out */
export async function returned() { await getRedirectResult(auth); }
export async function signOut() {
	if (waiting()) { await Promise.race([getDoc(doc(db, 'users', uid!)), new Promise((_, no) => setTimeout(no, 5000))]); await flush(); if (waiting()) throw new Error('unsaved'); }
	await leave(auth);
}
