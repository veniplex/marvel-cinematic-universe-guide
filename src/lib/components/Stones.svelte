<script lang="ts">
	import Gem from './Gem.svelte';
	import { T } from '#lib/lang.svelte.ts';
	import { MOST, STONES, WORDS } from '#lib/stones.ts';
	/** Your own rating, one to six Infinity Stones: tap, slide across or use the arrow keys. The same stone again takes it back. */
	let { value, note, onrate }: { value: number; /** Shown beside the heading */ note: string; onrate: (n: number) => void } = $props();
	let hint = $state(0), slide = false, start = 0, /** Counts the choices made here, so each one plays its animation and none does when the page opens */ fresh = $state(0);
	const at = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return Math.max(1, Math.min(MOST, Math.ceil(((e.clientX - r.left) / r.width) * MOST))); };
	const set = (n: number) => { if (n === value) return; fresh++; onrate(n); };
	function key(e: KeyboardEvent) {
		const n = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 1, End: MOST, Delete: 0, Backspace: 0 }[e.key];
		if (n === undefined) return; e.preventDefault(); if (n < 1) { if (value) onrate(value); } else set(Math.min(MOST, n));
	}
</script>

<div class="mine">
	<h3>{T('Your rating')}<small>{note}</small></h3>
	<div class={['stones', { rated: value, snap: fresh && value === MOST }]} role="slider" tabindex="0" aria-label={T('Your rating in Infinity Stones')} aria-valuemin="0" aria-valuemax={MOST} aria-valuenow={value} aria-valuetext={value ? `${T('{n} of {all} stones', { n: value, all: MOST })}, ${T(WORDS[value])}` : T('Not rated')}
		onkeydown={key} onpointerleave={() => { if (!slide) hint = 0; }} onpointercancel={() => { slide = false; hint = 0; }}
		onpointerdown={(e) => { if (e.button) return; slide = true; start = value; hint = at(e); e.currentTarget.setPointerCapture(e.pointerId); }}
		onpointermove={(e) => { if (slide || e.pointerType === 'mouse') hint = at(e); }}
		onpointerup={(e) => { if (!slide) return; slide = false; const n = at(e); hint = 0; if (n === start) onrate(n); else set(n); }}>
		{#each STONES as s, i (s.id)}{const pick = $derived(i === value - 1)}
			<span class={{ pick, aim: !pick && i === hint - 1 }} style:--n={i} style:--g={s.color}>
				{#if pick && fresh}{#key fresh}<i class="burst">{#each { length: 10 }, k}<i style:--k={k}></i>{/each}</i>{/key}{/if}
				<span class={{ jump: pick && fresh }}><Gem stone={s} lit={pick || i === hint - 1} /></span><small>{T(WORDS[i + 1])}</small>
			</span>
		{/each}
	</div>
</div>
