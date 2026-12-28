<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import { T, lang as site } from '../lang.svelte.ts';
	import Legal from './Legal.svelte';
	import Tongue from './Tongue.svelte';
	/** A legal page. There are two versions: German, and English for everybody else. */
	let { title, en, de, changed }: { title: { en: string; de: string }; en: Snippet; de: Snippet; changed?: string } = $props();
	const back = getContext<() => void>('home');
	const lang = $derived(site.now === 'de' ? 'de' : 'en');
</script>

<!-- Holds personal data: not for search results, copies or AI training -->
<svelte:head><title>{title[lang]} | MCU Guide</title><meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai" /></svelte:head>
<main id="paper">
	<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>{T('Timeline')}</a></nav>
	<Tongue />
	<article {lang}><h1>{title[lang]}</h1>{#if lang === 'en'}{@render en()}{:else}{@render de()}{/if}
		{#if changed}<p class="fine">{lang === 'en' ? 'Last changed' : 'Zuletzt ge\u00e4ndert'}: {new Date(changed).toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</p>{/if}
	</article>
	<Legal slim />
</main>
