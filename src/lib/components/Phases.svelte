<script lang="ts">
	import { T } from '../lang.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { partsIn, seenIn } from '../stats.ts';
	import { PHASE_COLOR, SAGAS, phaseTitles } from '../titles.ts';
	/** Both sagas with their phases. Each phase fills up with what has been watched. */
	let { label }: { label: string } = $props();
	const lists = SAGAS.map((s) => ({ name: s.name, phases: s.phases.map((p) => { const list = phaseTitles(p); return { p, list, all: partsIn(list) }; }) }));
</script>

<div class="sagas" role="group" aria-label={label}>
	{#each lists as s (s.name)}
		<section><h2>{T(s.name)}</h2><div>
			{#each s.phases as { p, list, all } (p)}
				{const n = $derived(progress.ready ? seenIn(list) : 0)}
				<div class={['ph', { full: n === all }]} style:--p={PHASE_COLOR[p]} style:--part={n / all} role="group" aria-label="Phase {p}, {T('{n} of {all} watched', { n, all })}"><b>Phase {p}</b><small>{T('{n} of {all}', { n, all })}</small></div>
			{/each}
		</div></section>
	{/each}
</div>
