import { error } from '@sveltejs/kit';
import { BY_ID, TITLES, type Details } from '#lib/titles.ts';
import type { EntryGenerator, PageLoad } from './$types';

const details = import.meta.glob<Details>('../../lib/data/details/*.json', { import: 'default' });
export const entries: EntryGenerator = () => TITLES.map((t) => ({ id: t.id }));
export const load: PageLoad = async ({ params }) => {
	if (!BY_ID.has(params.id)) error(404, 'There is no title at this address.');
	return { id: params.id, details: await details[`../../lib/data/details/${params.id}.json`]() };
};
