<script lang="ts">
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import { account } from '#lib/account.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { ALL, BADGES, earned, hours, minutesLeft, minutesSeen } from '#lib/stats.ts';
	import { CHARACTERS, TITLES } from '#lib/titles.ts';
	import { view } from '#lib/view.svelte.ts';

	let { children } = $props();
	const back = getContext<() => void>('home');
	const TABS = [['', 'Overview'], ['/badges', 'Badges'], ['/heroes', 'Heroes'], ['/diary', 'Diary'], ['/settings', 'Settings']];
	const hero = $derived(CHARACTERS.find((c) => c.id === view.settings.hero));
</script>

<!-- Shows only what is on this device: nothing to find for search engines -->
<svelte:head><meta name="robots" content="noindex" /></svelte:head>
<main id="you">
	<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>Timeline</a></nav>
	<header class="me1">
		<a class="pic1" href="/progress/settings#hero" data-sveltekit-replacestate aria-label="Choose your hero">{#if hero}<img src="/img/hero/{hero.id}.avif" alt="" width="320" height="400" />{:else if account.user?.photo}<img src={account.user.photo} alt="" referrerpolicy="no-referrer" />{:else}<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="4" /><path d="M4 20.500c1.300-4 4.300-6 8-6s6.700 2 8 6" /></svg>{/if}</a>
		<div>
			<p class="total"><b>{progress.total}</b> of {ALL()} watched</p>
			<div class="tube" style:--part={progress.total / ALL()}></div>
			<p class="three"><span><b>{hours(minutesSeen(TITLES))}</b> watched</span><span><b>{hours(minutesLeft(TITLES))}</b> to go</span><span><b>{BADGES.filter(earned).length}</b> of {BADGES.length} badges</span></p>
		</div>
	</header>
	<nav class="subs" aria-label="Your pages">{#each TABS as [to, name] (to)}<a href="/progress{to}" data-sveltekit-replacestate aria-current={page.url.pathname.replace(/\/$/, '') === '/progress' + to ? 'page' : undefined}>{name}</a>{/each}</nav>
	{#key page.route.id}<div class="sub">{@render children()}</div>{/key}
</main>
