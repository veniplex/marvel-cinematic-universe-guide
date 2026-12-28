import { error } from '@sveltejs/kit';
import { browser } from '$app/env';
import { POSTER_BEHIND, POSTER_BESIDE, STILL_BEHIND, poster, still, warm } from '#lib/soft.ts';
import { lang } from '#lib/lang.svelte.ts';
import { BY_ID, TITLES, type Details, type German } from '#lib/titles.ts';
import type { EntryGenerator, PageLoad } from './$types';

const details = import.meta.glob<Details>('../../lib/data/details/*.json', { import: 'default' }), german = import.meta.glob<German>('../../lib/data/de/*.json', { import: 'default' });
export const entries: EntryGenerator = () => TITLES.map((t) => ({ id: t.id }));
export const load: PageLoad = async ({ params, parent, depends }) => {
	if (!BY_ID.has(params.id)) error(404, 'There is no title at this address.');
	/* This also runs when somebody is about to open a title: its big picture comes along */
	if (browser) {
		const t = BY_ID.get(params.id)!, wide = innerWidth >= 800;
		warm([...(t.kind !== 'event' ? [{ ...poster(t.id), sizes: wide ? POSTER_BESIDE : POSTER_BEHIND }] : []), ...(t.still && (wide || t.kind === 'event') ? [{ ...still(t.id), sizes: STILL_BEHIND }] : [])]);
	}
	/* The layout knows the language. Without the German texts (none yet, or offline) the English ones stay. */
	const read = details[`../../lib/data/details/${params.id}.json`](); depends('app:lang'); await parent();
	const own = lang.now === 'de' ? await german[`../../lib/data/de/${params.id}.json`]?.().catch(() => undefined) : undefined;
	return { id: params.id, details: await read, own };
};
