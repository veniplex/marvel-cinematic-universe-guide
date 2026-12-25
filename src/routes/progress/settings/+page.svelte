<script lang="ts">
	import { onMount } from 'svelte';
	import { account } from '#lib/account.svelte.ts';
	import { toast } from '#lib/actions.svelte.ts';
	import Account from '#lib/components/Account.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Legal from '#lib/components/Legal.svelte';
	import Rail from '#lib/components/Rail.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { CHARACTERS, plural } from '#lib/titles.ts';
	import { REGIONS, type Region } from '#lib/region.ts';
	import { view } from '#lib/view.svelte.ts';

	const heroes = CHARACTERS.filter((c) => c.hero);
	let sure = $state(false), file: HTMLInputElement;
	const any = $derived(Object.keys(progress.units).length + Object.keys(progress.ratings).length > 0);
	function save() {
		const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mcu-timeline', units: progress.units, ratings: progress.ratings, skipped: progress.skipped })], { type: 'application/json' }));
		Object.assign(document.createElement('a'), { href: url, download: 'mcu-timeline-progress.json' }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	async function open() {
		const f = file.files?.[0]; file.value = ''; if (!f) return;
		try { const s = JSON.parse(await f.text()); if (s?.app !== 'mcu-timeline') throw 0; const n = progress.import(s); toast.show({ text: n ? `${plural(n, 'entry').replace('entrys', 'entries')} added` : 'Everything in this file is already here' }); }
		catch { toast.show({ text: 'This is not a backup from this site' }); }
	}
	onMount(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView(); });
</script>

<svelte:head><title>Settings | MCU Timeline</title></svelte:head>
<h1 class="sr">Settings</h1>
<section class="box"><h2>{account.user || progress.owner ? 'Your account' : 'Use it on all your devices'}</h2><Account /></section>
<section class="box" id="hero"><h2>Your hero</h2><p class="lead">Stands for you at the top of the timeline.</p>
	<Rail label="Your hero" focus="[aria-pressed=true]">{#each heroes as c (c.id)}<button class="hero" aria-pressed={view.settings.hero === c.id} onclick={() => view.set('hero', view.settings.hero === c.id ? '' : c.id)}><Hero {c} /></button>{/each}</Rail>
</section>
<section class="box opts"><h2>Timeline</h2>
	<label><span>Hide spoilers<small>Pictures and texts of episodes you have not watched stay covered</small></span><input type="checkbox" role="switch" checked={view.settings.hideSpoilers} onchange={(e) => view.set('hideSpoilers', e.currentTarget.checked)} /></label>
	<label><span>Hide skipped titles<small>They disappear from the timeline until you turn this off</small></span><input type="checkbox" role="switch" checked={view.settings.hideSkipped} onchange={(e) => view.set('hideSkipped', e.currentTarget.checked)} /></label>
</section>
<section class="box" id="region"><h2>Where you watch</h2><p class="lead">Streaming services and age ratings are shown for this country.</p>
	<div class="seg" role="group" aria-label="Country">{#each Object.entries(REGIONS) as [id, name] (id)}<button aria-pressed={view.region === id} onclick={() => view.set('region', id as Region)}>{name}</button>{/each}</div>
</section>
<section class="box"><h2>Your data</h2><p class="lead">A backup holds everything you have watched, rated and skipped.</p>
	<div class="row2"><button disabled={!any} onclick={save}>Save a backup</button><button onclick={() => file.click()}>Open a backup</button><input bind:this={file} type="file" accept="application/json,.json" hidden onchange={open} />
		{#if any}{#if sure}<button class="bad" onclick={() => { progress.reset(); sure = false; }}>Yes, clear everything</button><button onclick={() => (sure = false)}>Keep it</button>{:else}<button onclick={() => (sure = true)}>Clear watched titles</button>{/if}{/if}</div>
</section>
<Legal />
