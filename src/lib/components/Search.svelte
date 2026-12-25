<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from '../actions.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { CHARACTERS, ORDERS, day, duration, get, isSoon, plain, plural, search, yearText, type Character, type Title } from '../titles.ts';
	import { UNIVERSES } from '../universes.ts';
	import { view } from '../view.svelte.ts';
	import Check from './Check.svelte';
	import Hero from './Hero.svelte';
	import Poster from './Poster.svelte';
	import Rail from './Rail.svelte';

	let dialog: HTMLDialogElement, input: HTMLInputElement, list: HTMLElement, q = $state(''), open = $state(false), openOnly = $state(false);
	type Entry = [string, number, number, string];
	let episodes = $state.raw<Entry[]>([]);
	export function show() { q = ''; open = true; dialog.showModal(); input.focus(); list.scrollTop = 0; if (!episodes.length) import('../data/episodes.json').then((m) => (episodes = m.default as Entry[])).catch(() => {}); }
	export function close() { if (dialog?.open) dialog.close(); }

	const words = $derived(plain(q).split(' ').filter(Boolean)), asked = $derived(words.length > 0);
	const found = $derived(open && asked ? search(q, progress.order).filter((t) => !openOnly || !progress.seen(t)) : []);
	const starts = (name: string) => { const n = ' ' + plain(name); return words.every((w) => n.includes(' ' + w)); };
	const people = $derived(open && asked ? CHARACTERS.filter((c) => starts(c.name)).slice(0, 8) : []);
	const parts = $derived(open && q.trim().length > 2 ? episodes.filter(([, , , name]) => starts(name)).slice(0, 12) : []);
	/* Before anything is typed */
	const ahead = $derived(open && !asked ? ORDERS.story.filter(isSoon) : []), begun = $derived(open && !asked ? view.list.filter((t) => progress.count(t) && !progress.seen(t)) : []);
	const lately = $derived(open && !asked ? ORDERS.story.filter(progress.seen).sort((a, b) => progress.seenAt(b) - progress.seenAt(a)).slice(0, 12) : []);
	const sub = (t: Title) => [isSoon(t) ? `Out ${day(t.date) || 'later'}` : t.date?.slice(0, 4), t.seasons ? plural(t.units.length, 'episode') : t.min && duration(t.min)].filter(Boolean).join(', ');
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
	<li style:--u={UNIVERSES[t.universes[0]].color}><a href="/{t.id}"><span class={['mini', { name: t.id === 'the-daily-bugle' }]}>{#if t.id !== 'the-daily-bugle'}<Poster {t} sizes="60px" />{/if}</span><span><b>{@render name(t.name)}{#if t.season}<em>Season {t.season}</em>{/if}</b><small>{sub(t)}</small><small class="w">{UNIVERSES[t.universes[0]].name}</small></span></a>
		{#if !isSoon(t)}<button class="tk" aria-pressed={progress.seen(t)} aria-label="{t.label} watched" onclick={() => tick(t)}><Check /></button>{/if}</li>
{/snippet}
{#snippet card(t: Title)}<a class="pc" href="/{t.id}" style:--u={UNIVERSES[t.universes[0]].color}><span class={{ name: t.id === 'the-daily-bugle' }}><Poster {t} sizes="110px" /></span><b>{t.short}</b><small>{isSoon(t) ? (t.date ? day(t.date) : 'No date yet') : progress.seen(t) ? 'Watched' : progress.count(t) ? `${progress.count(t)} of ${t.units.length}` : yearText(t, 'release')}</small></a>{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog class="find" aria-label="Search" bind:this={dialog} closedby="any" onclose={() => (open = false)} onkeydown={keys}>
	<form onsubmit={(e) => { e.preventDefault(); (list.querySelector('.top1, a') as HTMLElement | null)?.click(); }}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
		<input bind:this={input} bind:value={q} oninput={() => (list.scrollTop = 0)} type="search" placeholder="Title, hero, episode or year" aria-label="Title, hero, episode or year" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" />
		<button type="button" class="shut" aria-label="Close" onclick={close}></button>
	</form>
	<div class="hits" bind:this={list}>
		{#if open && !asked}
			{#if view.next}{const t = $derived(view.next)}
				<a class="top1" href="/{t.id}">{#if t.still}<img src="/img/still/{t.id}-640.avif" alt="" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} />{/if}<span><small>Next up</small><b>{t.name}</b><small>{[t.season && `Season ${t.season}`, sub(t)].filter(Boolean).join(', ')}</small></span></a>
			{/if}
			<h3>Heroes and villains</h3>
			<Rail label="Characters">{#each CHARACTERS.slice(0, 20) as c (c.id)}<button class="hero" onclick={() => meet(c)}><Hero {c} /></button>{/each}</Rail>
			{#if begun.length}<h3>Started</h3><Rail label="Started">{#each begun as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
			{#if ahead.length}<h3>Coming</h3><Rail label="Coming">{#each ahead as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
			{#if lately.length}<h3>Watched lately</h3><Rail label="Watched lately">{#each lately as t (t.id)}{@render card(t)}{/each}</Rail>{/if}
		{:else if open}
			{#if people.length}<h3>Heroes and villains</h3><Rail label="Characters">{#each people as c (c.id)}<button class="hero" onclick={() => meet(c)}><Hero {c} /></button>{/each}</Rail>{/if}
			{#if found.length || openOnly}<div class="h"><h3>Titles<small role="status">{found.length}</small></h3><button class="pill" aria-pressed={openOnly} onclick={() => (openOnly = !openOnly)}>Not watched yet</button></div>{/if}
			<ul>{#each found as t (t.id)}{@render row(t)}{/each}</ul>
			{#if parts.length}<h3>Episodes</h3><ul>{#each parts as [id, s, n, title] (id + s + '-' + n)}{const t = $derived(get(id))}<li style:--u={UNIVERSES[t.universes[0]].color}><a href="/{id}#e{s}-{n}"><span class="mini"><Poster {t} sizes="60px" /></span><span><b>{@render name(title)}</b><small>{t.name}, season {s}, episode {n}</small></span></a></li>{/each}</ul>{/if}
			{#if !found.length && !people.length && !parts.length}<p class="none">{openOnly ? 'Nothing left to watch here.' : `Nothing found for \u201c${q}\u201d.`}</p>{/if}
		{/if}
	</div>
</dialog>
