<script lang="ts">
	import type { Title } from '../titles.ts';
	let { t, sizes, eager = false }: { t: Title; sizes: string; eager?: boolean } = $props();
</script>

<!-- The Daily Bugle clips have no poster -->
{#if t.id === 'the-daily-bugle'}{t.name}{:else}<img src="/img/poster/{t.id}-300.avif" srcset="/img/poster/{t.id}-300.avif 300w, /img/poster/{t.id}-600.avif 600w" {sizes} width="600" height="900" alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />{/if}
