<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { LANGS, T, lang, type Lang } from '../lang.svelte.ts';
	/** Language of the site */
</script>

<div class="seg" role="group" aria-label={T('Language')}>{#each Object.entries(LANGS) as [l, name] (l)}<button lang={l} aria-pressed={lang.now === l} onclick={() => lang.set(l as Lang).then(() => invalidate('app:lang'))}>{name}</button>{/each}</div>
