<script lang="ts">
	import github from '../data/github.json';
	import { T, lang, plural } from '../lang.svelte.ts';
	/** `slim`: without the long text and the list, for pages that have something else to say */
	let { slim = false }: { slim?: boolean } = $props();
</script>

<!-- On every page: what this is, and the way to privacy, sources and the code -->
<div class={['legal', { slim }]}>
	<p>{T('A private hobby project by a fan, not connected with Marvel or Disney.')}{#if !slim}{' '}{T('Images and data from TMDB, not endorsed or certified by TMDB.')}{/if}</p>
	<nav aria-label={T('About this site')}>{#if !slim}<a href="/chronological-order">{T('Full list')}</a>{/if}<a href="/privacy">{T('Privacy and sources')}</a><a class="stars" href="https://github.com/veniplex/marvel-cinematic-universe-guide" target="_blank" rel="noopener" aria-label="GitHub, {plural(github.stars, 'star')}">GitHub <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z" /></svg>{github.stars.toLocaleString(lang.locale)}</a></nav>
</div>
