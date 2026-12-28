<script lang="ts">
	import { T } from '../lang.svelte.ts';
	/** Back to the top, once the page is more than a screen and a half down. A long way up starts with a leap, so nothing in between has to load. */
	let { where }: { where: 'line' | 'title' | 'page' } = $props();
	let y = $state(0), high = $state(0);
	const on = $derived(high > 0 && y > high * 1.5);
	function up() {
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (y > high * 2) scrollTo({ top: calm ? 0 : high * 1.2, behavior: 'instant' });
		if (!calm) requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'smooth' })); else scrollTo({ top: 0, behavior: 'instant' });
	}
</script>

<svelte:window bind:scrollY={y} bind:innerHeight={high} />
<button id="up" class={[where, { on }]} aria-label={T('Back to top')} inert={!on} onclick={up}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5.500 11.500L12 5l6.500 6.500" /></svg></button>
