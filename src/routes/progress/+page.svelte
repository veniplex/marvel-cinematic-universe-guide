<script lang="ts">
	import { goto } from '$app/navigation';
	import Phases from '#lib/components/Phases.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { GOALS, builtOn, hours, leftOf, minutesLeft, out, seenIn } from '#lib/stats.ts';
	import { TITLES, day, isSoon, plural, settingLabel, type Group } from '#lib/titles.ts';
	import { STRANDS, UNIVERSES, type Universe } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';

	const left = $derived(minutesLeft(TITLES)), next = $derived(view.next), PACE = [2, 5, 10, 20];
	const end = $derived(new Date(Date.now() + (left / 60 / view.settings.hours) * 7 * 864e5).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
	const groups: [Group, string][] = [['film', 'Films'], ['series', 'Series'], ['special', 'Shorts and specials']], universes: Universe[] = ['mcu', ...STRANDS.map((s) => s.universe)];
	const parts = [
		...groups.map(([g, name]) => ({ name, color: '', list: TITLES.filter((t) => t.group === g), open: () => view.only({ groups: [g] }) })),
		...universes.map((u) => ({ name: UNIVERSES[u].name as string, color: UNIVERSES[u].color as string, list: TITLES.filter((t) => t.universes.includes(u)), open: () => view.only({ universes: [u] }) }))
	];
	const goals = $derived(GOALS.filter((t) => !progress.seen(t)).slice(0, 4).map((t) => { const l = builtOn(t.id); return { t, l: out(l), open: out(l).filter(progress.open) }; }));
	function show(f: () => void) { f(); goto('/'); }
</script>

<svelte:head><title>Your progress | MCU Timeline</title><meta name="description" content="What you have watched, what is still ahead and how long it takes." /></svelte:head>
<h1 class="sr">Your progress</h1>

<div class="duo">
	{#if next}<section><h2>Next up</h2><a class="nextup" href="/{next.id}"><span class={{ name: next.id === 'the-daily-bugle' }}><Poster t={next} sizes="110px" /></span><span><b>{next.name}</b><small>{[next.season && `Season ${next.season}`, next.min && hours(leftOf(next))].filter(Boolean).join(', ')}</small><small>{settingLabel(next)}</small></span></a></section>{/if}
	<section><h2>Your pace</h2>
		<div class="seg" role="group" aria-label="Hours per week">{#each PACE as h (h)}<button aria-pressed={view.settings.hours === h} onclick={() => view.set('hours', h)}>{h} h</button>{/each}</div>
		<p>{left < 1 ? 'You are up to date with everything that is out.' : `With ${view.settings.hours} hours a week you have seen everything by ${end}.`}</p>
	</section>
</div>
{#if goals.length}
	<section><h2>Get ready for</h2>
		<ul class="goals">{#each goals as g (g.t.id)}<li><a href="/{g.t.id}">{#if g.t.still}<img src="/img/still/{g.t.id}-640.avif" alt="" loading="lazy" style:object-position={g.t.focus && `${g.t.focus[0] * 100}% ${g.t.focus[1] * 100}%`} />{/if}<span><b>{g.t.name.replace(/-/g, '\u2011')}</b>{#if isSoon(g.t)}<small>Out {day(g.t.date)}</small>{/if}<small>{g.open.length ? `${plural(g.open.length, 'title')} before it, ${hours(minutesLeft(g.l))}` : 'You are ready'}</small></span><i style:--part={g.l.length ? seenIn(g.l) / g.l.length : 1}></i></a></li>{/each}</ul>
	</section>
{/if}
<section><h2>By phase</h2><Phases label="Show a phase on the timeline" onpick={(p) => show(() => { progress.setOrder('release'); view.only({ phases: [p] }); })} /></section>
<section><h2>By type and universe</h2>
	<ul class="parts">{#each parts as p (p.name)}{const n = $derived(seenIn(p.list)), m = $derived(minutesLeft(p.list))}
		<li><button style:--u={p.color || null} style:--part={n / p.list.length} onclick={() => show(p.open)}><b>{p.name}</b><span>{n} of {p.list.length}</span><i></i><small>{m < 1 ? 'Nothing left to watch' : `${hours(m)} to go`}</small></button></li>{/each}</ul>
</section>
