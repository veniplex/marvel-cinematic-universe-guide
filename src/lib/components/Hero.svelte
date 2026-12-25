<script lang="ts">
	import type { Character } from '../titles.ts';
	/** Portrait of a character with the name on it */
	let { c }: { c: Character } = $props();
</script>

{#if c.hero}<img src="/img/hero/{c.id}.avif" alt="" width="320" height="400" loading="lazy" decoding="async" />{:else}<img src="/img/face/{c.pic}.avif" alt="" width="168" height="210" loading="lazy" decoding="async" />{/if}<b>{c.name}</b>
