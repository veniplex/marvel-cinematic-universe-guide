<script lang="ts">
	import '@fontsource-variable/sofia-sans/wght.css';
	import '@fontsource-variable/sofia-sans-extra-condensed/wght.css';
	import text from '@fontsource-variable/sofia-sans/files/sofia-sans-latin-wght-normal.woff2?url';
	import display from '@fontsource-variable/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-wght-normal.woff2?url';
	import '../app.css';
	import { afterNavigate, onNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { PUBLIC_BING_SITE_VERIFICATION, PUBLIC_GOOGLE_SITE_VERIFICATION } from '$app/env/public';
	import { onMount, setContext, untrack } from 'svelte';
	import { account } from '#lib/account.svelte.ts';
	import { toast } from '#lib/actions.svelte.ts';
	import { clock } from '#lib/clock.svelte.ts';
	import { PACKS } from '#lib/packs.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { ALL, BADGES, earned, hours, minutesLeft, seenIn } from '#lib/stats.ts';
	import { CHARACTERS, isSoon, plural, positionOf, type Order } from '#lib/titles.ts';
	import { UNIVERSES } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';
	import Face from '#lib/components/Face.svelte';
	import Filter from '#lib/components/Filter.svelte';
	import Search from '#lib/components/Search.svelte';
	import Timeline from '#lib/components/Timeline.svelte';

	let { children } = $props();
	const onLine = $derived(page.route.id === '/');
	let visited = $state(false), line = $state<ReturnType<typeof Timeline>>(), search: ReturnType<typeof Search>, filter: ReturnType<typeof Filter>;
	$effect(() => { if (onLine) visited = true; });
	/** How far the header has shrunk to the progress bar and the buttons beside it: 0 at the very top, 1 after a short way down */
	let small = $state(0);
	const shrink = () => { if (onLine) small = Math.max(0, Math.min(1, scrollY / 64)); };
	$effect(() => { if (onLine) shrink(); });

	onMount(() => { clock.start(); progress.load(); view.load(); account.resume(); });

	/* A badge just earned here on this device: say so. When an account brings its progress along, one greeting for all of it. */
	let had: string[] | null = null, whose: string | null = null;
	$effect(() => {
		if (!progress.ready) return;
		void progress.units; void progress.ratings;
		const now = BADGES.filter(earned), fresh = now.filter((b) => !had?.includes(b.id));
		const quiet = progress.replaced; progress.replaced = false;
		if (had && !quiet && whose === progress.owner && fresh.length && fresh.length < 6) untrack(() => toast.show({ text: fresh.length > 1 ? `${fresh.length} achievements unlocked` : `Achievement unlocked: ${fresh[0].name}`, action: 'Show', run: () => { toast.hide(); goto('/progress/achievements'); } }));
		if (had && progress.owner && whose !== progress.owner && progress.total) { const n = now.length; untrack(() => toast.show({ text: `Welcome back: ${plural(progress.total, 'title')} watched, ${plural(n, 'achievement')} unlocked`, action: 'Show', run: () => { toast.hide(); goto('/progress/achievements'); } }, 12000)); }
		had = now.map((b) => b.id); whose = progress.owner;
	});

	/* ---- Opening a title: its card grows into the page and shrinks back into its place ---- */
	let clicked: HTMLElement | null = null, cameFromLine = false, toYou = false;
	const inYou = (n: { route: { id: string | null } } | null | undefined) => !!n?.route.id?.startsWith('/progress');
	const find = (q: string) => document.querySelector<HTMLElement>(q);
	type Named = [HTMLElement | null | undefined, string][];
	const name = (l: Named, on: boolean) => l.forEach(([e, n]) => { if (e) e.style.viewTransitionName = on ? n : ''; });
	const controls = (): Named => [[find('.top'), 'top'], [find('.act'), 'act']];
	/** The picture a card grows into: the poster beside the text on wide screens, or else the background */
	const picture = () => { const c = find('#page .cover.art'); return c?.offsetParent ? c : find('#page .bg'); };
	const inPage = (): Named => [[find('#page'), 'card'], [picture(), 'art'], [find('#page .in'), 'text'], ...controls()];
	const inLine = (id: string): Named => { const r = line?.isShown(id) ? line.row(id) : null; return [[r?.querySelector<HTMLElement>('.card'), 'card'], [r?.querySelector<HTMLElement>('.pic'), 'art']]; };

	onNavigate((nav) => {
		const a = nav.from?.params?.id, b = nav.to?.params?.id, link = clicked; clicked = null; search?.close(); filter?.close();
		if (!document.startViewTransition || document.hidden || a === b || inYou(nav.to) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let kind: string, before: () => Named, after: () => Named;
		if (b && !a) { kind = 'in'; before = () => inLine(b); after = inPage; }
		else if (a && b) {
			if (link?.closest('.cuts')) { kind = 'swap'; before = () => [[link.querySelector('span'), 'art']]; after = () => [[picture(), 'art'], [find('#page .in'), 'text'], ...controls()]; }
			else { kind = positionOf(progress.order, b) > positionOf(progress.order, a) ? 'later' : 'earlier'; before = after = () => [[find('.sheet'), 'side'], ...controls()]; }
		} else if (a) { kind = 'out'; before = inPage; after = () => inLine(a); }
		else return;
		return new Promise<void>((resolve) => {
			const old = before(); name(old, true); document.documentElement.dataset.move = kind; let now: Named = [];
			const v = document.startViewTransition(async () => { name(old, false); resolve(); await nav.complete.catch(() => {}); now = after(); name(now, true); });
			v.ready.catch(() => {}); v.finished.catch(() => {}).finally(() => { name(now, false); delete document.documentElement.dataset.move; });
		});
	});
	afterNavigate((nav) => {
		const a = nav.from?.params?.id, b = nav.to?.params?.id;
		if (inYou(nav.to)) { if (nav.type !== 'popstate' && !inYou(nav.from)) toYou = nav.from?.route.id === '/'; return; }
		if (inYou(nav.from) && nav.to?.route.id === '/') { cameFromLine = false; if (nav.type !== 'popstate') line?.restore(); return; }
		if (b) { if (!a && nav.type !== 'popstate' && nav.type !== 'enter') cameFromLine = true; return; }
		const back = cameFromLine; cameFromLine = false;
		if (!a || !line) return;
		if (nav.type !== 'popstate' || !back || !line.isShown(a)) line.goTo(a);
		line.row(a)?.querySelector<HTMLElement>('.hit')?.focus({ preventScroll: true });
	});
	/** Back to the timeline: one step in history if we came from there, whatever was opened in between */
	setContext('home', () => { if (toYou) history.back(); else goto('/'); });
	setContext('back', () => { if (cameFromLine) history.back(); else goto('/'); });

	const orders: [Order, string][] = [['story', 'Story'], ['release', 'Release']];
	/** What can be watched already */
	const scope = $derived(view.scope.filter((t) => !isSoon(t)));
	const part = $derived((progress.total / ALL()) * 100);
	const chips = $derived([
		...(view.filters.status === 'all' ? [] : [{ text: { open: 'To watch', started: 'Started', seen: 'Watched' }[view.filters.status], off: () => view.setStatus('all') }]),
		...view.filters.packs.map((p) => ({ text: PACKS.find((x) => x.id === p)?.name ?? p, off: () => view.toggle('packs', p) })),
		...view.filters.groups.map((g) => ({ text: { film: 'Films', series: 'Series', special: 'Shorts and specials' }[g], off: () => view.toggle('groups', g) })),
		...view.filters.characters.map((c) => ({ text: CHARACTERS.find((x) => x.id === c)?.name ?? c, off: () => view.toggle('characters', c) })),
		...view.filters.universes.map((u) => ({ text: UNIVERSES[u].name, off: () => view.toggle('universes', u) })),
		...view.filters.phases.map((p) => ({ text: `Phase ${p}`, off: () => view.toggle('phases', p) }))
	]);
</script>

<svelte:head>
	<link rel="preload" href={text} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={display} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="canonical" href="{page.url.origin}{page.url.pathname}" />
	<link rel="alternate" type="text/plain" href="/llms.txt" title="The whole timeline as text" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="MCU Timeline" />
	<meta property="og:url" content="{page.url.origin}{page.url.pathname}" />
	{#if PUBLIC_GOOGLE_SITE_VERIFICATION}<meta name="google-site-verification" content={PUBLIC_GOOGLE_SITE_VERIFICATION} />{/if}
	{#if PUBLIC_BING_SITE_VERIFICATION}<meta name="msvalidate.01" content={PUBLIC_BING_SITE_VERIFICATION} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
<svelte:window onscroll={shrink} onclickcapture={(e) => (clicked = (e.target as Element).closest?.('a') ?? null)}
	onkeydown={(e) => { if (onLine && (e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !document.querySelector('dialog[open]')) { e.preventDefault(); search.show(); } }} />

{#if onLine || visited}
	<div hidden={!onLine} class={{ filtered: view.active }}>
		<header id="bar" style:--s={small}>
			<h1 inert={small === 1}><button id="home" aria-label="MCU Timeline, to the top" onclick={() => scrollTo({ top: 0, behavior: 'instant' })}><b>MCU</b><span>Timeline</span></button></h1>
			<div id="order" role="radiogroup" aria-label="Order" inert={small === 1}>
				{#each orders as [o, n] (o)}<label><input type="radio" name="order" value={o} checked={progress.order === o} onchange={() => progress.setOrder(o)} /><span>{n}</span></label>{/each}
			</div>
			<div class="tools">
			<button class={['ico', { some: view.active }]} aria-label="Filter{view.active ? `, ${view.active} active` : ''}" onclick={() => filter.show()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.500" /><circle cx="8" cy="17" r="2.500" /></svg></button>
			<button class="ico" aria-label="Find a title" onclick={() => search.show()}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg></button>
			<a class="ico me" href="/progress" aria-label="Your progress, {progress.total} of {ALL()} watched">
				<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="ring" cx="20" cy="20" r="17" /><circle class="ring on" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="{part} 100" transform="rotate(-90 20 20)" opacity={part ? 1 : 0} /></svg>
				<Face size={28} />
			</a>
			</div>
		<a id="count" href="/progress" aria-label="{seenIn(scope)} of {scope.length} watched"><i style:--part={scope.length ? seenIn(scope) / scope.length : 0}></i><span>{#if scope.length || !view.scope.length}<b>{seenIn(scope)}</b> of {scope.length}<em>&nbsp;watched, {hours(minutesLeft(scope))} to go</em>{:else}<b>{view.scope.length}</b> coming{/if}</span></a>
		{#if view.active}<div id="active"><div>{#each chips as c (c.text)}<button aria-label="Remove filter {c.text}" onclick={c.off}>{c.text}<i></i></button>{/each}</div><p>{plural(view.now.length, 'title')}</p></div>{/if}
		</header>
		<Timeline bind:this={line} visible={onLine} />
	</div>
{/if}
{@render children()}

<Search bind:this={search!} />
<Filter bind:this={filter!} />
<div id="toast" role="status" class={{ up: !onLine }}>{#if toast.current}<p><span>{toast.current.text}</span>{#if toast.current.action}<button onclick={toast.current.run}>{toast.current.action}</button>{/if}</p>{/if}</div>
