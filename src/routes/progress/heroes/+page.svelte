<script lang="ts">
	import { goto } from '$app/navigation';
	import Hero from '#lib/components/Hero.svelte';
	import { favourites } from '#lib/stats.ts';
	import { view } from '#lib/view.svelte.ts';
	const all = $derived(favourites().sort((a, b) => b.n - a.n || b.c.in.length - a.c.in.length)), met = $derived(all.filter((x) => x.n).length);
</script>

<svelte:head><title>Heroes | MCU Timeline</title></svelte:head>
<h1 class="sr">Heroes and villains</h1>
<section><h2>Heroes and villains<small>{met} of {all.length} met</small></h2>
	<p class="lead">Everyone starts in the dark and gets their colours with the first title you watch. Tap one to see all their titles.</p>
	<div class="wall crowd">{#each all as { c, n } (c.id)}<button class={['hero', { met: n, full: n === c.in.length }]} style:--part={n / c.in.length} aria-label="{c.name}, {n} of {c.in.length} titles watched" onclick={() => { view.only({ characters: [c.id] }); goto('/'); }}><Hero {c} /><i></i><small>{n} of {c.in.length}</small></button>{/each}</div>
</section>
