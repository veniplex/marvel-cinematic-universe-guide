<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import Legal from './Legal.svelte';
	/** A legal page in both languages */
	let { title, en, de, changed }: { title: { en: string; de: string }; en: Snippet; de: Snippet; changed?: string } = $props();
	const back = getContext<() => void>('home');
	let lang = $state<'en' | 'de'>('en');
	$effect(() => { if (navigator.language.startsWith('de')) lang = 'de'; });
</script>

<!-- Holds personal data: not for search results, copies or AI training -->
<svelte:head><title>{title.en} | MCU Timeline</title><meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai" /></svelte:head>
<main id="paper">
	<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>Timeline</a></nav>
	<div class="seg" role="group" aria-label="Language"><button aria-pressed={lang === 'en'} onclick={() => (lang = 'en')}>English</button><button aria-pressed={lang === 'de'} onclick={() => (lang = 'de')}>Deutsch</button></div>
	<article {lang}><h1>{title[lang]}</h1>{#if lang === 'en'}{@render en()}{:else}{@render de()}{/if}
		{#if changed}<p class="fine">{lang === 'en' ? 'Last changed' : 'Zuletzt ge\u00e4ndert'}: {new Date(changed).toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</p>{/if}
	</article>
	<Legal slim />
</main>
