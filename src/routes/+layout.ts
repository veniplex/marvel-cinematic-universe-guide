import { browser } from '$app/env';
import { lang } from '#lib/lang.svelte.ts';

export const prerender = true;
/* Pages are built in English. In the browser the language is settled before they come to life, so nothing has to be drawn twice. */
export const load = async () => { if (browser) await lang.load(); };
