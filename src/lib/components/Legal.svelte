<script lang="ts">
	import { T } from '../lang.svelte.ts';
	/** `slim`: only the page the law wants within reach from everywhere */
	let { slim = false }: { slim?: boolean } = $props();
</script>

<!-- On every page: what this is, and the way to privacy, sources and the code -->
<div class={['legal', { slim }]}>
	{#if !slim}<p>{T('Unofficial fan project, not connected with Marvel or Disney. Images and data from TMDB, not endorsed or certified by TMDB.')}</p>{/if}
	<nav aria-label={T('About this site')}>{#if !slim}<a href="/chronological-order">{T('Full list')}</a>{/if}<a href="/privacy">{T('Privacy and sources')}</a>{#if !slim}<a href="https://github.com/veniplex/marvel-cinematic-universe-guide" target="_blank" rel="noopener">GitHub</a>{/if}</nav>
</div>
