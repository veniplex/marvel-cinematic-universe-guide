<script lang="ts">
	import Preview from '#lib/components/Preview.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { getContext, tick as tickDom } from 'svelte';
	import { skip, tick } from '#lib/actions.svelte.ts';
	import { clock } from '#lib/clock.svelte.ts';
	import { STONES, WORDS, stonesFor } from '#lib/stones.ts';
	import { REGIONS } from '#lib/region.ts';
	import Check from '#lib/components/Check.svelte';
	import Legal from '#lib/components/Legal.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import Path from '#lib/components/Path.svelte';
	import Rail from '#lib/components/Rail.svelte';
	import Gem from '#lib/components/Gem.svelte';
	import Stones from '#lib/components/Stones.svelte';
	import World from '#lib/components/World.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { placeOf, work } from '#lib/seo.ts';
	import { hours, leftOf } from '#lib/stats.ts';
	import { CHARACTERS, ORDERS, day, duration, episodeKey, get, isSoon, leadsTo, phaseLabel, plural, positionOf, settingLabel, typeLabel, type Actor, type Episode } from '#lib/titles.ts';
	import { UNIVERSES } from '#lib/universes.ts';
	import { view } from '#lib/view.svelte.ts';

	let { data } = $props();
	const back = getContext<() => void>('back');
	const t = $derived(get(data.id)), d = $derived(data.details), soon = $derived(isSoon(t)), on = $derived(progress.seen(t)), done = $derived(progress.count(t));
	const need = $derived(t.need.map(get)), open = $derived(need.filter((n) => !progress.seen(n))), after = $derived(leadsTo(t.id));
	/* Neighbours: within the filtered timeline if this title is part of it */
	const line = $derived(view.positions.has(t.id) ? view.list : ORDERS[progress.order]), at = $derived(line.indexOf(t)), prev = $derived(line[at - 1]), next = $derived(line[at + 1]);
	const mine = $derived(progress.ratings[t.id] ?? 0);
	const here = $derived(d.where?.[view.region]), age = $derived(!d.age?.[view.region] || d.age[view.region] === '0' ? '' : view.region === 'DE' ? `Ages ${d.age.DE}+` : `Rated ${d.age[view.region]}`);
	const facts = $derived([typeLabel(t), t.date?.slice(0, 4) ?? 'Coming', t.seasons ? plural(t.units.length, 'episode') : t.min && duration(t.min), age].filter(Boolean));
	const table = $derived(([
		['Released', soon ? (t.date ? `Coming ${day(t.date)}` : 'Not announced') : day(t.date)], [t.group === 'series' ? 'Created by' : 'Directed by', d.by?.join(', ')], ['Set in', settingLabel(t).replace(/^Takes place (in )?/, '').replace(/^./, (c) => c.toUpperCase())],
		['Phase', phaseLabel(t)], ['Genre', d.genres?.join(', ').replace('Science Fiction', 'Sci-Fi')], ['Running time', t.seasons && t.min ? duration(t.min) : '']
	] as [string, string | undefined][]).filter(([, v]) => v));
	const seasons = $derived.by(() => { const m = new Map<number, Episode[]>(); for (const e of d.episodes) (m.get(e.season) ?? m.set(e.season, []).get(e.season)!).push(e); return [...m]; });
	const got = (l: Episode[]) => l.filter((e) => progress.units[episodeKey(t, e.season, e.number)]).length;
	/* Uncovered one by one, until the page is left */
	let bare = $state<Record<string, true>>({});
	const hide = $derived((e: Episode) => { const k = episodeKey(t, e.season, e.number); return view.settings.hideSpoilers && !progress.units[k] && !bare[k] && !!(e.still || e.about); });
	const current = $derived(seasons.find(([, l]) => got(l) < l.length)?.[0]);

	/* Where to watch: one entry per service, straight to the title where we know the address */
	const offers = (list: string[] = [], most = 6) => [...new Map(list.filter((p) => !/NFL|with Ads|MX Player|^PBS$/.test(p) /* no way to see it, or tagged there by mistake */).map((p) => [p.replace(/ (Max )?(Amazon|Apple TV|Roku Premium) Channel ?$/i, '').trim(), p] as const).reverse()).entries()].reverse().slice(0, most);
	const services = $derived(offers(here?.on)), shops = $derived(offers(here?.buy, services.length ? 4 : 6));
	/* Films reach the shops after some weeks in the cinema */
	const cinema = $derived(t.kind !== 'short' && !!t.tmdb?.startsWith('movie') && t.date?.length === 10 && Date.now() - +new Date(t.date) < 120 * 864e5);
	const file = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
	const watchLink = (n: string) => ((n === 'Disney Plus' && /disneyplus/.test(d.home ?? '')) || (n === 'Netflix' && /netflix/.test(d.home ?? '')) || (n === 'Hulu' && /hulu\.com/.test(d.home ?? '')) ? d.home : here?.link);
	const q = $derived(encodeURIComponent(t.name));
	/* IMDb rates a series as a whole, the other two every season */
	const scores = $derived([
		{ name: 'IMDb', logo: 'imdb', of: t.season ? 'whole series' : 'of 10', value: d.ratings.imdb, href: d.imdb ? `https://www.imdb.com/title/${d.imdb}/` : `https://www.imdb.com/find/?q=${q}` },
		{ name: 'Rotten Tomatoes', logo: +(d.ratings.rt ?? 0) >= 60 ? 'rt-fresh' : 'rt-rotten', of: 'critics', value: d.ratings.rt && d.ratings.rt + '%', href: d.rt ? `https://www.rottentomatoes.com/${d.rt}${t.season && d.rt.startsWith('tv/') ? `/s${String(t.season).padStart(2, '0')}` : ''}` : `https://www.rottentomatoes.com/search?search=${q}` },
		{ name: 'Metacritic', logo: 'metacritic', of: 'of 100', value: d.ratings.mc, href: d.mc ? `https://www.metacritic.com/${d.mc}${d.mc.startsWith('tv/') ? `/season-${t.season ?? 1}` : ''}/` : `https://www.metacritic.com/search/${q}/` }
	].filter((s) => s.value));
	const crowd = $derived(t.score ? stonesFor(t.score) : 0);
	const verdict = $derived(!mine ? 'Tap a stone' : !crowd ? '' : mine === crowd ? 'You agree with everyone else' : `You liked it ${mine > crowd ? 'more' : 'less'} than most`);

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
		try { await navigator.clipboard.writeText(url); shared = 'Link copied'; } catch { shared = 'Copying is blocked'; }
		setTimeout(() => (shared = ''), 1800);
	}
	function key(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as Element).closest?.('.stones')) return;
		if (e.key === 'Escape') back(); else if (e.key === 'ArrowLeft' && prev) goto(`/${prev.id}`, { replace: true }); else if (e.key === 'ArrowRight' && next) goto(`/${next.id}`, { replace: true });
	}
	const place = $derived(`${placeOf(t)} ${d.overview}`.trim()), about = $derived(place.length > 160 ? place.slice(0, 158).replace(/\s+\S*$/, '') + '\u2026' : place);
</script>

<svelte:window onkeydown={key} onscroll={scrolled} />
<svelte:head>
	<title>When to watch {t.label} | MCU Timeline</title>
	<meta name="description" content={about} />
	{@html work(page.url.origin, t, d)}
</svelte:head>
<Preview title={t.label} {about} image="/img/og/{t.id}.jpg" />

{#snippet face(c: Actor)}
	<span class="head">{#if c.hero}<img src="/img/hero/{c.hero}.avif" alt="" width="320" height="400" loading="lazy" decoding="async" />{:else if c.pic}<img src="/img/face/{c.pic}.avif" alt="" width="168" height="210" loading="lazy" decoding="async" />{:else}{c.role.slice(0, 1)}{/if}</span><b>{c.role.split(' / ')[0]}</b><small>{c.name}</small>
{/snippet}
{#snippet episode(e: Episode)}
	{const k = $derived(episodeKey(t, e.season, e.number)), seen = $derived(!!progress.units[k]), later = $derived(!e.date || e.date > clock.today)}
	<li id="e{e.season}-{e.number}" class={{ seen, veil: hide(e) }}>
		<div class="shot">{#if e.still}<img src="/img/ep/{e.still}.avif" alt="" width="300" height="169" loading="lazy" decoding="async" />{/if}<b>{e.number}</b>{#if hide(e)}<button class="eye" aria-label="Show picture and plot of episode {e.number}" onclick={() => (bare[k] = true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></svg></button>{/if}</div>
		<div class="et">
			<h3>{e.title}</h3>
			<p class="em">{#if e.rating}<a href="https://www.imdb.com/title/{e.imdb}/" target="_blank" rel="noopener" aria-label="IMDb {e.rating} of 10"><img src="/img/by/imdb.svg" alt="" width="32" height="16" loading="lazy" />{e.rating}</a>{/if}{#if e.min}<span>{e.min} min</span>{/if}{#if e.date}<span>{day(e.date)}</span>{/if}</p>
			{#if e.about && !hide(e)}<p class="ea">{e.about}</p>{/if}
		</div>
		{#if !later}<button class="tk" aria-pressed={seen} aria-label="Episode {e.number}, {e.title}, watched" onclick={() => progress.set([k], !seen)}><Check /></button>{/if}
	</li>
{/snippet}
{#snippet offer(list: (readonly [string, string])[], shop = false)}
	<ul class={{ shop }}>{#each list as [n, p] (n)}<li><a href={watchLink(n)} target="_blank" rel="noopener"><img src="/img/on/{file(p)}.webp" alt="" width="44" height="44" loading="lazy" />{n.replace('Disney Plus', 'Disney+').replace(/ Store$/, '').replace('Amazon Video', 'Prime Video')}</a></li>{/each}</ul>
{/snippet}
<!-- Under the poster where that stands beside the text, or else under the name -->
{#snippet trailer()}{#if d.trailer}<a class="trailer" href="https://www.youtube.com/watch?v={d.trailer}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z" /></svg>{t.kind === 'short' && !t.seasons ? 'Clip' : 'Trailer'}</a>{/if}{/snippet}
<main id="page" style:--u={UNIVERSES[t.universes[0]].color}>
	{#key t.id}
		<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>Back</a><p class={{ past }} aria-hidden="true"><b>{t.label.replace(/-/g, '\u2011')}</b></p><button onclick={share}>{shared || 'Share'}</button></nav>
		<div class={['bg', { big: t.kind === 'event' }]} style:--dim={dim} aria-hidden="true">
			{#if t.still}<img class="wide" src="/img/still/{t.id}-1280.avif" srcset="/img/still/{t.id}-640.avif 640w, /img/still/{t.id}-1280.avif 1280w" sizes="(min-width: 800px) 100vw, 220vw" alt="" style:object-position={t.focus && `${t.focus[0] * 100}% ${t.focus[1] * 100}%`} loading="lazy" />{/if}
			{#if t.kind !== 'event'}<Poster {t} sizes="(max-width: 799px) 140vw, 1px" />{/if}
		</div>
		<div class={['sheet', { big: t.kind === 'event' }]}>
			<div class="beside">
				<div class={['cover', { art: t.kind !== 'event' }]}><Poster {t} sizes="(min-width: 800px) 320px, 100vw" /></div>
				{@render trailer()}
			</div>
			<div class="in">
				<header>
					<h1 bind:this={heading}>{t.name.replace(/-/g, '\u2011')}</h1>
					<ul class="facts">{#each facts as f (f)}<li>{f}</li>{/each}</ul>
					<World {t} />
				</header>
				{@render trailer()}
				{#if d.tagline}<p class="tag">{d.tagline}</p>{/if}
				{#if d.overview}<p class="plot">{d.overview}</p>{/if}

				{#if !soon}
					<section class="watch"><h2>Where to watch</h2>
						{#if view.ready}
							{#if services.length}{@render offer(services)}{/if}
							{#if shops.length}{#if services.length}<h3>Rent or buy</h3>{/if}{@render offer(shops, !!services.length)}{/if}
							{#if !services.length && !shops.length && cinema}<p class="cine">In cinemas now</p>{/if}
							<p class="credit">{services.length || shops.length ? (services.length ? 'In' : 'To rent or buy in') : cinema ? 'Not on any service yet in' : 'Not on any service in'} {REGIONS[view.region].replace('United', 'the United')}{(services.length || shops.length) && t.tmdb && here?.link?.includes('themoviedb') ? ', data from JustWatch' : ''}. <a href="/progress/settings#region">Change country</a></p>
						{/if}
					</section>
				{/if}

				{#if need.length || after.length}
					<section class="path">
						<h2>Its place in the story<small>{need.length ? (open.length ? `${open.length} of ${need.length} to watch before it` : 'You are ready for this one') : 'You can start right here'}</small></h2>
						<Path {t} before={need} {after} />
					</section>
				{/if}

				{#if !soon || scores.length}
					<section class="rate" id="rate">
						<h2>Ratings</h2>
						<div class={['verdict', { alone: soon || !t.score }]}>
							{#if t.score}<div class="crowd"><h3>Average</h3><Gem stone={STONES[crowd - 1]} label={t.score} /><b>{WORDS[crowd]}</b></div>{/if}
							{#if !soon}<Stones value={mine} note={verdict} onrate={(n) => progress.rate(t.id, n)} />{/if}
						</div>
						{#if scores.length}<ul class="scores">{#each scores as s (s.name)}<li><a href={s.href} target="_blank" rel="noopener"><img src="/img/by/{s.logo}.svg" alt="" width={s.logo === 'imdb' ? 48 : 24} height="24" /><b>{s.value}</b><span>{s.name}<small>{s.of}</small></span></a></li>{/each}</ul>{/if}
					</section>
				{/if}

				{#if t.seasons && !soon}
					<section class="eps"><h2>Episodes<small>{done} of {t.units.length} watched{done && !on && t.min ? `, ${hours(leftOf(t))} to go` : ''}</small></h2>
						{#if seasons.length > 1}<div class="tabs" role="group" aria-label="Season">{#each seasons as [s, list] (s)}<button aria-pressed={s === tab} onclick={() => (picked = { id: t.id, season: s })}><b>Season {s}</b><small>{got(list)} of {list.length}</small><i style:--part={got(list) / list.length}></i></button>{/each}</div>
							{#if got(shown) < keysOf(shown).length}<button class="plain all" onclick={() => progress.set(keysOf(shown), true)}>Mark season {tab} as watched</button>{/if}{/if}
						{#if shown.some(hide)}<p class="hush">Pictures and plots stay covered until you have watched an episode. <button onclick={() => view.set('hideSpoilers', false)}>Show them all</button></p>{/if}
						{#key tab}<ol>{#each shown as e (e.number)}{@render episode(e)}{/each}</ol>{/key}
					</section>
				{/if}

				{#if d.cast?.length}
					<section class="cast"><h2>Characters<small>Tap one to see where they appear</small></h2>
						<Rail label="Characters">{#each d.cast as c (c.name + c.role)}{const k = $derived(known(c.who))}
							<div class="who1">{#if k}<button onclick={() => meet(k.id)}>{@render face(c)}<em>{k.in.length > 1 ? `In ${k.in.length} titles` : 'Only here'}</em></button>{:else}<div>{@render face(c)}</div>{/if}</div>
						{/each}</Rail>
					</section>
				{/if}

				<section class="info"><h2>Details</h2><dl>{#each table as [k, v] (k)}<div><dt>{k}</dt><dd>{v}</dd></div>{/each}</dl>
					{#if t.tmdb}<p class="tmdb"><a href="https://www.themoviedb.org/{t.tmdb}" target="_blank" rel="noopener" aria-label="This title on TMDB"><img src="/img/tmdb.svg" alt="" width="154" height="20" loading="lazy" /></a></p>{/if}
				</section>
			</div>
		</div>
		<Legal slim />
		<div class="act">
			{#if prev}<a class="pv" href="/{prev.id}" data-sveltekit-replacestate aria-label="Before this: {prev.label}">{#key prev.id}<Poster t={prev} sizes="60px" />{/key}<span>{prev.short}</span></a>{:else}<span></span>{/if}
			{#if soon}<p>{t.date ? `Out ${day(t.date)}` : 'Not out yet'}</p>{:else}<div class="do">{#if !on}{const left = $derived(!!progress.skipped[t.id])}<button class="skip" aria-pressed={left} onclick={() => skip(t)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l8 6-8 6zM17.500 6v12" /></svg>{left ? 'Skipped' : 'Skip'}</button>{/if}<button aria-pressed={on} onclick={() => tick(t)}>{on ? `Watched ${day(new Date(progress.seenAt(t)).toLocaleDateString('sv'))}` : t.seasons ? 'Mark all watched' : 'Mark as watched'}</button></div>{/if}
			{#if next}<a class="nv" href="/{next.id}" data-sveltekit-replacestate aria-label="After this: {next.label}">{#key next.id}<Poster t={next} sizes="60px" />{/key}<span>{next.short}</span></a>{:else}<span></span>{/if}
		</div>
	{/key}
</main>
