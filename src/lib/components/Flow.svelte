<script lang="ts">
	import type { Lane } from '../strands.ts';
	import type { Universe } from '../universes.ts';

	/** Small lights run down the threads of every strand, faster while scrolling. One canvas a little taller than the screen moves along with it, so only what can be seen is painted. */
	let { lanes, hot, height, live }: { lanes: Lane[]; hot: Universe[]; height: number; live: boolean } = $props();
	let canvas: HTMLCanvasElement;
	const WIDTH = 720, MORE = 320;
	$effect(() => {
		if (!live || !lanes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const all = lanes, H = height, box = canvas.parentElement!, c = canvas.getContext('2d')!, r = Math.min(2, devicePixelRatio || 1);
		let w = 0, h = 0, left = 0, top = -1e9, offset = 0, raf = 0, last = 0, clock = 0, was = scrollY, rush = 0;
		const size = () => { w = Math.min(WIDTH, box.clientWidth); h = innerHeight + MORE * 2; left = (box.clientWidth - w) / 2; offset = box.offsetTop; canvas.width = w * r; canvas.height = h * r; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.style.left = left + 'px'; top = -1e9; };
		size(); addEventListener('resize', size);
		const frame = (now: number) => {
			raf = requestAnimationFrame(frame);
			const dt = Math.min(0.05, (now - last) / 1000); last = now; const y = scrollY - offset;
			rush += (Math.min(5, Math.abs(scrollY - was) / Math.max(dt, 0.008) / 500) - rush) * 0.12; was = scrollY; clock += dt * (1 + rush);
			if (y - top < 40 || y + innerHeight > top + h - 40) { top = Math.round(y - MORE); canvas.style.transform = `translateY(${top}px)`; }
			c.setTransform(r, 0, 0, r, -left * r, -top * r); c.clearRect(left, top, w, h); c.lineCap = 'butt';
			const from = y - 20, to = Math.min(H, y + innerHeight + 20);
			all.forEach((l, i) => {
				const on = hot.includes(l.universe), gap = on ? 250 : 400, long = on ? 130 : 84, run = clock * (on ? 130 : 78 + (i % 3) * 12) + i * 173;
				c.lineWidth = on ? 2.6 : 2;
				for (let head = Math.floor((from - run) / gap) * gap + run; head - long < to; head += gap) {
					if (head < l.start || head < from) continue;
					const t = (((Math.round((head - run) / gap) % 3) + 3) % 3), p = (q: number) => c.lineTo(...l.thread(t, q)); c.strokeStyle = l.tones[t === 2 ? 0 : t];
					for (let k = 0; k < 8; k++) { const a = Math.max(l.start, head - long * (1 - k / 8)), z = head - long * (0.875 - k / 8); if (z <= a) continue; c.globalAlpha = ((k + 1) / 8) ** 1.4 * (on ? 0.95 : 0.7); c.beginPath(); c.moveTo(...l.thread(t, a)); for (let q = a + 6; q < z; q += 6) p(q); p(z); c.stroke(); }
					c.globalAlpha = on ? 1 : 0.75; c.fillStyle = '#fff'; c.beginPath(); c.arc(...l.thread(t, head), on ? 2 : 1.5, 0, 7); c.fill();
				}
			});
		};
		raf = requestAnimationFrame(frame);
		return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); };
	});
</script>

<canvas id="flow" aria-hidden="true" bind:this={canvas}></canvas>
