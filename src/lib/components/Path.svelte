<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { tick } from '../actions.svelte.ts';
	import { across, heightOf, type Across, type Stop } from '../across.ts';
	import { T } from '../lang.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { isSoon, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Poster from './Poster.svelte';
	import Rail from './Rail.svelte';

	/** What to watch before a title and what it leads to, in front of the same strands as on the timeline */
	let { t, before, after }: { t: Title; before: Title[]; after: Title[] } = $props();
	const all = $derived([...before, t, ...after]);
	let size = $state.raw({ w: 0, h: 0 }), lanes = $state.raw<Across[]>([]), spots = $state.raw<{ x: number; y: number }[]>([]);
	const measure: Attachment<HTMLElement> = (box) => {
		const list = all;
		const look = () => {
			const b = box.getBoundingClientRect(), pics = [...box.querySelectorAll('.cut > a > span')].map((e) => e.getBoundingClientRect()); if (!b.width || pics.length !== list.length) return;
			/* Through the middle of the smaller pictures, with room between the strands for the knots */
			const low = Math.min(...pics.map((r) => r.height)), middle = pics[0].bottom - b.top - low / 2, step = low / 16, stops: Stop[] = pics.map((r, i) => ({ from: r.left - b.left, to: r.right - b.left, universes: list[i].universes }));
			size = { w: b.width, h: b.height }; lanes = across(b.width, middle, stops, step); spots = stops.map((s) => ({ x: s.from, y: heightOf(s.universes[0], middle, step) }));
		};
		const o = new ResizeObserver(look); o.observe(box); return () => o.disconnect();
	};
</script>

{#snippet stop(n: Title, here = false)}
	{const seen = $derived(progress.seen(n))}
	<div class={['cut', { on: seen }]} style:--c={UNIVERSES[n.universes[0]].color} style:--u={UNIVERSES[n.universes[0]].color}>
		<a href="/{n.id}" aria-current={here ? 'page' : undefined} aria-label="{n.label}{seen ? `, ${T('watched')}` : ''}"><span><Poster t={n} sizes="150px" /></span><b>{n.short}</b><small>{n.date?.slice(0, 4) ?? T('Coming')}</small></a>
		{#if !isSoon(n)}<button class="ok" aria-pressed={seen} aria-label={T('{name} watched', { name: n.label })} onclick={() => tick(n)}><Check part={progress.count(n) / n.units.length} /></button>{/if}
	</div>
{/snippet}
<Rail label={T('Titles before and after')} focus=".this">
	<div class="strand" {@attach measure}>
		<svg class="weave" aria-hidden="true" viewBox="0 0 {size.w || 1} {size.h || 1}" fill="none">
			{#each lanes as l, i (l.universe)}<g class={{ near: l.near }}>
				{#each l.threads as p (p.tone)}<path d={p.d} stroke={p.tone} />{/each}
				<path class="light" d={l.threads[1].d} style:--n={i} />
			</g>{/each}
		</svg>
		{#if before.length}<div class="cuts"><h3>{T('Watch first')}</h3><div>{#each before as n (n.id)}{@render stop(n)}{/each}</div></div>{/if}
		<div class="cuts this"><h3>{T('This one')}</h3><div>{@render stop(t, true)}</div></div>
		{#if after.length}<div class="cuts"><h3>{T('Leads to')}</h3><div>{#each after as n (n.id)}{@render stop(n)}{/each}</div></div>{/if}
		<svg class="weave knots" aria-hidden="true" viewBox="0 0 {size.w || 1} {size.h || 1}" fill="none">
			{#each spots as s, i (i)}{const n = $derived(all[i])}{#if n}<g class={['node', { on: progress.seen(n), next: view.next === n }]} style:--u={UNIVERSES[n.universes[0]].color} transform="translate({s.x} {s.y}) scale(1.25)"><circle class="wave" r="9" /><circle class="dot" r="6" /><path d="M-3.600 .2L-1.200 2.700L3.700 -2.500" /></g>{/if}{/each}
		</svg>
	</div>
</Rail>
