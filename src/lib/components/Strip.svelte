<script lang="ts">
	import { onMount } from 'svelte';
	import { progress } from '../progress.svelte.ts';
	import { NEXT_SAGA, PHASE_COLOR, SAGAS, yearText, type Order, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';

	/** All titles in one view: a tick each, in the colour of its universe once it has been watched. Only the next title is white, with a head like a pin. and below it a bar that fills in wherever something has been watched. The frame shows what is on screen; drag to move through time.
	 *  Small and touch screens: the strip is wider than the screen and is pushed along under a frame that stays in the middle. */
	let { order, list, next, from, to, phase, spot, onscrub }: { order: Order; list: Title[]; next: number; from: number; to: number; phase: number; /** Middle of the screen, between two titles */ spot: number; onscrub: (i: number) => void } = $props();
	const PAD = 10, FADE = 0.14, HEIGHT = { event: 24, film: 17, series: 10, short: 6 };
	let box: HTMLElement, canvas: HTMLCanvasElement, w = $state(0), h = $state(0), grab = false, ready = $state(false), touch = $state(false), left = $state(0);
	const swipe = $derived(w < 700 || touch), cell = $derived(swipe ? 22 : (w - PAD * 2) / Math.max(1, list.length)), x = (i: number) => (swipe ? w / 2 - left + (i - 0.5) * cell : PAD + i * cell);
	/** Phases one after the other, each from its first title to the next phase's */
	const parts = $derived.by(() => {
		if (order !== 'release') return [];
		const all: { phase: number; a: number; z: number }[] = []; let p = 0;
		list.forEach((t, i) => { if (t.ownPhase && t.ownPhase > p) { if (i && !all.length) all.push({ phase: 0, a: 0, z: i }); if (all.length) all.at(-1)!.z = i; all.push({ phase: (p = t.ownPhase), a: i, z: list.length }); } });
		/* What comes after the last phase belongs to none yet */
		const end = list.findLastIndex((t) => t.ownPhase) + 1; if (all.length && end < list.length) { all.at(-1)!.z = end; all.push({ phase: 0, a: end, z: list.length }); }
		return all;
	});
	/** Sagas run below their phases */
	const sagas = $derived.by(() => {
		const all = SAGAS.map((s) => { const mine = parts.filter((p) => s.phases.includes(p.phase)); return { name: s.name, phases: s.phases, a: mine[0]?.a ?? 0, z: mine.at(-1)?.z ?? 0 }; });
		const n = order === 'release' ? list.findIndex((t) => t.id === NEXT_SAGA.from) : -1; if (n >= 0) all.push({ name: NEXT_SAGA.name, phases: [], a: n, z: list.length });
		return all.filter((s) => s.z > s.a);
	});

	onMount(() => { touch = matchMedia('(pointer: coarse)').matches; document.fonts.ready.then(() => (ready = true)); });
	$effect(() => {
		void ready; if (!w) return;
		const r = devicePixelRatio || 1, c = canvas.getContext('2d')!, edge = swipe ? w * FADE * 0.6 : 0, low = sagas.length ? 19 : 0, bar = h - 23 - low, base = bar - 4;
		if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
		c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); if (!list.length) return;
		const shape = (a: number, b: number, l: number, t: number, q: number, color: string, alpha = 1) => { c.globalAlpha = alpha; c.fillStyle = color; c.beginPath(); c.roundRect(a, b, l, t, q); c.fill(); c.globalAlpha = 1; };
		c.font = '650 13px "Sofia Sans Variable", sans-serif'; c.textAlign = 'left';
		const color = (i: number) => UNIVERSES[list[i].universes[0]].color;
		// phases: a tinted field each, with a gap between them
		for (const p of parts) if (p.phase) shape(x(p.a) + 1.5, 3, x(p.z) - x(p.a) - 3, bar + 3, 5, PHASE_COLOR[p.phase], p.phase === phase ? 0.3 : 0.13);
		const thick = Math.max(1.3, Math.min(swipe ? 8 : 5, cell * 0.56));
		list.forEach((t, i) => { if (x(i) > w || x(i + 1) < 0) return; if (i === next) return; const up = Math.min(base - 5, HEIGHT[t.kind] * (h - low > 60 ? 1.15 : 1) * (swipe ? 1.25 : 1)); shape(x(i) + (cell - thick) / 2, base - up, thick, up, Math.min(1.5, thick / 2), progress.seen(t) ? color(i) : '#8491ad', progress.seen(t) ? 1 : 0.55); });
		if (next >= 0 && list[next]) { const m = x(next) + cell / 2, q = Math.max(3, Math.min(5, cell * 0.45)), l = Math.max(2, thick * 0.6); c.save(); c.shadowColor = '#fff'; c.shadowBlur = 9; shape(m - l / 2, 6 + q, l, base - 6 - q, 1, '#fff'); c.beginPath(); c.arc(m, 6 + q, q, 0, 7); c.fill(); c.restore(); }
		// progress
		const fields = parts.length ? parts : [{ phase: 0, a: 0, z: list.length }];
		for (const p of fields) {
			const a = x(p.a) + (p.phase ? 1.5 : 0), l = x(p.z) - a - (p.phase ? 1.5 : 0);
			c.save(); c.beginPath(); c.roundRect(a, bar, l, 5, 2.5); c.clip(); c.fillStyle = '#2b3652'; c.fillRect(a, bar, l, 5);
			for (let i = p.a; i < p.z; i++) { const part = progress.count(list[i]) / list[i].units.length; if (part) c.fillStyle = color(i); if (part) c.fillRect(x(i) - 0.3, bar, cell * part + 0.6, 5); }
			c.restore();
		}
		// what is on screen
		const l = swipe ? w / 2 - 17 : Math.max(1, x(from) - 3), z = swipe ? w / 2 + 17 : Math.min(w - 2, x(to + 1) + 3);
		c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.roundRect(l, 2, z - l, bar + 6, 6); c.fillStyle = 'rgb(255 255 255 / .12)'; c.fill(); c.stroke();
		if (parts.length) {
			for (const p of parts) if (p.phase) { const a = Math.max(0, x(p.a)), room = Math.min(w, x(p.z)) - a, text = room > 54 ? `Phase ${p.phase}` : `P${p.phase}`; if (room < 18) continue; c.fillStyle = PHASE_COLOR[p.phase]; c.globalAlpha = p.phase === phase ? 1 : 0.8; c.textAlign = 'center'; c.fillText(text, a + room / 2, h - 4 - low); }
			/* Name in the middle of what can be seen of the saga, a line on both sides shows how far it reaches */
			for (const s of sagas) {
				const a = x(s.a) + 1.5, z = x(s.z) - 1.5, l = Math.max(edge, a), r = Math.min(w - edge, z), room = r - l; if (room < 12) continue;
				const on = s.phases.includes(phase), wide = (t: string) => c.measureText(t).width + 16, text = [s.name, s.name.replace(/^The /, ''), s.name.replace(/^The | Saga$/g, '')].find((t) => wide(t) <= room), half = text ? wide(text) / 2 : 0, m = (l + r) / 2;
				c.globalAlpha = on ? 1 : 0.7; c.fillStyle = on ? '#f3f5fa' : '#a4adc0'; if (text) c.fillText(text, m, h - 5);
				c.fillStyle = on ? '#8d99b8' : '#4a5676'; c.globalAlpha = 1;
				for (const [p, q] of text ? [[a, m - half], [m + half, z]] : [[a, z]]) if (q - p > 2) { c.beginPath(); c.roundRect(p, h - 10.5, q - p, 2, 1); c.fill(); }
				/* Like on an axis, a short stroke upwards marks both ends */
				for (const p of [a, z - 2]) { c.beginPath(); c.roundRect(p, h - 15.5, 2, 7, 1); c.fill(); }
			}
			c.globalAlpha = 1; return;
		}
		c.fillStyle = '#a4adc0'; let end = -99; const years = list.map((t) => yearText(t, order));
		if (swipe) {
			// the year stays in sight as long as its titles do
			for (let i = 0, n; i < years.length; i = n) { n = i + 1; while (n < years.length && years[n] === years[i]) n++; if (years[i] && x(n) > 0 && x(i) < w) { const p = Math.min(Math.max(8, x(i) + 6), x(n) - c.measureText(years[i]).width - 4); if (p > end) { c.fillText(years[i], p, h - 5); end = p + c.measureText(years[i]).width + 8; } } }
			return;
		}
		years.forEach((y, i) => { if (!/^\d+$/.test(y) || years[i - 1] === y) return; const p = x(i); if (p - end < 44 || p > w - 34) return; c.fillText(y, p, h - 4); end = p; });
	});
	const scrub = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); onscrub(Math.max(0, Math.min(list.length - 1, (e.clientX - r.left - PAD) / cell - 0.5))); };

	/* Whoever is moved by the person leads: the strip pulls the timeline along, or follows it */
	let leads = false, down = false, rest = 0, coast = 0;
	$effect(() => { const to = spot * cell; if (swipe && w && !leads) { if (Math.abs(box.scrollLeft - to) > 0.5) box.scrollLeft = to; left = to; } });
	const take = () => { leads = true; down = true; clearTimeout(rest); cancelAnimationFrame(coast); };
	const settle = () => { clearTimeout(rest); rest = window.setTimeout(() => { if (!down) leads = false; }, 160); };
	const release = () => { down = false; settle(); };
	function moved() { if (!swipe || !leads) return; left = box.scrollLeft; onscrub(left / cell); settle(); }

	/* A mouse pushes it the way a finger does */
	let held = false, dragged = false, was = 0, speed = 0, time = 0;
	function press(e: PointerEvent) { if (!swipe) { grab = true; canvas.setPointerCapture(e.pointerId); return scrub(e); } dragged = false; if (e.pointerType !== 'mouse' || e.button) return; take(); held = true; was = e.clientX; speed = 0; time = e.timeStamp; canvas.setPointerCapture(e.pointerId); }
	function move(e: PointerEvent) {
		if (!swipe) { if (grab) scrub(e); return; }
		if (!held) return; const by = was - e.clientX; if (!dragged && Math.abs(by) < 4) return;
		dragged = true; box.scrollLeft += by; speed = 0.7 * (by / Math.max(1, e.timeStamp - time)) * 16 + 0.3 * speed; was = e.clientX; time = e.timeStamp;
	}
	function lift(e: PointerEvent) {
		grab = false; if (!held) return; held = false; release(); if (e.timeStamp - time > 80) return; speed = Math.max(-24, Math.min(24, speed));
		const glide = () => { if (Math.abs(speed) < 0.4) return; box.scrollLeft += speed; speed *= 0.95; coast = requestAnimationFrame(glide); }; glide();
	}
	/** A tap goes to that title */
	function tap(e: MouseEvent) {
		if (!swipe || dragged) return; const i = Math.max(0, Math.min(list.length - 1, Math.round((e.clientX - canvas.getBoundingClientRect().left - w / 2 + left) / cell)));
		leads = true; settle(); box.scrollTo({ left: i * cell, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
	}
</script>

<svelte:window ontouchstart={(e) => { if (!box.contains(e.target as Node)) { leads = down = false; cancelAnimationFrame(coast); } }} />
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div id="strip" class={{ swipe, tall: sagas.length > 0 }} aria-hidden="true" tabindex="-1" bind:this={box} bind:clientWidth={w} bind:clientHeight={h} onscroll={moved} ontouchstart={take} ontouchend={release} ontouchcancel={release} onwheel={() => { take(); release(); }} onclick={tap}>
	<div style:width={swipe ? `${w + (list.length - 1) * cell}px` : null}><canvas style:width="{w}px" style:height="{h}px" bind:this={canvas} onpointerdown={press} onpointermove={move} onpointerup={lift} onpointercancel={lift}></canvas></div>
</div>
