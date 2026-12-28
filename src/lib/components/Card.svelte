<script lang="ts">
	import { T } from '../lang.svelte.ts';
	import { soft, still } from '../soft.ts';
	import { progress } from '../progress.svelte.ts';
	import { isSoon, typeLabel, worldLabel, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Poster from './Poster.svelte';
	import Score from './Score.svelte';

	let { title: t, side, index, ontick }: { title: Title; side: -1 | 0 | 1; index: number; ontick: (t: Title, index: number) => void } = $props();
	const soon = $derived(isSoon(t)), on = $derived(progress.seen(t)), done = $derived(progress.count(t)), next = $derived(view.next === t), skipped = $derived(!on && !!progress.skipped[t.id]);
	const mine = $derived(progress.ratings[t.id] ?? 0);
</script>

<li class={['row', t.kind === 'event' && 'mid core', side < 0 && 'lt', side > 0 && 'rt', { soon, on, next, skipped, begun: done > 0 && !on }]} data-id={t.id} style:--u={UNIVERSES[t.universes[0]].color}>
	<div class="card">
		<a class="hit" href="/{t.id}">
			<span class="pic">
				{#if t.kind === 'event'}
					{#if t.still}<img {...still(t.id)} {@attach soft} sizes="(min-width: 1200px) 900px, (min-width: 700px) 600px, 170vw" alt="" loading="lazy" decoding="async" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} />{/if}
				{:else}
					<Poster {t} sizes="(min-width: 1200px) 200px, (min-width: 1016px) 168px, (min-width: 700px) calc(20vw - 35px), calc(41vw - 11px)" eager={index === 0} />
				{/if}
				{#if done && !on}<i class="so" style:--part={done / t.units.length}></i>{/if}
			</span>
			<span class="tx">
				<span class="what"><b class={{ long: t.name.length > 28 }}>{t.name.replace(/-/g, '\u2011')}</b><small>{typeLabel(t)}</small><span class="sr">{worldLabel(t)}</span></span>
				<span class="base"><Score score={t.score} {mine} none={T(soon ? 'Not out yet' : 'No ratings yet')} /></span>
			</span>
		</a>
		{#if next}<span class="sticker">{T('Next up')}</span>{:else if skipped}<span class="sticker quiet">{T('Skipped')}</span>{/if}
		{#if !soon}<button class="ok" aria-pressed={on} aria-label={T('{name} watched', { name: t.label })} onclick={() => ontick(t, index)}><Check part={done / t.units.length} /></button>{/if}
	</div>
</li>
