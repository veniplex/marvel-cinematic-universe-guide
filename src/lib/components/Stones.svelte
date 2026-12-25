<script lang="ts">
	import Gem from './Gem.svelte';
	import { MOST, STONES, WORDS } from '#lib/stones.ts';
	/** Your own rating, one to six Infinity Stones: tap, slide across or use the arrow keys. The same stone again takes it back. */
	let { value, note, onrate }: { value: number; note: string; onrate: (n: number) => void } = $props();
	let hint = $state(0), slide = false, start = 0, snap = $state(false);
	const show = $derived(hint || value);
	const at = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return Math.max(1, Math.min(MOST, Math.ceil(((e.clientX - r.left) / r.width) * MOST))); };
	const set = (n: number) => { if (n === value) return; snap = n === MOST; onrate(n); };
	function key(e: KeyboardEvent) {
		const n = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 1, End: MOST, Delete: 0, Backspace: 0 }[e.key];
		if (n === undefined) return; e.preventDefault(); if (n < 1) { if (value) onrate(value); } else set(Math.min(MOST, n));
	}
</script>

<div class="mine">
	<div class={['stones', { snap: snap && value === MOST }]} role="slider" tabindex="0" aria-label="Your rating in Infinity Stones" aria-valuemin="0" aria-valuemax={MOST} aria-valuenow={value} aria-valuetext={value ? `${value} of ${MOST} stones, ${WORDS[value]}` : 'Not rated'}
		onkeydown={key} onpointerleave={() => { if (!slide) hint = 0; }} onpointercancel={() => { slide = false; hint = 0; }}
		onpointerdown={(e) => { if (e.button) return; slide = true; start = value; hint = at(e); e.currentTarget.setPointerCapture(e.pointerId); }}
		onpointermove={(e) => { if (slide || e.pointerType === 'mouse') hint = at(e); }}
		onpointerup={(e) => { if (!slide) return; slide = false; const n = at(e); hint = 0; if (n === start) onrate(n); else set(n); }}>
		{#each STONES as s, i (s.id)}<span class={{ on: i < show }} style:--n={i} style:--g={s.color}><Gem stone={s} lit={i < show} /><small>{s.name}</small></span>{/each}
	</div>
	<p>{#if show}<b>{show}</b><span>{WORDS[show]}</span>{:else}<span>Your rating</span>{/if}{#if note && !hint}<small>{note}</small>{/if}</p>
</div>
