<script lang="ts">
	import { page } from '$app/state';
	/** What messengers and social networks show for a shared link. The size stands right after its picture, as Open Graph wants it. */
	let { title, about, image = '/og.jpg' }: { title: string; about: string; image?: string } = $props();
</script>

<svelte:head>
	<meta property="og:title" content={title} />
	<meta property="og:description" content={about} />
	<meta property="og:image" content="{page.url.origin}{image}" />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="{title}, MCU Timeline" />
</svelte:head>
