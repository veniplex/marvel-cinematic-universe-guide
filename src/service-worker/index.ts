/**
 * Makes what has been opened once available offline. It also takes over from the worker of the earlier version of mcu.guide,
 * which would otherwise go on serving its old files to everybody who has been there before.
 */
import { immutable } from '$app/manifest';
import { dev, version } from '$app/env';
import { self } from '$app/service-worker';

const PAGES = `mcu-pages-${version}`, FILES = 'mcu-files-2', PICTURES = 'mcu-pictures-1', MANY = 600;
const built = new Set(immutable.map((f) => new URL(f.path, self.location.origin + '/').pathname));

self.addEventListener('install', (e) => e.waitUntil(caches.open(PAGES).then((c) => (dev ? undefined : c.add('/'))).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
	for (const key of await caches.keys()) if (![PAGES, FILES, PICTURES].includes(key)) await caches.delete(key);
	const files = await caches.open(FILES); for (const r of await files.keys()) if (!built.has(new URL(r.url).pathname)) await files.delete(r);
	await self.clients.claim();
})()));

async function kept(request: Request, name: string) {
	const c = await caches.open(name), hit = await c.match(request); if (hit) return hit;
	const r = await fetch(request); if (r.ok) { await c.put(request, r.clone()); if (name === PICTURES) { const all = await c.keys(); for (const old of all.slice(0, Math.max(0, all.length - MANY))) await c.delete(old); } }
	return r;
}
async function fresh(request: Request) {
	const c = await caches.open(PAGES);
	try { const r = await fetch(request); if (r.ok) await c.put(request, r.clone()); return r; }
	catch (e) { const hit = (await c.match(request, { ignoreSearch: true })) ?? (request.mode === 'navigate' ? await c.match('/') : undefined); if (hit) return hit; throw e; }
}
self.addEventListener('fetch', (e) => {
	const url = new URL(e.request.url); if (dev || e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/__/') || e.request.headers.has('range')) return;
	if (built.has(url.pathname)) e.respondWith(kept(e.request, FILES));
	else if (url.pathname.startsWith('/img/')) e.respondWith(kept(e.request, PICTURES));
	else e.respondWith(fresh(e.request));
});
