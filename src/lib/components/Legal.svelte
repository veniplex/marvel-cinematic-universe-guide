<script lang="ts">
	import { T } from '../lang.svelte.ts';
	/** `slim`: only the two pages the law wants within reach from everywhere */
	let { slim = false }: { slim?: boolean } = $props();
</script>

<!-- On every page: what this is, and the way to the legal texts and the source -->
<div class={['legal', { slim }]}>
	{#if !slim}<p>{T('Unofficial fan project, not connected with Marvel or Disney. Images and data from TMDB, not endorsed or certified by TMDB.')}</p>{/if}
	<nav aria-label={T('About this site')}>{#if !slim}<a href="/chronological-order">{T('Full list')}</a>{/if}<a href="/legal" rel="nofollow">{T('Legal notice')}</a><a href="/privacy" rel="nofollow">{T('Privacy')}</a>{#if !slim}<a href="https://github.com/veniplex/marvel-cinematic-universe-guide" target="_blank" rel="noopener">GitHub</a>{/if}</nav>
</div>
