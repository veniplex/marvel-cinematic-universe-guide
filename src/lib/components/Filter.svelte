<script lang="ts">
	import { T } from '../lang.svelte.ts';
	import { PACKS } from '../packs.ts';
	import { heroPic, soft, warm } from '../soft.ts';
	import { hours, minutesLeft } from '../stats.ts';
	import { CHARACTERS, PHASE_COLOR, SAGAS, isSoon, named, plural, type Group } from '../titles.ts';
	import { STRANDS, UNIVERSES, type Universe } from '../universes.ts';
	import { view, type Status } from '../view.svelte.ts';
	import Drop from './Drop.svelte';
	import Hero from './Hero.svelte';
	import Rail from './Rail.svelte';

	/** Hangs below the header. Every choice shows at once on the timeline what it does. */
	let drop: Drop, q = $state(''), all = $state(false), open = $state(false);
	/** Before it opens: the pictures at its top */
	export const ready = () => warm([...PACKS.map((p) => ({ src: `/img/still/${p.still}-640.avif` })), ...CHARACTERS.slice(0, 5).map(heroPic)]);
	export const close = () => drop.close();
	const statuses: [Status, string][] = [['all', 'All'], ['open', 'To watch'], ['started', 'Started'], ['seen', 'Watched']];
	const groups: [Group, string, string][] = [['film', 'Films', 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4'], ['series', 'Series|many', 'M3.500 7h17v12h-17zM8 3l4 4 4-4'], ['special', 'Shorts, specials', 'M13 3L5.500 13.500H11L10 21l8-11h-5.500z']];
	const universes: Universe[] = ['mcu', ...STRANDS.map((s) => s.universe)];
	const f = $derived(view.filters);
	/* The chosen ones first, as they were when it opened */
	let first = $state<string[]>([]); $effect(() => { if (open) first = [...view.filters.characters]; });
	const people = $derived.by(() => { return q.trim() ? CHARACTERS.filter((c) => named(c.name, q)) : [...CHARACTERS].sort((a, b) => +first.includes(b.id) - +first.includes(a.id)); });
	const soon = $derived(view.now.filter(isSoon).length);
	const n = (change: Parameters<typeof view.count>[0]) => (open ? view.count(change) : 0);
</script>

<Drop bind:this={drop} id="drop-filter" label={T('Filter')} onopen={() => { q = ''; all = false; open = true; }} onclose={() => (open = false)}>
	<header><h2>{T('Filter')}</h2>{#if view.active}<button class="plain" onclick={() => view.clear()}>{T('Clear all')}</button>{/if}<button class="shut" aria-label={T('Close')} onclick={close}></button></header>
	{#if open}
		<div class="body">
			<div class="seg" role="group" aria-label={T('Progress')}>{#each statuses as [s, name] (s)}<button aria-pressed={f.status === s} onclick={() => view.setStatus(s)}>{T(name)}<small>{n({ status: s })}</small></button>{/each}</div>

			<h3>{T('Quick picks')}</h3>
			<div class="packs">{#each PACKS as p (p.id)}{const m = $derived(n({ packs: [p.id] }))}<button aria-pressed={f.packs.includes(p.id)} class={{ zero: !m }} onclick={() => view.toggle('packs', p.id)}><img src="/img/still/{p.still}-640.avif" alt="" loading="lazy" decoding="async" {@attach soft} /><span><b>{T(p.name)}</b><small>{T(p.text)}</small></span><em>{m}</em></button>{/each}</div>

			<div class="h"><h3>{T('Heroes and villains')}</h3><input type="search" placeholder="Name" aria-label={T('Find a character')} bind:value={q} autocomplete="off" spellcheck="false" /></div>
			{#snippet person(c: (typeof CHARACTERS)[number])}{const m = $derived(n({ characters: [c.id] }))}<button class={['hero', { zero: !m }]} aria-pressed={f.characters.includes(c.id)} aria-label="{c.name}, {plural(m, 'title')}" onclick={() => view.toggle('characters', c.id)}><Hero {c} /></button>{/snippet}
			{#if !people.length}<p class="none">{T('No character called “{q}”.', { q })}</p>
			{:else if all || q}<div class="wall">{#each people as c (c.id)}{@render person(c)}{/each}</div>
			{:else}<Rail label={T('Characters')}>{#each people.slice(0, 24) as c (c.id)}{@render person(c)}{/each}</Rail>{/if}
			{#if !q}<button class="plain" onclick={() => (all = !all)}>{all ? T('Show fewer') : T('Show all {n}', { n: CHARACTERS.length })}</button>{/if}

			<h3>{T('Type')}</h3>
			<div class="kinds">{#each groups as [g, name, icon] (g)}{const m = $derived(n({ groups: [g] }))}<button aria-pressed={f.groups.includes(g)} class={{ zero: !m }} onclick={() => view.toggle('groups', g)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg><b>{T(name)}</b><small>{m}</small></button>{/each}</div>

			<h3>{T('Universe')}</h3>
			<div class="lines">{#each universes as u (u)}{const m = $derived(n({ universes: [u] }))}<button aria-pressed={f.universes.includes(u)} class={{ zero: !m }} style:--u={UNIVERSES[u].color} onclick={() => view.toggle('universes', u)}><i></i><b>{T(UNIVERSES[u].name)}</b><small>{m}</small></button>{/each}</div>

			<h3>Phase</h3>
			<div class="stages">{#each SAGAS as s (s.name)}<div role="group" aria-label={T(s.name)}><p>{T(s.name)}</p><div>{#each s.phases as p (p)}{const m = $derived(n({ phases: [p] }))}<button aria-pressed={f.phases.includes(p)} class={{ zero: !m }} aria-label="Phase {p}, {plural(m, 'title')}" style:--u={PHASE_COLOR[p]} onclick={() => view.toggle('phases', p)}><b>{p}</b><small>{m}</small></button>{/each}</div></div>{/each}</div>
		</div>
	{/if}
	<footer><p><b>{view.now.length}</b> {T(view.now.length === 1 ? 'title' : 'titles')}<small>{!view.now.length ? T(view.active ? 'Take one of the filters away' : 'Watched titles are hidden') : [minutesLeft(view.now) >= 1 ? T('{time} still to watch', { time: hours(minutesLeft(view.now)) }) : soon < view.now.length && T('All watched'), soon && T('{n} not out yet', { n: soon })].filter(Boolean).join(', ')}</small></p><button class="go" disabled={!view.now.length} onclick={() => { close(); scrollTo({ top: 0, behavior: 'instant' }); }}>{T('Show')}</button></footer>
</Drop>
