<script lang="ts">
	import Preview from './Preview.svelte';
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import { T } from '#lib/lang.svelte.ts';
	import Legal from './Legal.svelte';
	import { COMING, OUT, factsOf, orderList } from '#lib/seo.ts';
	import { ROWS, yearName, type Order } from '#lib/titles.ts';
	/** One order as a plain numbered list: quick to read, to print, and for search engines */
	let { order }: { order: Order } = $props();
	const back = getContext<() => void>('home');
	const story = $derived(order === 'story'), path = $derived(story ? '/chronological-order' : '/release-order');
	const name = $derived(story ? 'Marvel movies and series in chronological order' : 'Marvel movies and series in release order');
	const about = $derived(story ? `All ${OUT} Marvel films, series and specials in the order the story takes place, from ancient Wakanda to today, plus ${COMING} coming titles.` : `All ${OUT} Marvel films, series and specials by US release date, each with its phase in the MCU, plus ${COMING} coming titles.`);
	/* On the page in the chosen language, for search engines always the same */
	const lead = $derived(T(story ? 'All {out} Marvel films, series and specials in the order the story takes place, from ancient Wakanda to today, plus {coming} coming titles.' : 'All {out} Marvel films, series and specials by US release date, each with its phase in the MCU, plus {coming} coming titles.', { out: OUT, coming: COMING }));
	/* Years as headings. Phases stand with each title: many titles released in between belong to none. */
	const parts = $derived.by(() => {
		const all: { key: string; name: string; from: number; list: { id: string; label: string; facts: string }[] }[] = [];
		for (const r of ROWS[order]) {
			if (r.type === 'title') { const p = all.at(-1)!; if (!p.list.length) p.from = r.index + 1; p.list.push({ id: r.title.id, label: r.title.label, facts: factsOf(r.title).replace(/(\d) (h|min)\b/g, '$1\u00a0$2').replace(/Phase (\d)/, 'Phase\u00a0$1') }); }
			else if (r.type === 'year') all.push({ key: r.key, name: r.text, from: 0, list: [] });
		}
		return all.filter((p) => p.list.length);
	});
</script>

<svelte:head>
	<title>{name} | MCU Guide</title>
	<meta name="description" content={about} />
	{@html orderList(page.url.origin, order, name, path)}
</svelte:head>
<Preview title={name} {about} />
<main id="paper">
	<nav class="top"><a href="/" onclick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); back(); }}><i></i>{T('Timeline')}</a></nav>
	<nav class="seg" aria-label={T('Order')}><a href="/chronological-order" data-sveltekit-replacestate aria-current={story ? 'page' : undefined}>{T('Story')}</a><a href="/release-order" data-sveltekit-replacestate aria-current={story ? undefined : 'page'}>{T('Release')}</a></nav>
	<article class="orders"><h1>{T(name)}</h1><p class="lead">{lead}</p>
		{#each parts as p (p.key)}<h2>{yearName(p.name)}</h2><ol start={p.from}>{#each p.list as t (t.id)}<li><a href="/{t.id}">{t.label}</a><small>{t.facts}</small></li>{/each}</ol>{/each}
	</article>
	<Legal slim />
</main>
