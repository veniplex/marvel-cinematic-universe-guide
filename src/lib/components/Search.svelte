<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from '../actions.svelte.ts';
	import { T, lang } from '../lang.svelte.ts';
	import { nav } from '../nav.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { heroPic, soft, warm } from '../soft.ts';
	import { CHARACTERS, ORDERS, day, duration, get, isSoon, named, plain, plural, search, worldName, yearText, type Character, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Hero from './Hero.svelte';
	import Poster from './Poster.svelte';
	import Rail from './Rail.svelte';

	/** A window in the middle of the screen, from every page. The keys for it are in the layout. */
	let box: HTMLDialogElement, input: HTMLInputElement, list: HTMLElement, q = $state(''), open = $state(false), openOnly = $state(false);
	type Entry = [string, number, number, string];
	let episodes = $state.raw<Entry[]>([]), local = $state.raw<Record<string, string>>({});
	const names = import.meta.glob<Record<string, string>>('../data/episodes-*.json', { import: 'default' });
	const nameOf = ([id, s, n, name]: Entry) => local[`${id} ${s}.${n}`] ?? name;
	export function show() { if (box.open) return; box.showModal(); nav.hold('find', true); q = ''; openOnly = false; open = true; list.scrollTop = 0; input.focus(); if (!episodes.length) import('../data/episodes.json').then((m) => (episodes = m.default as Entry[])).catch(() => {}); (names[`../data/episodes-${lang.now}.json`]?.() ?? Promise.resolve({})).then((m) => (local = m)).catch(() => {}); }
	/** Before it opens: the pictures at its top */
	export const ready = () => warm([...(view.next?.still ? [{ src: `/img/still/${view.next.id}-640.avif` }] : []), ...CHARACTERS.slice(0, 5).map(heroPic)]);
	export const close = () => { if (box?.open) box.close(); };
	export const isOpen = () => box.open;

	const words = $derived(plain(q).split(' ').filter(Boolean)), asked = $derived(words.length > 0);
	const found = $derived(open && asked ? search(q, progress.order).filter((t) => !openOnly || !progress.seen(t)) : []);
	const people = $derived(open && asked ? CHARACTERS.filter((c) => named(c.name, q)).slice(0, 8) : []);
	const parts = $derived(open && q.trim().length > 2 ? episodes.filter((e) => named(e[3], q) || named(nameOf(e), q)).map((e): Entry => [e[0], e[1], e[2], nameOf(e)]).slice(0, 12) : []);
	/* Before anything is typed */
	const ahead = $derived(open && !asked ? ORDERS[progress.order].filter(isSoon) : []), begun = $derived(open && !asked ? ORDERS[progress.order].filter((t) => progress.count(t) && !progress.seen(t)) : []);
	const lately = $derived(open && !asked ? ORDERS.story.filter(progress.seen).sort((a, b) => progress.seenAt(b) - progress.seenAt(a)).slice(0, 12) : []);
	const sub = (t: Title) => [isSoon(t) ? (t.date ? T('Out {date}', { date: day(t.date) }) : T('Not out yet')) : t.date?.slice(0, 4), t.seasons ? plural(t.units.length, 'episode') : t.min && duration(t.min)].filter(Boolean).join(', ');
	function meet(c: Character) { close(); view.only({ characters: [c.id] }); goto('/'); scrollTo({ top: 0, behavior: 'instant' }); }
	/** The part of the name that was typed */
	const mark = (name: string): [string, string, string] => { const i = q.trim() ? name.toLowerCase().indexOf(q.trim().toLowerCase()) : -1; return i < 0 ? [name, '', ''] : [name.slice(0, i), name.slice(i, i + q.trim().length), name.slice(i + q.trim().length)]; };
	function keys(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		const all = [...list.querySelectorAll<HTMLElement>('a, .hero')].filter((x) => x.offsetParent), i = all.indexOf(document.activeElement as HTMLElement), to = i + (e.key === 'ArrowDown' ? 1 : -1);
		e.preventDefault(); if (to < 0) input.focus(); else all[Math.min(to, all.length - 1)]?.focus();
	}
</script>

{#snippet name(text: string)}{const [a, b, c] = $derived(mark(text))}{a}{#if b}<mark>{b}</mark>{/if}{c}{/snippet}
{#snippet row(t: Title)}
	<li style:--u={UNIVERSES[t.universes[0]].color}><a href="/{t.id}"><span class="mini"><Poster {t} sizes="60px" /></span><span><b>{@render name(t.name)}{#if t.season}<em>{T('Season {n}', { n: t.season })}</em>{/if}</b><small>{sub(t)}</small><small class="w">{worldName(t, t.universes[0])}</small></span></a>
		{#if !isSoon(t)}<button class="tk" aria-pressed={progress.seen(t)} aria-label={T('{name} watched', { name: t.label })} onclick={() => tick(t)}><Check /></button>{/if}</li>
{/snippet}
{#snippet card(t: Title)}<a class="pc" href="/{t.id}" style:--u={UNIVERSES[t.universes[0]].color}><span><Poster {t} sizes="110px" /></span><b>{t.short}</b><small>{isSoon(t) ? (t.date ? day(t.date) : T('No date yet')) : progress.seen(t) ? T('Watched') : progress.count(t) ? T('{n} of {all}', { n: progress.count(t), all: t.units.length }) : yearText(t, 'release')}</small></a>{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<dialog id="find" aria-label={T('Search')} bind:this={box} closedby="any" onkeydown={keys} onclick={(e) => { if (e.target === box) close(); }} onclose={() => { open = false; nav.hold('find', false); }}>
	<form onsubmit={(e) => { e.preventDefault(); (list.querySelector('.top1, a') as HTMLElement | null)?.click(); }}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
		<!-- svelte-ignore a11y_autofocus -->
		<input autofocus bind:this={input} bind:value={q} oninput={() => (list.scrollTop = 0)} type="search" placeholder={T('Title, hero, episode or year')} aria-label={T('Title, hero, episode or year')} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" />
		<button type="button" class="shut" aria-label={T('Close')} onclick={close}></button>
	</form>
	<div class="hits" bind:this={list}>
		{#if open && !asked}
			{#if view.next}{const t = $derived(view.next)}
				<a class="top1" href="/{t.id}">{#if t.still}<img src="/img/still/{t.id}-640.avif" alt="" {@attach soft} style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} />{/if}<span><small>{T('Next up')}</small><b>{t.name}</b><small>{[t.season && T('Season {n}', { n: t.season }), sub(t)].filter(Boolean).join(', ')}</small></span></a>
			{/if}
			<h3>{T('Heroes and villains')}</h3>
			<Rail label={T('Characters')}>{#each CHARACTERS.slice(0, 20) as c (c.id)}<button class="hero" onclick={() => meet(c)}><Hero {c} /></button>{/each}</Rail>
			{#if begun.length}<h3>{T('Started')}</h3><Rail label={T('Started')}>{#each begun as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
			{#if ahead.length}<h3>{T('Coming titles')}</h3><Rail label={T('Coming titles')}>{#each ahead as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
			{#if lately.length}<h3>{T('Watched lately')}</h3><Rail label={T('Watched lately')}>{#each lately as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
		{:else if open}
			{#if people.length}<h3>{T('Heroes and villains')}</h3><Rail label={T('Characters')}>{#each people as c (c.id)}<button class="hero" onclick={() => meet(c)}><Hero {c} /></button>{/each}</Rail>{/if}
			{#if found.length || openOnly}<div class="h"><h3>{T('Titles')}<small role="status">{found.length}</small></h3><button class="pill" aria-pressed={openOnly} onclick={() => (openOnly = !openOnly)}>{T('Not watched yet')}</button></div>{/if}
			<ul>{#each found as t (t.id)}{@render row(t)}{/each}</ul>
			{#if parts.length}<h3>{T('Episodes')}</h3><ul>{#each parts as [id, s, n, title] (id + s + '-' + n)}{const t = $derived(get(id))}<li style:--u={UNIVERSES[t.universes[0]].color}><a href="/{id}#e{s}-{n}"><span class="mini"><Poster {t} sizes="60px" /></span><span><b>{@render name(title)}</b><small>{t.name}, {T('season {s}, episode {n}', { s, n })}</small></span></a></li>{/each}</ul>{/if}
			{#if !found.length && !people.length && !parts.length}<p class="none">{T(openOnly ? 'Nothing left to watch here.' : 'Nothing found for “{q}”.', { q })}</p>{/if}
		{/if}
	</div>
</dialog>
