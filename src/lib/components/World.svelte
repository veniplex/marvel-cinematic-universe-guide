<script lang="ts">
	import { PHASE_COLOR, worldName, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	/** Phase and universes of a title as labels. Titles outside the phases only show where they play */
	let { t }: { t: Title } = $props();
</script>

<ul class="pills">
	{#if t.ownPhase}<li class="full" style:--u={PHASE_COLOR[t.ownPhase]}>Phase {t.ownPhase}</li>{/if}
	{#each t.universes as u (u)}<li style:--u={UNIVERSES[u].color}>{worldName(t, u)}</li>{/each}
</ul>
