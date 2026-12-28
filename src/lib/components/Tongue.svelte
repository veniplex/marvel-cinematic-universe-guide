<script lang="ts" module>
	import { invalidate } from '$app/navigation';
	import { LANGS, T, lang, type Lang } from '../lang.svelte.ts';
	/** Turns the site, and what the open page has loaded, to another language */
	export const speak = (l: Lang) => lang.set(l).then(() => invalidate('app:lang'));
	export const GLOBE = 'M3.500 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c2.400 2.300 3.600 5.200 3.600 8.500s-1.200 6.200-3.600 8.500c-2.400-2.300-3.600-5.200-3.600-8.500s1.200-6.200 3.600-8.500';
</script>

<!-- Language of the site, however many there are -->
<label class="tongue"><svg class="sic" viewBox="0 0 24 24" aria-hidden="true"><path d={GLOBE} /></svg><span class="sr">{T('Language')}</span><select value={lang.now} onchange={(e) => speak(e.currentTarget.value as Lang)}>{#each Object.entries(LANGS) as [l, { name }] (l)}<option value={l} lang={l}>{name}</option>{/each}</select></label>
