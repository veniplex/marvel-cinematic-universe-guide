<script lang="ts">
	import { T } from '#lib/lang.svelte.ts';
	import { MOST, STONES, WORDS, stonesFor } from '#lib/stones.ts';
	import Gem from './Gem.svelte';
	/** One verdict on a card: the stone with its number inside. The average is out of 100. Your own rating goes first, counts in stones and carries a small figure. `none`: what to say without either */
	let { score, mine = 0, none }: { score?: number; mine?: number; none: string } = $props();
	const n = $derived(mine || (score ? stonesFor(score) : 0));
</script>

<span class={['score', { open: !n }]} title={mine ? `${T('Your rating')}: ${T(WORDS[mine])}` : score ? `${T('Average {n} of 100', { n: score })}: ${T(WORDS[n])}` : undefined}><span class="stone"><Gem stone={STONES[(n || 1) - 1]} lit={n > 0} label={mine || score} />{#if mine}<svg class="yours" viewBox="0 0 16 16" role="img" aria-label="{T('Your rating')}:"><circle cx="8" cy="8" r="8" /><path d="M8 3.600a2.300 2.300 0 1 1 0 4.600a2.300 2.300 0 0 1 0-4.600zM3.800 12.600a4.200 3.600 0 0 1 8.400 0z" /></svg>{/if}</span>{#if mine}<span class="sr">{T('{n} of {all} stones', { n: mine, all: MOST })}</span>{:else if score}<span class="sr">{T('Average {n} of 100', { n: score })}</span>{:else}<span>{none}</span>{/if}</span>
