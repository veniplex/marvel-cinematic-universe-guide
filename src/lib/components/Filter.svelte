<script lang="ts">
	import { PACKS } from '../packs.ts';
	import { progress } from '../progress.svelte.ts';
	import { hours, minutesLeft } from '../stats.ts';
	import { CHARACTERS, PHASE_COLOR, SAGAS, isSoon, plural, type Group } from '../titles.ts';
	import { STRANDS, UNIVERSES, type Universe } from '../universes.ts';
	import { view, type Status } from '../view.svelte.ts';
	import Hero from './Hero.svelte';
	import Rail from './Rail.svelte';

	/** Beside the timeline on wide screens, so every choice shows at once what it does. A sheet from below on phones. */
	let dialog: HTMLDialogElement, q = $state(''), all = $state(false), open = $state(false), side = $state(false);
	export function show() { if (open) return close(); q = ''; all = false; open = true; side = matchMedia('(min-width: 900px)').matches; if (side) dialog.show(); else dialog.showModal(); }
	export function close() { if (dialog?.open) dialog.close(); }
	const statuses: [Status, string][] = [['all', 'All'], ['open', 'To watch'], ['started', 'Started'], ['seen', 'Watched']];
	const groups: [Group, string, string][] = [['film', 'Films', 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4'], ['series', 'Series', 'M3.500 7h17v12h-17zM8 3l4 4 4-4'], ['special', 'Shorts, specials', 'M13 3L5.500 13.500H11L10 21l8-11h-5.500z']];
	const universes: Universe[] = ['mcu', ...STRANDS.map((s) => s.universe)];
	const f = $derived(view.filters);
	/* The chosen ones first, as they were when it opened */
	let first = $state<string[]>([]); $effect(() => { if (open) first = [...view.filters.characters]; });
	const people = $derived.by(() => { const w = q.trim().toLowerCase(); return w ? CHARACTERS.filter((c) => c.name.toLowerCase().includes(w)) : [...CHARACTERS].sort((a, b) => +first.includes(b.id) - +first.includes(a.id)); });
	const soon = $derived(view.now.filter(isSoon).length);
	const n = (change: Parameters<typeof view.count>[0]) => (open ? view.count(change) : 0);
</script>

<svelte:window onkeydown={(e) => { if (open && e.key === 'Escape') close(); }} />
<dialog class="filter" aria-labelledby="filter-title" bind:this={dialog} closedby={side ? 'closerequest' : 'any'} onclose={() => (open = false)}>
	<header><h2 id="filter-title">Filter</h2>{#if view.active}<button class="plain" onclick={() => view.clear()}>Clear all</button>{/if}<button class="shut" aria-label="Close" onclick={close}></button></header>
	{#if open}
		<div class="body">
			<div class="seg" role="group" aria-label="Order"><button aria-pressed={progress.order === 'story'} onclick={() => progress.setOrder('story')}>Story order</button><button aria-pressed={progress.order === 'release'} onclick={() => progress.setOrder('release')}>Release order</button></div>
			<div class="seg" role="group" aria-label="Progress">{#each statuses as [s, name] (s)}<button aria-pressed={f.status === s} onclick={() => view.setStatus(s)}>{name}<small>{n({ status: s })}</small></button>{/each}</div>

			<h3>Quick picks</h3>
			<div class="packs">{#each PACKS as p (p.id)}{const m = $derived(n({ packs: [p.id] }))}<button aria-pressed={f.packs.includes(p.id)} class={{ zero: !m }} onclick={() => view.toggle('packs', p.id)}><img src="/img/still/{p.still}-640.avif" alt="" loading="lazy" decoding="async" /><span><b>{p.name}</b><small>{p.text}</small></span><em>{m}</em></button>{/each}</div>

			<div class="h"><h3>Heroes and villains</h3><input type="search" placeholder="Name" aria-label="Find a character" bind:value={q} autocomplete="off" spellcheck="false" /></div>
			{#snippet person(c: (typeof CHARACTERS)[number])}{const m = $derived(n({ characters: [c.id] }))}<button class={['hero', { zero: !m }]} aria-pressed={f.characters.includes(c.id)} aria-label="{c.name}, {plural(m, 'title')}" onclick={() => view.toggle('characters', c.id)}><Hero {c} /></button>{/snippet}
			{#if !people.length}<p class="none">No character called “{q}”.</p>
			{:else if all || q}<div class="wall">{#each people as c (c.id)}{@render person(c)}{/each}</div>
			{:else}<Rail label="Characters">{#each people.slice(0, 24) as c (c.id)}{@render person(c)}{/each}</Rail>{/if}
			{#if !q}<button class="plain" onclick={() => (all = !all)}>{all ? 'Show fewer' : `Show all ${CHARACTERS.length}`}</button>{/if}

			<h3>Type</h3>
			<div class="kinds">{#each groups as [g, name, icon] (g)}{const m = $derived(n({ groups: [g] }))}<button aria-pressed={f.groups.includes(g)} class={{ zero: !m }} onclick={() => view.toggle('groups', g)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg><b>{name}</b><small>{m}</small></button>{/each}</div>

			<h3>Universe</h3>
			<div class="lines">{#each universes as u (u)}{const m = $derived(n({ universes: [u] }))}<button aria-pressed={f.universes.includes(u)} class={{ zero: !m }} style:--u={UNIVERSES[u].color} onclick={() => view.toggle('universes', u)}><i></i><b>{UNIVERSES[u].name}</b><small>{m}</small></button>{/each}</div>

			<h3>Phase</h3>
			<div class="stages">{#each SAGAS as s (s.name)}<div role="group" aria-label={s.name}><p>{s.name}</p><div>{#each s.phases as p (p)}{const m = $derived(n({ phases: [p] }))}<button aria-pressed={f.phases.includes(p)} class={{ zero: !m }} aria-label="Phase {p}, {m} titles" style:--u={PHASE_COLOR[p]} onclick={() => view.toggle('phases', p)}><b>{p}</b><small>{m}</small></button>{/each}</div></div>{/each}</div>
		</div>
	{/if}
	<footer><p><b>{view.now.length}</b> {view.now.length === 1 ? 'title' : 'titles'}<small>{!view.now.length ? 'Take one of the filters away' : [minutesLeft(view.now) >= 1 ? `${hours(minutesLeft(view.now))} still to watch` : soon < view.now.length && 'All watched', soon && `${soon} not out yet`].filter(Boolean).join(', ')}</small></p><button class="go" disabled={!view.now.length} onclick={() => { close(); scrollTo({ top: 0, behavior: 'instant' }); }}>Show</button></footer>
</dialog>
