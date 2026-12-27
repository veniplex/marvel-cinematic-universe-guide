<script lang="ts">
	import { progress } from '../progress.svelte.ts';
	import { day, isSoon, typeLabel, worldLabel, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Poster from './Poster.svelte';
	import Score from './Score.svelte';

	let { title: t, side, index, ontick }: { title: Title; side: -1 | 0 | 1; index: number; ontick: (t: Title, index: number) => void } = $props();
	const soon = $derived(isSoon(t)), on = $derived(progress.seen(t)), done = $derived(progress.count(t)), next = $derived(view.next === t), skipped = $derived(!on && !!progress.skipped[t.id]);
	const mine = $derived(progress.ratings[t.id] ?? 0);
	const release = $derived(progress.order === 'release' ? (t.date ? day(t.date) : 'no date yet') : '');
</script>

<li class={['row', t.kind === 'event' ? 'mid core' : t.kind === 'film' ? 'film' : t.kind === 'short' ? 'small' : 'side', side < 0 && 'lt', side > 0 && 'rt', { soon, on, next, skipped, begun: done > 0 && !on }]} data-id={t.id} style:--u={UNIVERSES[t.universes[0]].color}>
	<div class="card">
		<a class="hit" href="/{t.id}">
			<span class="pic">
				{#if t.kind === 'event'}
					{#if t.still}<img src="/img/still/{t.id}-640.avif" srcset="/img/still/{t.id}-640.avif 640w, /img/still/{t.id}-1280.avif 1280w" sizes="(min-width: 1200px) 900px, (min-width: 700px) 600px, 170vw" alt="" loading="lazy" decoding="async" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} />{/if}
				{:else}
					<Poster {t} sizes="(min-width: 1200px) 200px, (min-width: 700px) 160px, 46vw" />
				{/if}
				{#if done && !on}<i class="so" style:--part={done / t.units.length}></i>{/if}
			</span>
			<span class="tx">
				<span class="what"><b>{t.name.replace(/-/g, '\u2011')}</b><small>{[typeLabel(t), release].filter(Boolean).join(', ')}</small><span class="sr">{worldLabel(t)}</span></span>
				<span class="base"><Score score={t.score} {mine} none={soon ? 'Not out yet' : 'No ratings yet'} /></span>
			</span>
		</a>
		{#if next}<span class="sticker">Next up</span>{:else if skipped}<span class="sticker quiet">Skipped</span>{/if}
		{#if !soon}<button class="ok" aria-pressed={on} aria-label="{t.label} watched" onclick={() => ontick(t, index)}><Check part={done / t.units.length} /></button>{/if}
	</div>
</li>
