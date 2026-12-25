<script lang="ts">
	import { page } from '$app/state';
	const about = 'All Marvel films, series and specials in story order or release order. Track what you have watched and see what to watch first.';
</script>

<!-- The timeline itself lives in the layout, so it stays in place while a title is open -->
<svelte:head>
	<title>MCU Timeline</title>
	<meta name="description" content={about} />
	<meta property="og:title" content="MCU Timeline" />
	<meta property="og:description" content={about} />
	<meta property="og:image" content="{page.url.origin}/og.jpg" />
</svelte:head>
