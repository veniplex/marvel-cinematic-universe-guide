<script lang="ts">
	import { STONES, WORDS, stonesFor } from '#lib/stones.ts';
	import Gem from './Gem.svelte';
	/** One verdict on a card: your own rating, or else what the median of all ratings comes to. Your own carries a small figure on the stone. `none`: what to say without either */
	let { score, mine = 0, none }: { score?: number; mine?: number; none: string } = $props();
	const n = $derived(mine || (score ? stonesFor(score) : 0));
</script>

<span class={['score', { open: !n }]} title={mine ? 'Your rating' : score ? `Average ${score} of 100` : undefined}><span class="stone"><Gem stone={STONES[(n || 1) - 1]} lit={n > 0} />{#if mine}<svg class="yours" viewBox="0 0 16 16" role="img" aria-label="Your rating:"><circle cx="8" cy="8" r="8" /><path d="M8 3.600a2.300 2.300 0 1 1 0 4.600a2.300 2.300 0 0 1 0-4.600zM3.800 12.600a4.200 3.600 0 0 1 8.400 0z" /></svg>{/if}</span><span>{n ? WORDS[n] : none}</span></span>
