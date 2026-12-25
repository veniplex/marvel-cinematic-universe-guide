<script lang="ts">
	import { page } from '$app/state';
	import { OUT, site } from '#lib/seo.ts';
	const name = 'MCU Timeline: Every Marvel Movie and Series in Order';
	const about = `All ${OUT} Marvel films, series and specials in chronological or release order. See what to watch first, where to stream it, and track what you have watched.`;
</script>

<!-- The timeline itself lives in the layout, so it stays in place while a title is open -->
<svelte:head>
	<title>{name}</title>
	<meta name="description" content={about} />
	<meta property="og:title" content={name} />
	<meta property="og:description" content={about} />
	<meta property="og:image" content="{page.url.origin}/og.jpg" />
	{@html site(page.url.origin, about)}
</svelte:head>
