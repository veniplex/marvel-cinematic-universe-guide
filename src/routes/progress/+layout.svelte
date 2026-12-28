<script lang="ts">
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import Face from '#lib/components/Face.svelte';
	import Faces from '#lib/components/Faces.svelte';
	import { T, lang } from '#lib/lang.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { ALL, BADGES, earned, hours, minutesLeft, minutesSeen } from '#lib/stats.ts';
	import { TITLES } from '#lib/titles.ts';

	let { children } = $props();
	const back = getContext<() => void>('home');
	const TABS = [['', 'Overview'], ['/achievements', 'Achievements'], ['/heroes', 'Heroes'], ['/diary', 'Diary'], ['/settings', 'Settings']];
	let faces: ReturnType<typeof Faces>;
</script>

<!-- Shows only what is on this device: nothing to find for search engines -->
<svelte:head><meta name="robots" content="noindex" /></svelte:head>
<main id="you">
	<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>{T('Timeline')}</a></nav>
	<header class="me1">
		<button class="pic1" aria-label={T('Choose your picture')} onclick={() => faces.show()}><Face size={150} /><svg class="pen" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l.8-3.800L15.500 5.500l3 3L8.800 18.200z" /></svg></button>
		<div>
			<p class="total"><b>{progress.total}</b> {T('of {all} films and episodes', { all: ALL() })}</p>
			<div class="tube" style:--part={progress.total / ALL()}></div>
			<p class="three"><span><b>{hours(minutesSeen(TITLES))}</b> {T('watched')}</span><span><b>{hours(minutesLeft(TITLES))}</b> {T('to go')}</span><span><b>{BADGES.filter(earned).length}</b> {T('of {all} achievements', { all: BADGES.length })}</span></p>
		</div>
	</header>
	<nav class="subs" aria-label={T('Your pages')} {@attach (row: HTMLElement) => { void page.url.pathname; void lang.now; const on = row.querySelector<HTMLElement>('[aria-current]'); if (on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }}>{#each TABS as [to, name] (to)}<a href="/progress{to}" data-sveltekit-replacestate aria-current={page.url.pathname.replace(/\/$/, '') === '/progress' + to ? 'page' : undefined}>{T(name)}</a>{/each}</nav>
	{#key page.route.id}<div class="sub">{@render children()}</div>{/key}
</main>
<Faces bind:this={faces!} />
