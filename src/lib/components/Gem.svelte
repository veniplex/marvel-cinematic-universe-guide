<script lang="ts">
	import { gem, type Stone } from '#lib/stones.ts';
	/** One Infinity Stone. Dark until it is lit. */
	let { stone, lit = true }: { stone: Stone; lit?: boolean } = $props();
	const g = $derived(gem(stone));
</script>

<svg class={['gem', { lit }]} style:--g={stone.color} viewBox="0 0 40 48" aria-hidden="true">
	<path class="body" d={g.outline} />
	{#each g.facets as f (f.d)}<path d={f.d} fill={f.light > 0 ? '#fff' : '#000'} fill-opacity={(Math.abs(f.light) * (f.light > 0 ? 0.42 : 0.4)).toFixed(2)} />{/each}
	<path class="top" d={g.top} />
</svg>
