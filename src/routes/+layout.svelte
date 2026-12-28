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
	import { T, lang } from '#lib/lang.svelte.ts';
	import { nav } from '#lib/nav.svelte.ts';
	import { PACKS } from '#lib/packs.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { ALL, BADGES, earned, partsIn, seenIn } from '#lib/stats.ts';
	import { CHARACTERS, isSoon, plural, positionOf, type Order } from '#lib/titles.ts';
	import { UNIVERSES } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';
	import Drop from '#lib/components/Drop.svelte';
	import Face from '#lib/components/Face.svelte';
	import Filter from '#lib/components/Filter.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import Me from '#lib/components/Me.svelte';
	import Search from '#lib/components/Search.svelte';
	import Timeline from '#lib/components/Timeline.svelte';
	import Up from '#lib/components/Up.svelte';

	let { children } = $props();
	const onLine = $derived(page.route.id === '/');
	let visited = $state(false), line = $state<ReturnType<typeof Timeline>>(), search: ReturnType<typeof Search>, filter: ReturnType<typeof Filter>, me = $state<ReturnType<typeof Me>>(), sort = $state<ReturnType<typeof Drop>>();
	$effect(() => { if (onLine) visited = true; });
	$effect(() => { if (onLine) nav.follow(); });

	onMount(() => {
		clock.start(); progress.load(); view.load();
		/* The account can wait until the page stands: its code is larger than all the rest */
		if ('requestIdleCallback' in window) requestIdleCallback(() => account.resume(), { timeout: 2000 }); else setTimeout(() => account.resume(), 300);
	});

	/* A badge just earned here on this device: say so. When an account brings its progress along, one greeting for all of it. */
	let had: string[] | null = null, whose: string | null = null;
	$effect(() => {
		if (!progress.ready) return;
		void progress.units; void progress.ratings;
		const now = BADGES.filter(earned), fresh = now.filter((b) => !had?.includes(b.id));
		const quiet = progress.replaced; progress.replaced = false;
		if (had && !quiet && whose === progress.owner && fresh.length && fresh.length < 6) untrack(() => toast.show({ text: fresh.length > 1 ? T('{n} achievements unlocked', { n: fresh.length }) : T('Achievement unlocked: {name}', { name: T(fresh[0].name) }), action: T('Show'), run: () => { toast.hide(); goto('/progress/achievements'); } }));
		if (had && progress.owner && whose !== progress.owner && progress.total) { const n = now.length; untrack(() => toast.show({ text: T('Welcome back: {n} of {all} watched, {badges} unlocked', { n: progress.total, all: ALL(), badges: plural(n, 'achievement') }), action: T('Show'), run: () => { toast.hide(); goto('/progress/achievements'); } }, 12000)); }
		had = now.map((b) => b.id); whose = progress.owner;
	});

	/* What no longer fits the filter or the setting leaves the timeline a moment after it has been ticked, not under the finger. It can be brought back. */
	$effect(() => {
		if (!onLine || !view.ready || !progress.ready || !view.stale) return;
		void progress.total;
		const wait = setTimeout(() => {
			const now = new Set(view.now), gone = view.list.filter((t) => !now.has(t)); view.refresh();
			if (gone.length === 1 && progress.seen(gone[0]) && !toast.current) { const t = gone[0], units = [...t.units]; toast.show({ text: T('{name} is watched and off the timeline', { name: t.label }), action: T('Undo'), run: () => { progress.set(units, false); view.refresh(); toast.hide(); } }, 5000); }
		}, 1700);
		return () => clearTimeout(wait);
	});

	/** Search from everywhere: / or Ctrl+K, on a Mac \u2318K. While something is being typed, a / is only a /. */
	function keys(e: KeyboardEvent) {
		const k = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey, typing = (e.target as Element).closest?.('input:not([type=checkbox], [type=range]), textarea, select');
		if (!k && (e.key !== '/' || e.ctrlKey || e.metaKey || typing)) return;
		if (search.isOpen()) { if (k) { e.preventDefault(); search.close(); } return; }
		if (document.querySelector('dialog[open]')) return;
		e.preventDefault(); document.querySelector<HTMLElement>(':popover-open')?.hidePopover(); search.show();
	}
	let mac = $state(false); onMount(() => { mac = /Mac|iPhone|iPad/.test(navigator.platform); });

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
		const a = nav.from?.params?.id, b = nav.to?.params?.id, link = clicked; clicked = null; search?.close(); filter?.close(); me?.close(); sort?.close();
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
	/** Pages of this site behind the current one, for browsers that do not tell */
	let behind = 0;
	afterNavigate((nav) => {
		if (nav.type === 'popstate') behind = Math.max(0, behind + nav.delta); else if (nav.type !== 'enter') behind++;
		const a = nav.from?.params?.id, b = nav.to?.params?.id;
		if (inYou(nav.to)) { if (nav.type !== 'popstate' && !inYou(nav.from)) toYou = nav.from?.route.id === '/'; return; }
		if (inYou(nav.from) && nav.to?.route.id === '/') { cameFromLine = false; if (nav.type !== 'popstate' || line?.changed()) line?.restore(); return; }
		if (b) { cameFromLine = nav.type !== 'popstate' && nav.from?.route.id === '/'; return; }
		cameFromLine = false;
		if (!a || !line) return;
		if (nav.type !== 'popstate' || line.changed() || !line.isShown(a)) line.goTo(a);
		line.row(a)?.querySelector<HTMLElement>('.hit')?.focus({ preventScroll: true });
	});
	/** To the timeline: one step in history if we came straight from there */
	setContext('home', () => { if (toYou) history.back(); else goto('/'); });
	setContext('timeline', () => { if (cameFromLine) history.back(); else goto('/'); });
	/** To the page before this one, whichever it was. Someone who came in from outside gets the timeline instead of leaving the site. */
	setContext('back', () => { const own = (window as { navigation?: { canGoBack: boolean } }).navigation?.canGoBack ?? behind > 0; if (own) history.back(); else goto('/'); });

	const orders: [Order, string, string][] = [['story', 'Story', 'In the order it all happens'], ['release', 'Release', 'In the order it came out']];
	/** What can be watched already */
	const scope = $derived(view.scope.filter((t) => !isSoon(t)));
	const all = $derived(partsIn(scope));
	const chips = $derived([
		...(view.filters.status === 'all' ? [] : [{ text: T({ open: 'To watch', started: 'Started', seen: 'Watched' }[view.filters.status]), off: () => view.setStatus('all') }]),
		...view.filters.packs.map((p) => ({ text: T(PACKS.find((x) => x.id === p)?.name ?? p), off: () => view.toggle('packs', p) })),
		...view.filters.groups.map((g) => ({ text: T({ film: 'Films', series: 'Series|many', special: 'Shorts and specials' }[g]), off: () => view.toggle('groups', g) })),
		...view.filters.characters.map((c) => ({ text: CHARACTERS.find((x) => x.id === c)?.name ?? c, off: () => view.toggle('characters', c) })),
		...view.filters.universes.map((u) => ({ text: T(UNIVERSES[u].name), off: () => view.toggle('universes', u) })),
		...view.filters.phases.map((p) => ({ text: `Phase ${p}`, off: () => view.toggle('phases', p) }))
	]);
</script>

<svelte:head>
	<link rel="preload" href={text} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={display} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="canonical" href="{page.url.origin}{page.url.pathname}" />
	<link rel="alternate" type="text/plain" href="/llms.txt" title="The whole timeline as text" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="MCU Guide" />
	<meta property="og:url" content="{page.url.origin}{page.url.pathname}" />
	{#if PUBLIC_GOOGLE_SITE_VERIFICATION}<meta name="google-site-verification" content={PUBLIC_GOOGLE_SITE_VERIFICATION} />{/if}
	{#if PUBLIC_BING_SITE_VERIFICATION}<meta name="msvalidate.01" content={PUBLIC_BING_SITE_VERIFICATION} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
<svelte:window onclickcapture={(e) => (clicked = (e.target as Element).closest?.('a') ?? null)}
	onkeydown={keys} />

{#if onLine || visited}
	<div hidden={!onLine} class={{ filtered: view.active }}>
		<header id="bar" style:--away="{nav.away}px" style:--gone={nav.away / nav.room} style:--part={all ? seenIn(scope) / all : 0} onfocusin={() => nav.show()}>
			<div class="isle isle1">
				<h1><button id="home" aria-label="MCU Guide, {T('to the top')}" onclick={() => scrollTo({ top: 0, behavior: 'instant' })}><Logo /></button></h1>
				<button id="order" popovertarget="drop-order" aria-haspopup="dialog" aria-label="{T('Order')}: {T(progress.order === 'story' ? 'Story' : 'Release')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v15M3.500 15.500L7 19l3.500-3.500M17 20V5M13.500 8.500L17 5l3.500 3.500" /></svg>{T(progress.order === 'story' ? 'Story' : 'Release')}</button>
				<i class="edge"></i>
			</div>
			<a id="count" class="isle" href="/progress" aria-label="{T('{n} of {all}', { n: seenIn(scope), all })} {T('films and episodes watched')}">{#if all || !view.scope.length}<b>{seenIn(scope)}</b><span class="of">{T('of')}</span><span class="per">/</span>{all}<span class="of wide">{T('watched')}</span>{:else}<b>{view.scope.length}</b>&nbsp;{T('coming')}{/if}<i class="edge"></i></a>
			<div class="isle tools">
				<button class={['ico', { some: view.active }]} popovertarget="drop-filter" aria-haspopup="dialog" aria-label="{T('Filter')}{view.active ? `, ${T('{n} active', { n: view.active })}` : ''}" onpointerenter={() => filter.ready()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.500" /><circle cx="8" cy="17" r="2.500" /></svg></button>
				<button class="ico" aria-haspopup="dialog" aria-label={T('Search')} aria-keyshortcuts="/ Control+K Meta+K" title="{T('Search')} ({mac ? '⌘K' : T('Ctrl') + '+K'})" onclick={() => search.show()} onpointerenter={() => search.ready()}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg></button>
				<button class="ico me" popovertarget="drop-me" aria-haspopup="dialog" aria-label="{T('You')}, {T('{n} of {all} watched', { n: progress.total, all: ALL() })}"><Face size={32} /></button>
			</div>
		{#if view.active}<div id="active"><div>{#each chips as c (c.text)}<button aria-label={T('Remove filter {name}', { name: c.text })} onclick={c.off}>{c.text}<i></i></button>{/each}</div><p>{plural(view.now.length, 'title')}</p></div>{/if}
		</header>
		<Drop bind:this={sort} id="drop-order" label={T('Order')}>{#each orders as [o, n, text] (o)}<button aria-pressed={progress.order === o} onclick={() => { sort?.close(); progress.setOrder(o); }}><span><b>{T(n)}</b><small>{T(text)}</small></span></button>{/each}</Drop>
		<Me bind:this={me} />
		<Timeline bind:this={line} visible={onLine} />
	</div>
{/if}
{@render children()}

<Up where={onLine ? 'line' : page.params.id ? 'title' : 'page'} />
<Search bind:this={search!} />
<Filter bind:this={filter!} />
<div id="toast" role="status" class={{ up: !onLine }}>{#if toast.current}<p><span>{toast.current.text}</span>{#if toast.current.action}<button onclick={toast.current.run}>{toast.current.action}</button>{/if}</p>{/if}</div>
