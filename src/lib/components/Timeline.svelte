<script lang="ts">
	import { onMount, tick as rendered, untrack } from 'svelte';
	import { tick } from '../actions.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { draw, type Drawing } from '../strands.ts';
	import { seenIn } from '../stats.ts';
	import { PHASE_COLOR, phaseTitles, rowsOf, type Row, type Title } from '../titles.ts';
	import { STRANDS, UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Card from './Card.svelte';
	import Flow from './Flow.svelte';
	import Legal from './Legal.svelte';
	import Phases from './Phases.svelte';
	import Strip from './Strip.svelte';

	let { visible }: { visible: boolean } = $props();
	type TitleRow = Extract<Row, { type: 'title' }>;
	const place = (id: string) => view.positions.get(id) ?? -1;
	const order = $derived(progress.order), list = $derived(view.list), rows = $derived(rowsOf(order, list)), titles = $derived(rows.filter((r): r is TitleRow => r.type === 'title'));
	const nextIndex = $derived(view.next ? place(view.next.id) : -1);
	const inPhase = [1, 2, 3, 4, 5, 6].map(phaseTitles), strands = $derived(STRANDS.filter((s) => list.some((t) => t.universes.includes(s.universe))));
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	let box: HTMLElement, foot: HTMLElement, bar = 0;
	let art = $state.raw<Drawing | null>(null), from = $state(0), to = $state(0), at = $state(0), spot = $state(0), signature = '';
	/* The strand of the title under the mouse, or else in the middle of the screen, lights up */
	let over = $state('');
	const hot = $derived((titles.find((t) => t.title.id === over) ?? titles[at])?.title.universes ?? []);
	/** Phase on screen, once its heading has scrolled away */
	const now = $derived.by(() => { if (order !== 'release') return 0; let p = 0; for (let i = 0; i <= from && i < list.length; i++) p = Math.max(p, list[i].ownPhase ?? 0); return from > list.findLastIndex((t) => t.ownPhase) ? 0 : p; });

	/** Every heading turns into a label at the top, driven by scrolling alone: the year in the middle, in release order its phase to the left and its saga to the right */
	type Kind = 'year' | 'phase' | 'saga';
	interface Mark { kind: Kind; text: string; phase: number; head: HTMLElement; /** Middle of the heading */ mid: number; /** Way it shrinks on */ way: number; /** How far it has become the label */ m: number }
	/** The ones that have arrived, and how visible they still are */
	let marks: Mark[] = [], tops = $state.raw<Partial<Record<Kind, { mark: Mark; fade: number }>>>({}), middle = $state(66);
	/** From the bar down to the middle of the labels, letter sizes in the labels, space around the letters, gap between labels */
	const LABEL = 26, SIZE = { year: 24, phase: 20, saga: 17 }, AIR = 24, GAP = 5;
	const turn = (y: Mark, m: number) => { if (y.m === m) return; y.m = m; y.head.classList.toggle('turn', m > 0 && m < 1); y.head.classList.toggle('gone', m === 1); y.head.style.setProperty('--m', m.toFixed(4)); if (y.kind === 'phase') y.head.parentElement!.style.setProperty('--pm', m.toFixed(4)); };

	function measure() {
		if (!box.clientWidth) return;
		for (const y of marks) turn(y, 0);
		box.dataset.ready = ''; box.dataset.still = ''; art = draw(box, titles); delete box.dataset.still; signature = sizes();
		const zero = box.getBoundingClientRect().top, small = box.clientWidth < 360 ? 0.84 : 1;
		marks = [...box.querySelectorAll<HTMLElement>('.yr h2, .phase b, .phase span')].map((head) => {
			const r = head.getBoundingClientRect(), kind: Kind = head.tagName === 'H2' ? 'year' : head.tagName === 'B' ? 'saga' : 'phase', k = (SIZE[kind] * (kind === 'year' ? 1 : small)) / parseFloat(getComputedStyle(head).fontSize);
			if (kind === 'year' && head.textContent!.length === 4) middle = Math.round((r.width - 12) * k + 28);
			head.style.setProperty('--k', k.toFixed(4)); if (kind !== 'year') head.style.setProperty('--dx', `${((kind === 'saga' ? 1 : -1) * (middle / 2 + GAP + (r.width * k + AIR * small) / 2)).toFixed(1)}px`);
			return { kind, text: head.textContent!, phase: +(head.closest<HTMLElement>('.phase')?.dataset.phase ?? 0), head, mid: r.top + r.height / 2 - zero, way: r.height + (kind === 'year' ? 20 : 56), m: 0 };
		}); scrolled();
	}
	/** Redraw only if something really changed its height */
	const sizes = () => [...box.querySelector('#items')!.children].map((e) => (e as HTMLElement).offsetHeight).join() + box.clientWidth;
	function check() { if (box?.clientWidth && signature !== sizes()) measure(); }

	const room = () => innerHeight - bar - foot.offsetHeight;
	function scrolled() {
		if (!art || !visible || !titles.length) return;
		bar = parseFloat(getComputedStyle(box).marginTop);
		const d = art.dots, top = scrollY - box.offsetTop + bar, end = top + room(), mid = (top + end) / 2;
		const still = calm(), gone = (y: Mark) => Math.max(0, Math.min(1, 1 - (y.mid - top - LABEL) / y.way)); for (const y of marks) { const m = gone(y); turn(y, still && m < 1 ? 0 : m); }
		/* The old label leaves as soon as the next of its kind starts to shrink */
		const now: typeof tops = {};
		for (const kind of ['year', 'phase', 'saga'] as const) { const all = marks.filter((y) => y.kind === kind), h = all.findLastIndex((y) => y.m === 1), after = all[h + 1]; if (h >= 0) now[kind] = { mark: all[h], fade: after ? Math.max(0, 1 - gone(after) * 3) : 1 }; }
		tops = now;
		let a = d.findIndex((y) => y >= top), z = d.length - 1; if (a < 0) a = z; while (z > a && d[z] > end) z--;
		from = a; to = z; let m = a; for (let i = a; i <= z; i++) if (Math.abs(d[i] - mid) < Math.abs(d[m] - mid)) m = i; at = m;
		const n = d.findIndex((y) => y >= mid); spot = n < 0 ? d.length - 1 : n && d[n] > d[n - 1] ? n - (d[n] - mid) / (d[n] - d[n - 1]) : n;
	}
	/** To a place between two titles, from the strip */
	function scrub(f: number) { if (!art || !titles.length) return; hold(); const d = art.dots, i = Math.max(0, Math.min(d.length - 1, f)), a = Math.floor(i), z = Math.ceil(i); to_y(d[a] + (d[z] - d[a]) * (i - a), 0.5); }
	function to_y(y: number, part = 0.45, smooth = false) { scrollTo({ top: box.offsetTop + y - bar - room() * part, behavior: smooth ? 'smooth' : 'instant' }); if (!smooth) scrolled(); }
	function go(i: number, smooth = true) {
		if (!art || !titles.length) return; i = Math.max(0, Math.min(titles.length - 1, i));
		const far = Math.abs(i - at) > 24; to_y(art.dots[i], 0.45, smooth && !far && !calm());
		if (smooth && far) box.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
	}
	function toHead(y: number, part = 0.06) { to_y(y, part); box.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
	/** To a heading, just before it starts to shrink */
	function toMark(y: Mark) { toHead(y.mid - LABEL - y.way - 8, 0); }
	function toPhase(p: number) { const e = box.querySelector(`[data-phase="${p}"]`); if (e) toHead(e.getBoundingClientRect().top - box.getBoundingClientRect().top); }

	export const goTo = (id: string, smooth = false) => { check(); if (place(id) >= 0) go(place(id), smooth); };
	/** Back to where it was, after another page took its place */
	export const restore = () => { check(); if (at) go(at, false); };
	export const pickPhase = (p: number) => { check(); toPhase(p); };
	export const goNext = (smooth = false) => { check(); if (nextIndex >= 0) go(nextIndex, smooth); else go(titles.length - 1, smooth); };
	export const row = (id: string) => box.querySelector<HTMLElement>(`[data-id="${id}"]`);
	export const isShown = (id: string) => { const i = place(id); return i >= 0 && i >= from && i <= to; };

	/* Ticking the next title glides on to the one after it, unless the person does something else */
	let glide = 0; const hold = () => clearTimeout(glide);
	function ticked(t: Title, i: number) { const was = nextIndex; hold(); if (tick(t) && was === i) glide = window.setTimeout(() => visible && goNext(true), 900); }

	onMount(() => {
		progress.load();
		let touched = false; const touch = () => { touched = true; hold(); }, events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
		for (const e of events) addEventListener(e, touch, { passive: true, capture: true });
		const start = () => { if (visible && !touched && progress.total + Object.keys(progress.units).length > 0) goNext(); };
		rendered().then(() => { measure(); start(); }); document.fonts.ready.then(() => { check(); start(); });
		let width = box.clientWidth, raf = 0;
		const size = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const w = box.clientWidth; if (!w || w === width) return; width = w; const keep = at, top = scrollY < 300; measure(); if (!top) go(keep, false); }); });
		size.observe(box);
		return () => { size.disconnect(); hold(); for (const e of events) removeEventListener(e, touch, { capture: true }); };
	});

	/* Other order or filter: same title stays in the middle if it is still there, everything else rearranges around it */
	let shown = untrack(() => list);
	$effect.pre(() => {
		const now = list; if (now === shown) return;
		const id = untrack(() => (art && scrollY > 300 ? shown[at]?.id : null)), stay = untrack(() => box?.clientWidth && visible); shown = now;
		untrack(() => rendered().then(() => { measure(); if (!stay) return; const i = id ? place(id) : -1; if (i >= 0) go(i, false); else if (id) scrollTo({ top: 0, behavior: 'instant' }); box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }); }));
	});
	/* Progress can change line lengths */
	$effect(() => { void progress.total; void view.next; if (visible) untrack(() => rendered().then(check)); });
</script>

<svelte:window onscroll={scrolled} />

<main id="line" bind:this={box}>
	<svg id="lanes" aria-hidden="true" viewBox="0 0 {art?.width ?? 1} {art?.height ?? 1}" style:height="{art?.height ?? 0}px">
		{#each art?.lanes ?? [] as l (l.universe)}<g class={{ hot: hot.includes(l.universe) }} stroke={l.color}>{@html `<defs>${l.defs}</defs>${l.dim}${l.lit}`}</g>{/each}
		{#if art && nextIndex >= 0}{#each art.into[nextIndex] ?? [] as p (p.color + p.d)}<path class="run" d={p.d} pathLength="100" />{/each}{/if}
	</svg>
	<Flow lanes={art?.lanes ?? []} {hot} height={art?.height ?? 0} live={visible} />
	<section class="intro">
		{#if order === 'release'}<Phases label="Go to phase" onpick={(p) => { if (list.some((t) => t.ownPhase === p)) toPhase(p); else view.only({ phases: [p] }); }} />{/if}
		<button id="mcu" onclick={() => go(titles.findIndex((t) => t.title.universes.includes('mcu')))}>MCU</button>
		<div id="key">
			{#each [-1, 1] as side (side)}
				<ul class={side < 0 ? 'lt' : 'rt'}>
					{#each strands.filter((s) => s.side === side) as s (s.universe)}<li><button data-key="{s.universe}" onclick={() => go(titles.findIndex((t) => t.title.universes.includes(s.universe)))}>{UNIVERSES[s.universe].name.replace(/-/g, '\u2011')}</button></li>{/each}
				</ul>
			{/each}
		</div>
	</section>
	<ol id="items" onpointerover={(e) => { if (e.pointerType === 'mouse') over = (e.target as Element).closest<HTMLElement>('.card')?.parentElement?.dataset.id ?? ''; }} onpointerleave={() => (over = '')}>
		{#each rows as r (r.key)}
			{#if r.type === 'title'}<Card title={r.title} side={r.side} index={r.index} ontick={ticked} />
			{:else if r.type === 'year'}<li class={['yr', { gap: r.gap, odd: r.odd }]} style:--gap={r.gap}><h2 class="flow">{r.text}</h2></li>
			{:else if r.type === 'saga'}<li class="phase next"><h2 class="flow"><b>{r.name}</b></h2></li>
			{:else}
				<li class="phase" data-phase={r.phase}><h2 class="flow" style:--p={PHASE_COLOR[r.phase]} style:--part={seenIn(inPhase[r.phase - 1]) / inPhase[r.phase - 1].length}>{#if r.saga}<b>{r.saga}</b>{/if}<span>Phase {r.phase}</span><small>{seenIn(inPhase[r.phase - 1])} of {inPhase[r.phase - 1].length} watched</small></h2></li>
			{/if}
		{/each}
	</ol>
	{#if !list.length && progress.ready}<div class="empty"><p>Nothing here with these filters.</p><button onclick={() => view.clear()}>Clear filters</button></div>{/if}
	<svg id="nodes" aria-hidden="true" viewBox="0 0 {art?.width ?? 1} {art?.height ?? 1}" style:height="{art?.height ?? 0}px">
		{#each art?.keys ?? [] as n (n.color)}<circle class="key" cx={n.x} cy={n.y} r="6" stroke={n.color} />{/each}
		{#each art?.nodes ?? [] as n, k (k)}{const t = $derived(titles[n.i]?.title)}
			{#if t}<g class={['node', { on: progress.seen(t), next: n.i === nextIndex, hot: over === t.id }]} style:--u={n.color} transform="translate({n.x} {n.y})"><circle class="wave" r="9" /><circle class="dot" r="6" /><path d="M-3.600 .2L-1.200 2.700L3.700 -2.500" /></g>{/if}
		{/each}
	</svg>
	<div class="end"><Legal /></div>
</main>

{#if art && nextIndex >= 0 && (nextIndex < from || nextIndex > to)}
	<button id="jump" onclick={() => goNext(true)}><i class={{ up: nextIndex < from }}></i><span>Next up: {view.next?.short}</span></button>
{/if}
{#if visible && (tops.year || tops.phase)}
	<div id="now" style:--mid="{middle}px">
		{#each ['phase', 'year', 'saga'] as const as kind (kind)}
			{const top = $derived(tops[kind])}
			<span>{#if top?.fade && (kind === 'year' || now || (kind === 'saga' && !top.mark.phase))}<button class={{ yy: kind === 'year', pp: kind === 'phase' }} style:opacity={top.fade} style:--p={PHASE_COLOR[top.mark.phase]} aria-label="{top.mark.text}, go to its start" onclick={() => toMark(top.mark)}>{top.mark.text}</button>{/if}</span>
		{/each}
	</div>
{/if}
<footer id="foot" bind:this={foot}><Strip {order} {list} next={nextIndex} {from} {to} phase={now} {spot} onscrub={scrub} /></footer>
