<script lang="ts">
	import Poster from '#lib/components/Poster.svelte';
	import Gem from '#lib/components/Gem.svelte';
	import Rail from '#lib/components/Rail.svelte';
	import { T, lang } from '#lib/lang.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { MOST, STONES, WORDS } from '#lib/stones.ts';
	import { TITLES, day, get, plural, type Title } from '#lib/titles.ts';
	import { UNIVERSES } from '#lib/universes.ts';

	let by = $state<'date' | 'rating'>('date');
	const seen = $derived(TITLES.filter(progress.seen).sort((a, b) => progress.seenAt(b) - progress.seenAt(a)));
	const rated = $derived(Object.entries(progress.ratings).filter(([id]) => get(id)).sort((a, b) => b[1] - a[1])), mean = $derived(rated.length ? rated.reduce((n, [, v]) => n + v, 0) / rated.length : 0);
	const open = $derived(seen.filter((t) => !progress.ratings[t.id]).slice(0, 20));
	const month = (t: Title) => new Date(progress.seenAt(t)).toLocaleDateString(lang.locale, { month: 'long', year: 'numeric' });
	const groups = $derived.by(() => {
		const all: [string, Title[]][] = [], add = (k: string, t: Title) => { const last = all.at(-1); if (last?.[0] === k) last[1].push(t); else all.push([k, [t]]); };
		if (by === 'date') for (const t of seen) add(month(t), t); else for (const [id, v] of rated) add(`${plural(v, 'stone')}, ${lang.now === 'de' ? T(WORDS[v]) : WORDS[v].toLowerCase()}`, get(id));
		return all;
	});
	const spread = $derived(Array.from({ length: MOST }, (_, i) => rated.filter(([, v]) => v === i + 1).length)), most = $derived(Math.max(1, ...spread));
</script>

<svelte:head><title>{T('Diary')} | MCU Guide</title></svelte:head>
<h1 class="sr">{T('Diary')}</h1>
{#if !seen.length && !rated.length}
	<section class="blank"><h2>{T('Nothing here yet')}</h2><p>{T('Tick off a title on the timeline and it shows up here with its date and your rating.')}</p><a class="go" href="/">{T('To the timeline')}</a></section>
{:else}
	{#if rated.length}<section><h2>{T('Your ratings')}<small>{T('{n} of {all} stones on average, {rated} rated', { n: mean.toLocaleString(lang.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), all: MOST, rated: rated.length })}</small></h2><div class="spread" aria-hidden="true">{#each spread as n, i (i)}<div style:--g={STONES[i].color}><i style:height="{(n / most) * 100}%"></i><Gem stone={STONES[i]} /></div>{/each}</div></section>{/if}
	{#if open.length}<section><h2>{T('Not rated yet')}</h2><Rail label={T('Not rated yet')}>{#each open as t (t.id)}<a class="pc" href="/{t.id}#rate"><span><Poster {t} sizes="110px" /></span><b>{t.short}</b></a>{/each}</Rail></section>{/if}
	<section>
		<div class="h"><h2>{T('Watched')}</h2>{#if rated.length}<div class="seg" role="group" aria-label={T('Sort')}><button aria-pressed={by === 'date'} onclick={() => (by = 'date')}>{T('By date')}</button><button aria-pressed={by === 'rating'} onclick={() => (by = 'rating')}>{T('By rating')}</button></div>{/if}</div>
		{#each groups as [name, list] (name)}<h3 class="mon">{name}</h3><ul class="log">{#each list as t (t.id)}<li style:--u={UNIVERSES[t.universes[0]].color}><a href="/{t.id}"><span class="mini"><Poster {t} sizes="60px" /></span><span><b>{t.name}{#if t.season}<em>{T('Season {n}', { n: t.season })}</em>{/if}</b>{#if progress.seen(t)}<small>{day(new Date(progress.seenAt(t)).toLocaleDateString('sv'))}</small>{/if}</span>{#if progress.ratings[t.id]}<strong aria-label="{plural(progress.ratings[t.id], 'stone')}">{#each STONES.slice(0, progress.ratings[t.id]) as s (s.id)}<i style:--g={s.color}></i>{/each}</strong>{/if}</a></li>{/each}</ul>{/each}
	</section>
{/if}
