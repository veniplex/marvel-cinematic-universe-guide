<script lang="ts">
	import { progress } from '../progress.svelte.ts';
	import { day, duration, isSoon, plural, worldLabel, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Poster from './Poster.svelte';

	let { title: t, side, index, ontick }: { title: Title; side: -1 | 0 | 1; index: number; ontick: (t: Title, index: number) => void } = $props();
	const soon = $derived(isSoon(t)), on = $derived(progress.seen(t)), done = $derived(progress.count(t)), next = $derived(view.next === t), skipped = $derived(!on && !!progress.skipped[t.id]);
	const meta = $derived.by(() => {
		if (skipped) return 'Skipped';
		if (soon) return (t.season ? `Season ${t.season}, ` : '') + (t.date ? `out ${day(t.date)}` : 'no date yet').replace(/^./, (c) => (t.season ? c : c.toUpperCase()));
		return [t.season && `Season ${t.season}`, progress.order === 'release' ? day(t.date) : `Released ${t.date?.slice(0, 4)}`, t.seasons ? plural(t.units.length, 'episode') : t.min ? duration(t.min) : ''].map((x) => x && x.replace(/(?<=\d) /g, '\u00a0').replace(/ (?=\d{1,2}$)/, '\u00a0').replace(/h (?=\d)/, 'h\u00a0')).filter(Boolean).join(', ');
	});
</script>

<li class={['row', t.kind === 'event' ? 'mid core' : t.kind === 'film' ? 'film' : t.kind === 'short' ? 'small' : 'side', side < 0 && 'lt', side > 0 && 'rt', { soon, on, next, skipped, begun: done > 0 && !on }]} data-id={t.id} style:--u={UNIVERSES[t.universes[0]].color}>
	<div class="card">
		<a class="hit" href="/{t.id}">
			<span class={['pic', { name: t.id === 'the-daily-bugle' }]}>
				{#if t.kind === 'event'}
					{#if t.still}<img src="/img/still/{t.id}-640.avif" srcset="/img/still/{t.id}-640.avif 640w, /img/still/{t.id}-1280.avif 1280w" sizes="(min-width: 1200px) 900px, (min-width: 700px) 600px, 170vw" alt="" loading="lazy" decoding="async" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} />{/if}
				{:else}
					<Poster {t} sizes="(min-width: 1200px) 200px, (min-width: 700px) 160px, 46vw" />
				{/if}
				{#if done && !on}<i class="so" style:--part={done / t.units.length}></i>{/if}
			</span>
			<span class="tx">
				{#if next}<em class="nx">Next up</em>{/if}
				<b>{t.name.replace(/-/g, '\u2011')}</b><small>{meta}</small>
				<span class="uni">{#if t.universes.length > 1}{#each t.universes as u (u)}<i style:--u={UNIVERSES[u].color}></i>{/each}{/if}<span style:color={t.universes.length > 1 ? null : UNIVERSES[t.universes[0]].color}>{worldLabel(t, progress.order)}</span></span>
				{#if t.imdb || t.who.length}<span class="plus">{#if t.imdb}<span class="imdb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.8z" /></svg><i>IMDb </i>{t.imdb.toFixed(1)}</span>{/if}{#if t.who.length}<span class="crew">{#each t.who as h (h)}<img src="/img/hero/{h}-s.avif" alt="" width="30" height="30" loading="lazy" decoding="async" />{/each}</span>{/if}</span>{/if}
			</span>
		</a>
		{#if !soon}<button class="ok" aria-pressed={on} aria-label="{t.label} watched" onclick={() => ontick(t, index)}><Check part={done / t.units.length} /></button>{/if}
	</div>
</li>
