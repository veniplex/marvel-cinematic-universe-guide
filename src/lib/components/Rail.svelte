<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	/** A row that scrolls sideways: swipe, drag with the mouse, or use the arrows. `focus` is brought to the middle at the start. */
	let { label, focus = '', children }: { label: string; focus?: string; children: Snippet } = $props();
	let el: HTMLElement, before = $state(false), after = $state(false);
	const look = () => { before = el.scrollLeft > 4; after = el.scrollLeft < el.scrollWidth - el.clientWidth - 4; };
	const go = (side: number) => el.scrollBy({ left: side * el.clientWidth * 0.75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	const setup: Attachment<HTMLElement> = (box) => {
		el = box; const me = focus && box.querySelector<HTMLElement>(focus); if (me) { const r = me.getBoundingClientRect(); box.scrollLeft += r.left + r.width / 2 - box.getBoundingClientRect().left - box.clientWidth / 2; }
		look(); const o = new ResizeObserver(look); o.observe(box); for (const c of box.children) o.observe(c);
		let from = 0, left = 0, down = false, moved = false;
		const start = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; from = e.clientX; left = box.scrollLeft; };
		const move = (e: PointerEvent) => { if (!down) return; if (!moved && Math.abs(e.clientX - from) > 6) { moved = true; box.setPointerCapture(e.pointerId); box.dataset.drag = ''; } if (moved) box.scrollLeft = left - (e.clientX - from); };
		const end = () => { down = false; delete box.dataset.drag; };
		const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
		const no = (e: Event) => e.preventDefault();
		box.addEventListener('pointerdown', start); box.addEventListener('pointermove', move); box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('click', click, true); box.addEventListener('dragstart', no);
		return () => o.disconnect();
	};
</script>

<div class={['rail', { before, after }]} role="group" aria-label={label}>
	<div class="track" {@attach setup} onscroll={look}>{@render children()}</div>
	<button class="pv" tabindex="-1" aria-hidden="true" hidden={!before} onclick={() => go(-1)}></button><button class="nv" tabindex="-1" aria-hidden="true" hidden={!after} onclick={() => go(1)}></button>
</div>
