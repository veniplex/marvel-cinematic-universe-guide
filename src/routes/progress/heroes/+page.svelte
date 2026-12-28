<script lang="ts">
	import { goto } from '$app/navigation';
	import Check from '#lib/components/Check.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import Rail from '#lib/components/Rail.svelte';
	import { heroPic, soft } from '#lib/soft.ts';
	import { T } from '#lib/lang.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { favourites } from '#lib/stats.ts';
	import { TEAMS } from '#lib/teams.ts';
	import { ORDERS, isSoon, plural, type Character } from '#lib/titles.ts';
	import { view } from '#lib/view.svelte.ts';

	const all = $derived(favourites()), by = $derived(new Map(all.map((x) => [x.c.id, x]))), met = $derived(all.filter((x) => x.n).length);
	const teams = $derived(TEAMS.map((t) => { const list = t.ids.map((id) => by.get(id)!); return { name: t.name, list, met: list.filter((x) => x.n).length }; }));
	/** Those you have seen most of */
	const close = $derived(met > 3 ? all.filter((x) => x.n > 1).sort((a, b) => b.n - a.n || b.n / b.c.in.length - a.n / a.c.in.length).slice(0, 3) : []);
	let dialog: HTMLDialogElement, open = $state.raw<Character | null>(null);
	const titles = $derived(open ? ORDERS.story.filter((t) => open!.in.includes(t.id)) : []), seen = $derived(titles.filter(progress.seen).length);
	const show = (c: Character) => { open = c; dialog.showModal(); dialog.scrollTop = 0; };
</script>

<svelte:head><title>{T('Heroes and villains')} | MCU Guide</title></svelte:head>
<h1 class="sr">{T('Heroes and villains')}</h1>

{#snippet card({ c, n }: { c: Character; n: number })}
	<button class={['hero', { met: n, full: n === c.in.length }]} style:--part={n / c.in.length} aria-label="{c.name}, {T('{n} of {all} watched', { n, all: c.in.length })}" onclick={() => show(c)}><Hero {c} /><small>{T('{n} of {all}', { n, all: c.in.length })}</small><i></i></button>
{/snippet}

<div class="gang">
	{#if close.length}
		<section><h2>{T('Closest to you')}<small>{T('{n} of {all} met so far', { n: met, all: all.length })}</small></h2><div class="tops">{#each close as x (x.c.id)}{@render card(x)}{/each}</div></section>
	{/if}
	{#each teams as t (t.name)}
		<section><h2>{T(t.name)}<small>{t.met ? T('{n} of {all} met', { n: t.met, all: t.list.length }) : t.list.length}</small></h2><Rail label={T(t.name)}>{#each t.list as x (x.c.id)}{@render card(x)}{/each}</Rail></section>
	{/each}
</div>

<dialog class="panel one" aria-label={open?.name} bind:this={dialog} closedby="any" onclose={() => (open = null)}>
	{#if open}
		{const c = $derived(open)}
		<button class="shut" aria-label={T('Close')} onclick={() => dialog.close()}></button>
		<header class="bio">
			<img {...heroPic(c)} {@attach soft} alt="" width="320" height="400" />
			<div><h2>{c.name}</h2>{#if c.by?.length}<p>{c.by.join(', ')}</p>{/if}<p class="sum"><b>{seen}</b> {T('of {titles} watched', { titles: plural(titles.length, 'title') })}</p><i style:--part={seen / titles.length}></i></div>
		</header>
		<div class="row2"><button onclick={() => { view.only({ characters: [c.id] }); goto('/'); }}>{T('Show on the timeline')}</button><button aria-pressed={view.settings.hero === c.id} onclick={() => view.set('hero', view.settings.hero === c.id ? '' : c.id)}>{T(view.settings.hero === c.id ? 'Your picture' : 'Use as my picture')}</button></div>
		<ul class="minis">{#each titles as t (t.id)}<li class={{ got: progress.seen(t) }}><a href="/{t.id}"><span class="mini"><Poster {t} sizes="44px" /></span><span>{t.label}<small>{isSoon(t) ? T('Coming') : ''} {t.date?.slice(0, 4) ?? ''}</small></span>{#if progress.seen(t)}<Check />{/if}</a></li>{/each}</ul>
	{/if}
</dialog>
