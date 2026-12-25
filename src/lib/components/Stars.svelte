<script lang="ts">
	/** Your own rating: tap, slide across or use the arrow keys. The same star again takes it back. */
	let { value, note, onrate }: { value: number; note: string; onrate: (n: number) => void } = $props();
	const WORDS = ['', 'Awful', 'Bad', 'Weak', 'Meh', 'Okay', 'Fine', 'Good', 'Great', 'Superb', 'Masterpiece'];
	let hint = $state(0), slide = false, start = 0;
	const show = $derived(hint || value);
	const at = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return Math.max(1, Math.min(10, Math.ceil(((e.clientX - r.left) / r.width) * 10))); };
	const set = (n: number) => { if (n !== value) onrate(n); };
	function key(e: KeyboardEvent) {
		const n = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 1, End: 10, Delete: 0, Backspace: 0 }[e.key];
		if (n === undefined) return; e.preventDefault(); if (n < 1) { if (value) onrate(value); } else set(Math.min(10, n));
	}
</script>

<div class={['mine', { rated: value }]}>
	<div class="stars" role="slider" tabindex="0" aria-label="Your rating" aria-valuemin="0" aria-valuemax="10" aria-valuenow={value} aria-valuetext={value ? `${value} of 10, ${WORDS[value]}` : 'Not rated'}
		onkeydown={key} onpointerleave={() => { if (!slide) hint = 0; }} onpointercancel={() => { slide = false; hint = 0; }}
		onpointerdown={(e) => { if (e.button) return; slide = true; start = value; hint = at(e); e.currentTarget.setPointerCapture(e.pointerId); }}
		onpointermove={(e) => { if (slide || e.pointerType === 'mouse') hint = at(e); }}
		onpointerup={(e) => { if (!slide) return; slide = false; const n = at(e); hint = 0; if (n === start) onrate(n); else set(n); }}>
		{#each Array.from({ length: 10 }, (_, i) => i + 1) as n (n)}<svg class={{ on: n <= show }} style:--n={n} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.600l2.900 6.200 6.700.8-5 4.600 1.400 6.700-6-3.400-6 3.400 1.400-6.700-5-4.600 6.700-.8z" /></svg>{/each}
	</div>
	<p><b>{show || ''}</b><span>{show ? WORDS[show] : 'Your rating'}</span>{#if note && !hint}<small>{note}</small>{/if}</p>
</div>
