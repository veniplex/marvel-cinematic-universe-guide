<script lang="ts">
	import { T } from '../lang.svelte.ts';
	import { badgeAt, type Badge } from '../stats.ts';
	let { b, bare = false }: { b: Badge; /** Only the medal */ bare?: boolean } = $props();
	const at = $derived(badgeAt(b)), has = $derived(at >= b.goal);
	const ICON: Record<string, string> = {
		team: 'M12 4v4M19 8l-3.500 2M19 16l-3.500-2M12 20v-4M5 16l3.500-2M5 8l3.500 2M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
		star: 'M12 4l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600L4 9.800l5.600-.6z',
		web: 'M12 4v16M5 8l14 8M19 8L5 16M12 7.500c-1 1.400-2.300 2-4 2.200.7 1.500.7 3 0 4.600 1.700.2 3 .8 4 2.200 1-1.400 2.300-2 4-2.200-.7-1.600-.7-3.100 0-4.600-1.700-.2-3-.8-4-2.200z',
		claws: 'M8 4.500C6.500 9 6 14 7 19.500M13 4.500c-1.500 4.500-2 9.500-1 15M18 4.500c-1.500 4.500-2 9.500-1 15',
		fangs: 'M4 7c5 3 11 3 16 0M6.500 8.200L8 14l2-4.900M14 9.100l2 4.900 1.500-5.800M7 17.500c3 1.700 7 1.700 10 0',
		split: 'M12 20v-6M12 14C12 9 6 10 6 4M12 14c0-5 6-4 6-10M12 14V4',
		city: 'M4 20V11h4v9M8 20V5h5v15M13 20v-8h3v8M16 20v-5h4v5M10.500 8.500v0M10.500 12v0',
		badge: 'M7 5h10v15H7zM10 5V3.500h4V5M12 9a1.800 1.800 0 1 0 0 3.600A1.800 1.800 0 0 0 12 9zM9.500 17c.5-1.600 1.300-2.300 2.500-2.300s2 .7 2.500 2.300',
		clock: 'M12 5a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM12 8.500v4l2.500 1.500M10 3h4',
		worlds: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM3.500 15.500C2 19 8 18 14 14s8-8.500 6.500-9.500S14 6 9.500 9.500 4 14 3.500 15.500z'
	};
</script>

<span class={['bdg', { has }]} style:--u={b.color}>
	<svg viewBox="0 0 80 80" aria-hidden="true">
		<circle class="rail" cx="40" cy="40" r="36" /><circle class="done" cx="40" cy="40" r="36" pathLength="100" stroke-dasharray="{(at / b.goal) * 100} 100" transform="rotate(-90 40 40)" opacity={at ? 1 : 0} />
		<circle class="coin" cx="40" cy="40" r="29" />
		{#if b.mark[0] === '@'}<g transform="translate(20.500 20.500) scale(1.625)"><path d={ICON[b.mark.slice(1)]} /></g>{:else}<text x="40" y="41" font-size={b.mark.length > 3 ? 20 : b.mark.length > 2 ? 24 : 31}>{T(b.mark)}</text>{/if}
	</svg>
	{#if !bare}<b>{T(b.name)}</b><small>{T(b.text)}</small><em>{has ? T('Earned') : T('{n} of {all}', { n: at, all: b.goal })}</em>{/if}
</span>
