<script lang="ts">
	import { progress } from '../progress.svelte.ts';
	import { seenIn } from '../stats.ts';
	import { PHASE_COLOR, SAGAS, phaseTitles } from '../titles.ts';
	/** Both sagas with their phases. Each phase fills up with what has been watched. */
	let { onpick, label }: { /** Without it the phases only show how far you are */ onpick?: (phase: number) => void; label: string } = $props();
	const lists = SAGAS.map((s) => ({ name: s.name, phases: s.phases.map((p) => ({ p, list: phaseTitles(p) })) }));
</script>

<div class="sagas" role="group" aria-label={label}>
	{#each lists as s (s.name)}
		<section><h2>{s.name}</h2><div>
			{#each s.phases as { p, list } (p)}
				{const n = $derived(progress.ready ? seenIn(list) : 0)}
				<svelte:element this={onpick ? 'button' : 'div'} class={['ph', { full: n === list.length }]} style:--p={PHASE_COLOR[p]} style:--part={n / list.length} role={onpick ? undefined : 'group'} aria-label="Phase {p}, {n} of {list.length} watched" onclick={onpick && (() => onpick(p))}><b>Phase {p}</b><small>{n} of {list.length}</small></svelte:element>
			{/each}
		</div></section>
	{/each}
</div>
