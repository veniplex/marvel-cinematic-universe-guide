<script lang="ts">
	import type { Snippet } from 'svelte';
	import { nav } from '../nav.svelte.ts';
	/** A menu that hangs below the header. A button opens it with `popovertarget`; a click beside it, Escape or another menu closes it. */
	let { id, label, onopen, onclose, onkeydown, children }: { id: string; label: string; onopen?: () => void; onclose?: () => void; onkeydown?: (e: KeyboardEvent) => void; children: Snippet } = $props();
	let el: HTMLElement;
	export const show = () => el.showPopover();
	export const close = () => { if (el?.matches(':popover-open')) el.hidePopover(); };
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div {id} class="drop" popover="auto" role="dialog" aria-label={label} tabindex="-1" bind:this={el} {onkeydown}
	onbeforetoggle={(e) => { if (e.newState === 'open') { nav.hold(id, true); onopen?.(); } }}
	ontoggle={(e) => { if (e.newState === 'closed') { nav.hold(id, false); onclose?.(); } }}>{@render children()}</div>
