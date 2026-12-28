<script lang="ts">
	import { T } from '#lib/lang.svelte.ts';
	import { page } from '$app/state';
</script>

<svelte:head><title>Not found | MCU Guide</title><meta name="robots" content="noindex" /></svelte:head>
<main class="lost"><h1>{T(page.status === 404 ? 'Not on this timeline' : 'Something went wrong')}</h1><p>{T(page.status === 404 ? 'There is no title at this address.' : 'Reload the page or go back to the timeline.')}</p><a href="/">{T('Open the timeline')}</a></main>
