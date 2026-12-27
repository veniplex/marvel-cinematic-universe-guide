<script lang="ts">
	import Pace from '#lib/components/Pace.svelte';
	import Phases from '#lib/components/Phases.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { hours, leftOf, minutesLeft, seenIn } from '#lib/stats.ts';
	import { TITLES, settingLabel, type Group } from '#lib/titles.ts';
	import { STRANDS, UNIVERSES, type Universe } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';

	const next = $derived(view.next);
	const groups: [Group, string][] = [['film', 'Films'], ['series', 'Series'], ['special', 'Shorts and specials']], universes: Universe[] = ['mcu', ...STRANDS.map((s) => s.universe)];
	const parts = [
		...groups.map(([g, name]) => ({ name, color: '', list: TITLES.filter((t) => t.group === g) })),
		...universes.map((u) => ({ name: UNIVERSES[u].name as string, color: UNIVERSES[u].color as string, list: TITLES.filter((t) => t.universes.includes(u)) }))
	];
</script>

<svelte:head><title>Your progress | MCU Timeline</title><meta name="description" content="What you have watched, what is still ahead and how long it takes." /></svelte:head>
<h1 class="sr">Your progress</h1>

<div class="duo">
	{#if next}<section><h2>Next up</h2><a class="nextup" href="/{next.id}"><span><Poster t={next} sizes="110px" /></span><span><b>{next.name}</b><small>{[next.season && `Season ${next.season}`, next.min && hours(leftOf(next))].filter(Boolean).join(', ')}</small><small>{settingLabel(next)}</small></span></a></section>{/if}
	<section><h2>Your pace</h2><Pace /></section>
</div>
<section><h2>By phase</h2><Phases label="Phases" /></section>
<section><h2>By type and universe</h2>
	<ul class="parts">{#each parts as p (p.name)}{const n = $derived(seenIn(p.list)), m = $derived(minutesLeft(p.list))}
		<li><div style:--u={p.color || null} style:--part={n / p.list.length}><b>{p.name}</b><span>{n} of {p.list.length}</span><i></i><small>{m < 1 ? 'Nothing left to watch' : `${hours(m)} to go`}</small></div></li>{/each}</ul>
</section>
