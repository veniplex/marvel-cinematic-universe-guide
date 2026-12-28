import { PUBLIC_FIREBASE_API_KEY, PUBLIC_FIREBASE_APP_ID, PUBLIC_FIREBASE_AUTH_DOMAIN, PUBLIC_FIREBASE_MESSAGING_SENDER_ID, PUBLIC_FIREBASE_PROJECT_ID, PUBLIC_FIREBASE_STORAGE_BUCKET } from '$app/env/public';
import { T } from './lang.svelte.ts';
import { progress } from './progress.svelte.ts';
import type { Order } from './titles.ts';
import { view } from './view.svelte.ts';

export const accountsEnabled = !!(PUBLIC_FIREBASE_API_KEY && PUBLIC_FIREBASE_PROJECT_ID && PUBLIC_FIREBASE_APP_ID);
export type Provider = 'google' | 'github';
type Sync = typeof import('./sync.ts');
const PHOTO = 'mcu-photo', AWAY = 'mcu-away';
/** On the home screen of an iPhone or iPad. A window opened from there can never report back, so the sign-in has to run under this address. */
const installed = () => (navigator as { standalone?: boolean }).standalone === true;
const domain = () => (installed() ? location.host : PUBLIC_FIREBASE_AUTH_DOMAIN);
/**
 * On phones and tablets the page itself goes to Google or GitHub, there a window on top is often blocked or lost.
 * Browsers only let the sign-in come back if it runs under this address, see vercel.json. Otherwise the window it is.
 */
const direct = () => domain() === location.host && matchMedia('(hover: none) and (pointer: coarse)').matches;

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
	/** Photo of the Google or GitHub account. Remembered, so that it is there at once and not only after Firebase has loaded. */
	photo = $state('');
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
				{ apiKey: PUBLIC_FIREBASE_API_KEY, authDomain: domain(), projectId: PUBLIC_FIREBASE_PROJECT_ID, storageBucket: PUBLIC_FIREBASE_STORAGE_BUCKET, messagingSenderId: PUBLIC_FIREBASE_MESSAGING_SENDER_ID, appId: PUBLIC_FIREBASE_APP_ID },
				{ user: (u) => { this.user = u; this.loaded = true; this.remember(u?.photo ?? ''); }, hero: (id) => { if (id !== undefined) view.take(id); else if (view.settings.hero) view.pick(view.settings.hero); }, error: (m) => (this.error = m && T(m)), order: (o: Order) => { if (!progress.orderPicked && o !== progress.order) { progress.order = o; progress.save(); } } }
			);
			return s;
		}).catch((e) => { this.sync = null; this.error = T(ERRORS['auth/network-request-failed']); throw e; }));
	}
	/** On start: only if this browser is signed in, here or still from the earlier version of mcu.guide. Firebase keeps that sign-in under the same address. */
	resume() { if (progress.owner) try { this.photo = localStorage.getItem(PHOTO) ?? ''; } catch { /* no photo until Firebase answers */ } const back = this.away(); if (back) this.back(back); else if (progress.owner || before()) this.prepare()?.catch(() => {}); }
	/** What the page left for, asked once */
	private away() { try { const w = sessionStorage.getItem(AWAY); sessionStorage.removeItem(AWAY); return w; } catch { return null; } }
	private leave(what: 'in' | 'remove') { try { sessionStorage.setItem(AWAY, what); } catch { /* only an error message would be missing */ } addEventListener('pageshow', () => (this.busy = false), { once: true }); }
	private async back(what: string) {
		this.busy = true;
		try { await (await this.prepare())?.returned(); if (what === 'remove') this.error = T('Thank you, that is confirmed. Now delete your account once more.'); }
		catch (e) { this.error = T(ERRORS[(e as { code?: string }).code ?? ''] ?? 'Sign-in did not work. Please try again.'); }
		finally { this.busy = false; }
	}
	private remember(url: string) { this.photo = url; try { if (url) localStorage.setItem(PHOTO, url); else localStorage.removeItem(PHOTO); } catch { /* private mode */ } }
	async signIn(provider: Provider) {
		this.error = ''; this.busy = true;
		try { const s = await this.prepare(), here = direct(); if (here) this.leave('in'); await s?.signIn(provider, here); }
		catch (e) { const code = (e as { code?: string }).code ?? ''; if (!/popup-closed|cancelled-popup/.test(code)) this.error = T(ERRORS[code] ?? 'Sign-in did not work. Please try again.'); }
		finally { this.busy = false; }
	}
	/** Deletes the account and its data for good */
	async remove() {
		this.error = ''; this.busy = true;
		try { const s = await this.prepare(), here = direct(); if (here) this.leave('remove'); await s?.remove(here); this.away(); return true; }
		catch (e) { const code = (e as { code?: string }).code ?? ''; this.error = /popup-closed|cancelled-popup/.test(code) ? '' : T(ERRORS[code] ?? 'The account could not be deleted. Please try again.'); return false; }
		finally { this.busy = false; }
	}
	async signOut() { this.busy = true; try { await (await this.prepare())?.signOut(); } catch { this.error = T('Some changes are not saved yet. Go online and try again.'); } finally { this.busy = false; } }
}
export const account = new Account();
