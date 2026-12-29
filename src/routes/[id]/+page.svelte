<script lang="ts">
	import Preview from '#lib/components/Preview.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { getContext, tick as tickDom } from 'svelte';
	import { skip, tick } from '#lib/actions.svelte.ts';
	import { clock } from '#lib/clock.svelte.ts';
	import { STONES, stonesFor } from '#lib/stones.ts';
	import { T } from '#lib/lang.svelte.ts';
	import Check from '#lib/components/Check.svelte';
	import Legal from '#lib/components/Legal.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import Path from '#lib/components/Path.svelte';
	import Rail from '#lib/components/Rail.svelte';
	import Gem from '#lib/components/Gem.svelte';
	import Stones from '#lib/components/Stones.svelte';
	import World from '#lib/components/World.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { POSTER_BEHIND, POSTER_BESIDE, STILL_BEHIND, soft, still, warm } from '#lib/soft.ts';
	import { placeOf, work } from '#lib/seo.ts';
	import { hours, leftOf } from '#lib/stats.ts';
	import { CHARACTERS, ORDERS, day, duration, episodeKey, get, isSoon, leadsTo, phaseLabel, plural, positionOf, settingText, typeLabel, type Actor, type Episode } from '#lib/titles.ts';
	import { UNIVERSES } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';

	let { data } = $props();
	const back = getContext<() => void>('back'), timeline = getContext<() => void>('timeline');
	const t = $derived(get(data.id)), d = $derived(data.details), own = $derived(data.own), soon = $derived(isSoon(t)), on = $derived(progress.seen(t)), done = $derived(progress.count(t));
	const need = $derived(t.need.map(get)), open = $derived(need.filter((n) => !progress.seen(n))), after = $derived(leadsTo(t.id));
	/* Neighbours: within the filtered timeline if this title is part of it */
	const line = $derived(view.positions.has(t.id) ? view.list : ORDERS[progress.order]), at = $derived(line.indexOf(t)), prev = $derived(line[at - 1]), next = $derived(line[at + 1]);
	const mine = $derived(progress.ratings[t.id] ?? 0);
	const age = $derived(!d.age?.[view.region] || d.age[view.region] === '0' ? '' : view.region === 'DE' ? T('Ages {n}+', { n: d.age.DE! }) : T('Rated {age}', { age: d.age[view.region]! }));
	const facts = $derived([typeLabel(t), t.date?.slice(0, 4) ?? T('Coming'), t.seasons ? plural(t.units.length, 'episode') : t.min && duration(t.min), age].filter(Boolean));
	const table = $derived(([
		['Released', soon ? (t.date ? T('Coming {date}', { date: day(t.date) }) : T('Not announced')) : day(t.date)], [t.group === 'series' ? 'Created by' : 'Directed by', d.by?.join(', ')], ['Set in', settingText(t).replace(/^./, (c) => c.toUpperCase())],
		['Phase', phaseLabel(t)], ['Genre', d.genres?.map((g) => T(g)).join(', ').replace('Science Fiction', 'Sci-Fi')], ['Running time', t.seasons && t.min ? duration(t.min) : '']
	] as [string, string | undefined][]).filter(([, v]) => v));
	const seasons = $derived.by(() => { const m = new Map<number, Episode[]>(); for (const e of d.episodes) (m.get(e.season) ?? m.set(e.season, []).get(e.season)!).push(e); return [...m]; });
	const got = (l: Episode[]) => l.filter((e) => progress.units[episodeKey(t, e.season, e.number)]).length;
	/* Uncovered one by one, until the page is left */
	let bare = $state<Record<string, true>>({});
	const hide = $derived((e: Episode) => { const k = episodeKey(t, e.season, e.number); return view.settings.hideSpoilers && !progress.units[k] && !bare[k] && !!(e.still || e.about); });
	/* Who turns up gives a lot away. All of them stay hidden until the title has been watched. */
	const secret = $derived(view.settings.hideSpoilers && !on && !bare[`cast:${t.id}`]);
	const current = $derived(seasons.find(([, l]) => got(l) < l.length)?.[0]);

	/* Services change all the time, so JustWatch lists them */
	const jw = $derived(d.jw?.[view.region] ?? d.jw?.US), tmdb = $derived(t.tmdb && `https://www.themoviedb.org/${t.tmdb}${t.seasons?.length === 1 && t.tmdb.startsWith('tv/') ? `/season/${t.seasons[0][0]}` : ''}`);
	const q = $derived(encodeURIComponent(t.name));
	/* IMDb rates a series as a whole, the other two every season */
	const scores = $derived([
		{ name: 'IMDb', logo: 'imdb', of: T(t.season ? 'whole series' : 'of 10'), value: d.ratings.imdb, href: d.imdb ? `https://www.imdb.com/title/${d.imdb}/` : `https://www.imdb.com/find/?q=${q}` },
		{ name: 'Rotten Tomatoes', logo: +(d.ratings.rt ?? 0) >= 60 ? 'rt-fresh' : 'rt-rotten', of: T('critics'), value: d.ratings.rt && d.ratings.rt + '%', href: d.rt ? `https://www.rottentomatoes.com/${d.rt}${t.season && d.rt.startsWith('tv/') ? `/s${String(t.season).padStart(2, '0')}` : ''}` : `https://www.rottentomatoes.com/search?search=${q}` },
		{ name: 'Metacritic', logo: 'metacritic', of: T('of 100'), value: d.ratings.mc, href: d.mc ? `https://www.metacritic.com/${d.mc}${d.mc.startsWith('tv/') ? `/season-${t.season ?? 1}` : ''}/` : `https://www.metacritic.com/search/${q}/` }
	].filter((s) => s.value));
	const crowd = $derived(t.score ? stonesFor(t.score) : 0);
	const verdict = $derived(!mine ? T('Tap a stone') : !crowd ? '' : T(mine === crowd ? 'You agree with everyone else' : mine > crowd ? 'You liked it more than most' : 'You liked it less than most'));

	/** The background darkens as the text moves over it */
	let dim = $state(0); const scrolled = () => (dim = Math.min(1, scrollY / (innerHeight * 0.4)));

	/* The name stays in sight once the heading has scrolled away */
	let past = $state(false), heading = $state<HTMLElement>();
	$effect(() => { if (!heading) return; const o = new IntersectionObserver(([e]) => (past = !e.isIntersecting && e.boundingClientRect.top < 100), { rootMargin: '-60px 0px 0px' }); o.observe(heading); return () => o.disconnect(); });
	let picked = $state<{ id: string; season: number } | null>(null);
	/* A link to one episode opens its season */
	$effect(() => { const m = page.url.hash.match(/^#e(\d+)-(\d+)$/); if (m) { picked = { id: t.id, season: +m[1] }; tickDom().then(() => document.querySelector(m[0])?.scrollIntoView({ block: 'center' })); } });
	const tab = $derived(picked?.id === t.id ? picked.season : (current ?? seasons[0]?.[0])), shown = $derived(seasons.find(([n]) => n === tab)?.[1] ?? []);
	const keysOf = (l: Episode[]) => l.filter((e) => e.date && e.date <= clock.today).map((e) => episodeKey(t, e.season, e.number));
	function meet(id: string) { view.only({ characters: [id] }); goto('/'); }
	const known = (id?: string) => CHARACTERS.find((c) => c.id === id);

	let shared = $state('');
	async function share() {
		const url = location.origin + location.pathname;
		if (matchMedia('(pointer: coarse)').matches && navigator.share) { await navigator.share({ title: t.label, url }).catch(() => {}); return; }
		try { await navigator.clipboard.writeText(url); shared = T('Link copied'); } catch { shared = T('Copying is blocked'); }
		setTimeout(() => (shared = ''), 1800);
	}
	function key(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as Element).closest?.('.stones')) return;
		if (e.key === 'Escape') back(); else if (e.key === 'ArrowLeft' && prev) goto(`/${prev.id}`); else if (e.key === 'ArrowRight' && next) goto(`/${next.id}`);
	}
	const place = $derived(`${placeOf(t)} ${d.overview}`.trim()), about = $derived(place.length > 160 ? place.slice(0, 158).replace(/\s+\S*$/, '') + '\u2026' : place);
</script>

<svelte:window onkeydown={key} onscroll={scrolled} />
<svelte:head>
	<title>{T('When to watch {name}', { name: t.label })} | MCU Guide</title>
	<meta name="description" content={about} />
	{@html work(page.url.origin, t, d)}
</svelte:head>
<Preview title={t.label} {about} image="/img/og/{t.id}.jpg" />

{#snippet face(c: Actor)}
	<span class="head">{#if c.hero}<img src="/img/hero/{c.hero}.avif" alt="" width="320" height="400" loading="lazy" decoding="async" {@attach soft} />{:else if c.pic}<img src="/img/face/{c.pic}.avif" alt="" width="168" height="210" loading="lazy" decoding="async" {@attach soft} />{:else}{c.role.slice(0, 1)}{/if}</span><b>{c.role.split(' / ')[0]}</b><small>{c.name}</small>
{/snippet}
{#snippet episode(e: Episode)}
	{const k = $derived(episodeKey(t, e.season, e.number)), name = $derived(own?.titles?.[`${e.season}.${e.number}`] ?? e.title), seen = $derived(!!progress.units[k]), later = $derived(!e.date || e.date > clock.today)}
	<li id="e{e.season}-{e.number}" class={{ seen, veil: hide(e) }}>
		<div class="shot">{#if e.still}<img src="/img/ep/{e.still}.avif" alt="" width="300" height="169" loading="lazy" decoding="async" {@attach soft} />{/if}<b>{e.number}</b>{#if hide(e)}<button class="eye" aria-label={T('Show picture and plot of episode {n}', { n: e.number })} onclick={() => (bare[k] = true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></svg></button>{/if}</div>
		<div class="et">
			<h3>{name}</h3>
			<p class="em">{#if e.rating}<a href="https://www.imdb.com/title/{e.imdb}/" target="_blank" rel="noopener" aria-label="IMDb {e.rating} {T('of 10')}"><img src="/img/by/imdb.svg" alt="" width="32" height="16" loading="lazy" {@attach soft} />{e.rating}</a>{/if}{#if e.min}<span>{e.min} min</span>{/if}{#if e.date}<span>{day(e.date)}</span>{/if}</p>
			{#if e.about && !hide(e)}<p class="ea">{own?.episodes?.[`${e.season}.${e.number}`] ?? e.about}</p>{/if}
		</div>
		{#if !later}<button class="tk" aria-pressed={seen} aria-label={T('Episode {n}, {name}, watched', { n: e.number, name })} onclick={() => progress.set([k], !seen)}><Check /></button>{/if}
	</li>
{/snippet}
<!-- Under the poster where that stands beside the text, or else under the name -->
{#snippet links()}{#if d.trailer || tmdb || (d.watch && !soon)}<div class="links">
	{#if d.trailer}<a class="film" href="https://www.youtube.com/watch?v={d.trailer}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z" /></svg>{T(t.kind === 'short' && !t.seasons ? 'Clip' : 'Trailer')}</a>{/if}
	{#if !soon && d.watch}<a href={d.watch} target="_blank" rel="noopener" aria-label={T('Watch on YouTube')}>YouTube</a>
	{:else if !soon && jw}<a href="https://www.justwatch.com/{jw}" target="_blank" rel="noopener" aria-label={T('Where to watch, on JustWatch')}><img src="/img/by/justwatch.webp" alt="" width="80" height="12" /></a>{/if}
	{#if tmdb}<a href={tmdb} target="_blank" rel="noopener" aria-label={T('This title on TMDB')}><img src="/img/tmdb.svg" alt="" width="80" height="10" /></a>{/if}
</div>{/if}{/snippet}
<main id="page" style:--u={UNIVERSES[t.universes[0]].color}>
	{#key t.id}
		<nav class={['top', { past }]}><div class="ways"><button aria-label={T('Back')} onclick={back}><i></i><span>{T('Back')}</span></button><a href="/" aria-label={T('Timeline')} onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); timeline(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2.500v2M6 9.500v5M6 19.500v2M12.500 7H21M12.500 17H21" /><circle cx="6" cy="7" r="2.500" /><circle cx="6" cy="17" r="2.500" /></svg><span>{T('Timeline')}</span></a></div><p aria-hidden="true"><b>{t.label.replace(/-/g, '\u2011')}</b></p><button class={['share', { said: shared }]} onclick={share} aria-label={shared || T('Share')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M8 11H5.500v9.500h13V11H16" /></svg><span>{shared || T('Share')}</span></button></nav>
		<div class={['bg', { big: t.kind === 'event' }]} style:--dim={dim} aria-hidden="true">
			{#if t.still}<img class="wide" {...still(t.id)} sizes={STILL_BEHIND} {@attach soft} alt="" fetchpriority="high" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} loading="lazy" />{/if}
			{#if t.kind !== 'event'}<Poster {t} sizes={POSTER_BEHIND} main />{/if}
		</div>
		<div class={['sheet', { big: t.kind === 'event' }]}>
			<div class="beside">
				<div class={['cover', { art: t.kind !== 'event' }]}><Poster {t} sizes={POSTER_BESIDE} main /></div>
				{@render links()}
			</div>
			<div class="in">
				<header>
					<h1 bind:this={heading}>{t.name.replace(/-/g, '\u2011')}</h1>
					<ul class="facts">{#each facts as f (f)}<li>{f}</li>{/each}</ul>
					<World {t} />
				</header>
				{@render links()}
				{#if d.tagline}<p class="tag">{own?.tagline ?? d.tagline}</p>{/if}
				{#if d.overview}<p class="plot">{own?.overview ?? d.overview}</p>{/if}

				{#if need.length || after.length}
					<section class="path">
						<h2>{T('Its place in the story')}<small>{need.length ? (open.length ? T('{n} of {all} to watch before it', { n: open.length, all: need.length }) : T('You are ready for this one')) : T('You can start right here')}</small></h2>
						<Path {t} before={need} {after} />
					</section>
				{/if}

				{#if !soon || scores.length}
					<section class="rate" id="rate">
						<h2>{T('Ratings')}</h2>
						{#if !soon}<Stones value={mine} note={verdict} onrate={(n) => progress.rate(t.id, n)} />{/if}
						{#if scores.length || t.score}<ul class="scores">{#if t.score}<li class="all"><Gem stone={STONES[crowd - 1]} label={t.score} /><b class="sr">{t.score}</b><span>{T('Average')}<small>{T('of 100')}</small></span></li>{/if}{#each scores as s (s.name)}<li><a href={s.href} target="_blank" rel="noopener"><img src="/img/by/{s.logo}.svg" alt="" width={s.logo === 'imdb' ? 48 : 24} height="24" /><b>{s.value}</b><span>{s.name}<small>{s.of}</small></span></a></li>{/each}</ul>{/if}
					</section>
				{/if}

				{#if t.seasons && !soon}
					<section class="eps"><h2>{T('Episodes')}<small>{T('{n} of {all} watched', { n: done, all: t.units.length })}{done && !on && t.min ? `, ${T('{time} to go', { time: hours(leftOf(t)) })}` : ''}</small></h2>
						{#if seasons.length > 1}<div class="tabs" role="group" aria-label={T('Season')}>{#each seasons as [s, list] (s)}<button aria-pressed={s === tab} onpointerenter={() => warm(list.filter((e) => e.still).slice(0, 5).map((e) => ({ src: `/img/ep/${e.still}.avif` })))} onclick={() => (picked = { id: t.id, season: s })}><b>{T('Season {n}', { n: s })}</b><small>{T('{n} of {all}', { n: got(list), all: list.length })}</small><i style:--part={got(list) / list.length}></i></button>{/each}</div>
							{#if got(shown) < keysOf(shown).length}<button class="plain all" onclick={() => progress.set(keysOf(shown), true)}>{T('Mark season {n} as watched', { n: tab! })}</button>{/if}{/if}
						{#if shown.some(hide)}<p class="hush">{T('Pictures and plots stay covered until you have watched an episode.')} <button onclick={() => view.set('hideSpoilers', false)}>{T('Show them all')}</button></p>{/if}
						{#key tab}<ol>{#each shown as e (e.number)}{@render episode(e)}{/each}</ol>{/key}
					</section>
				{/if}

				{#if d.cast?.length}
					<section class="cast"><h2>{T('Characters')}{#if !secret}<small>{T('Tap one to see where they appear')}</small>{/if}</h2>
						{#if secret}<p class="hush">{T('Who appears stays hidden until you have watched this title.')} <button onclick={() => (bare[`cast:${t.id}`] = true)}>{T('Show them')}</button></p>
						{:else}<Rail label={T('Characters')}>{#each d.cast as c (c.name + c.role)}{const k = $derived(known(c.who))}
							<div class="who1">{#if k}<button onclick={() => meet(k.id)}>{@render face(c)}<em>{k.in.length > 1 ? T('In {n} titles', { n: k.in.length }) : T('Only here')}</em></button>{:else}<div>{@render face(c)}</div>{/if}</div>
						{/each}</Rail>{/if}
					</section>
				{/if}

				<section class="info"><h2>{T('Details')}</h2><dl>{#each table as [k, v] (k)}<div><dt>{T(k)}</dt><dd>{v}</dd></div>{/each}</dl>
				</section>
			</div>
		</div>
		<Legal slim />
		<div class="act">
			{#if prev}<a class="pv" href="/{prev.id}" aria-label="{T('Before this')}: {prev.label}">{#key prev.id}<Poster t={prev} sizes="60px" />{/key}<span>{prev.short}</span></a>{:else}<span></span>{/if}
			{#if soon}<p>{t.date ? T('Out {date}', { date: day(t.date) }) : T('Not out yet')}</p>{:else}<div class="do"><button aria-pressed={on} aria-label={T(t.seasons ? 'Watched, all episodes' : 'Watched')} onclick={() => tick(t)}><Check part={done / t.units.length} /><span>{T('Watched')}{#if on}<small>{day(new Date(progress.seenAt(t)).toLocaleDateString('sv'))}</small>{/if}</span></button>{#if !on}{const left = $derived(!!progress.skipped[t.id])}<button class="skip" aria-pressed={left} onclick={() => skip(t)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l8 6-8 6zM17.500 6v12" /></svg>{T(left ? 'Skipped|short' : 'Skip|short')}</button>{/if}</div>{/if}
			{#if next}<a class="nv" href="/{next.id}" aria-label="{T('After this')}: {next.label}">{#key next.id}<Poster t={next} sizes="60px" />{/key}<span>{next.short}</span></a>{:else}<span></span>{/if}
		</div>
	{/key}
</main>
