<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>Not found | MCU Timeline</title><meta name="robots" content="noindex" /></svelte:head>
<main class="lost"><h1>{page.status === 404 ? 'Not on this timeline' : 'Something went wrong'}</h1><p>{page.status === 404 ? 'There is no title at this address.' : 'Reload the page or go back to the timeline.'}</p><a href="/">Open the timeline</a></main>
