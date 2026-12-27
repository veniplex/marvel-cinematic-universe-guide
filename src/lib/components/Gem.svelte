<script lang="ts">
	import { gem, type Stone } from '#lib/stones.ts';
	/** One Infinity Stone. Dark until it is lit. `label`: a number cut into its flat top */
	let { stone, lit = true, label }: { stone: Stone; lit?: boolean; label?: number } = $props();
	const g = $derived(gem(stone));
</script>

<svg class={['gem', { lit, num: label !== undefined }]} style:--g={stone.color} viewBox="0 0 40 48" aria-hidden="true">
	<path class="body" d={g.outline} />
	{#each g.facets as f (f.d)}<path d={f.d} fill={f.light > 0 ? '#fff' : '#000'} fill-opacity={(Math.abs(f.light) * (f.light > 0 ? 0.42 : 0.4)).toFixed(2)} />{/each}
	<path class="top" d={g.top} />
	{#if label !== undefined}<text x="20" y="24.500" font-size={label > 99 ? 16 : 21}>{label}</text>{/if}
</svg>
