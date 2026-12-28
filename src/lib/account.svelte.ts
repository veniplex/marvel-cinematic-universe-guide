import { PUBLIC_FIREBASE_API_KEY, PUBLIC_FIREBASE_APP_ID, PUBLIC_FIREBASE_AUTH_DOMAIN, PUBLIC_FIREBASE_MESSAGING_SENDER_ID, PUBLIC_FIREBASE_PROJECT_ID, PUBLIC_FIREBASE_STORAGE_BUCKET } from '$app/env/public';
import { T } from './lang.svelte.ts';
import { progress } from './progress.svelte.ts';
import type { Order } from './titles.ts';

export const accountsEnabled = !!(PUBLIC_FIREBASE_API_KEY && PUBLIC_FIREBASE_PROJECT_ID && PUBLIC_FIREBASE_APP_ID);
export type Provider = 'google' | 'github';
type Sync = typeof import('./sync.ts');

const ERRORS: Record<string, string> = {
	'auth/popup-blocked': 'Your browser blocked the sign-in window. Press the button once more, or allow pop-ups for this site.',
	'auth/network-request-failed': 'No connection. Check your internet and try again.',
	'auth/unauthorized-domain': 'Sign-in is not set up for this web address yet.',
	'auth/account-exists-with-different-credential': 'This email is already used with the other sign-in. Try that one.'
};

/** Visitors of the earlier version have its settings in this browser. Asked once: from then on the new version knows who is signed in. */
function before() {
	try { if (localStorage.getItem('filters') === null || localStorage.getItem('mcu-moved')) return false; localStorage.setItem('mcu-moved', '1'); return true; } catch { return false; }
}

/** Sign-in state. Firebase is only loaded for people who use an account. */
class Account {
	user = $state<{ name: string; photo: string | null } | null>(null);
	busy = $state(false);
	loaded = $state(false);
	error = $state('');
	private code: Promise<Sync> | null = null;
	private sync: Promise<Sync> | null = null;

	/** The code for signing in. It comes from this site, nobody else hears of it. */
	fetch() { if (!accountsEnabled) return null; this.code ??= import('./sync.ts'); this.code.catch(() => (this.code = null)); return this.code; }
	/** Called when somebody presses a sign-in button, not earlier: only then does the browser talk to Google. */
	prepare() {
		if (!accountsEnabled) return null;
		return (this.sync ??= this.fetch()!.then((s) => {
			s.start(
				{ apiKey: PUBLIC_FIREBASE_API_KEY, authDomain: PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: PUBLIC_FIREBASE_PROJECT_ID, storageBucket: PUBLIC_FIREBASE_STORAGE_BUCKET, messagingSenderId: PUBLIC_FIREBASE_MESSAGING_SENDER_ID, appId: PUBLIC_FIREBASE_APP_ID },
				{ user: (u) => { this.user = u; this.loaded = true; }, error: (m) => (this.error = m && T(m)), order: (o: Order) => { if (!progress.orderPicked && o !== progress.order) { progress.order = o; progress.save(); } } }
			);
			return s;
		}).catch((e) => { this.sync = null; this.error = T(ERRORS['auth/network-request-failed']); throw e; }));
	}
	/** On start: only if this browser is signed in, here or still from the earlier version of mcu.guide. Firebase keeps that sign-in under the same address. */
	resume() { if (progress.owner || before()) this.prepare()?.catch(() => {}); }
	async signIn(provider: Provider) {
		this.error = ''; this.busy = true;
		try { await (await this.prepare())?.signIn(provider); }
		catch (e) { const code = (e as { code?: string }).code ?? ''; if (!/popup-closed|cancelled-popup/.test(code)) this.error = T(ERRORS[code] ?? 'Sign-in did not work. Please try again.'); }
		finally { this.busy = false; }
	}
	/** Deletes the account and its data for good */
	async remove() {
		this.error = ''; this.busy = true;
		try { await (await this.prepare())?.remove(); return true; }
		catch (e) { const code = (e as { code?: string }).code ?? ''; this.error = /popup-closed|cancelled-popup/.test(code) ? '' : T(ERRORS[code] ?? 'The account could not be deleted. Please try again.'); return false; }
		finally { this.busy = false; }
	}
	async signOut() { this.busy = true; try { await (await this.prepare())?.signOut(); } catch { this.error = T('Some changes are not saved yet. Go online and try again.'); } finally { this.busy = false; } }
}
export const account = new Account();
