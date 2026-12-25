<script lang="ts">
	import Badge from '#lib/components/Badge.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { BADGES, badgeAt, earned, hours, minutesLeft, type Badge as B } from '#lib/stats.ts';

	const sets: [string, (b: B) => boolean][] = [['Milestones', (b) => !b.list], ['Phases and sagas', (b) => /^(phase|saga)-/.test(b.id)], ['Teams and universes', (b) => !!b.list && !/^(phase|saga)-/.test(b.id)]];
	const close = $derived(BADGES.filter((b) => !earned(b) && badgeAt(b)).sort((a, b) => badgeAt(b) / b.goal - badgeAt(a) / a.goal).slice(0, 3));
	let dialog: HTMLDialogElement, open = $state.raw<B | null>(null);
	const show = (b: B) => { open = b; dialog.showModal(); };
	const missing = $derived(open?.list?.filter((t) => !progress.seen(t)) ?? []);
</script>

<svelte:head><title>Badges | MCU Timeline</title></svelte:head>
<h1 class="sr">Badges</h1>

{#if close.length}
	<section><h2>Almost there</h2><ul class="near">{#each close as b (b.id)}<li><button onclick={() => show(b)} style:--u={b.color} style:--part={badgeAt(b) / b.goal}><Badge {b} bare /><span><b>{b.name}</b><small>{b.text}</small><i></i><em>{badgeAt(b)} of {b.goal}</em></span></button></li>{/each}</ul></section>
{/if}
{#each sets as [name, is] (name)}{const l = $derived(BADGES.filter(is))}
	<section><h2>{name}<small>{l.filter(earned).length} of {l.length}</small></h2><ul class="bdgs">{#each l as b (b.id)}<li><button onclick={() => show(b)}><Badge {b} /></button></li>{/each}</ul></section>
{/each}

<dialog class="panel one" aria-label={open?.name} bind:this={dialog} closedby="any" onclose={() => (open = null)}>
	{#if open}
		<button class="shut" aria-label="Close" onclick={() => dialog.close()}></button>
		<Badge b={open} />
		{#if missing.length}<h3>Still to watch<small>{hours(minutesLeft(missing))}</small></h3><ul class="minis">{#each missing as t (t.id)}<li><a href="/{t.id}"><span class={['mini', { name: t.id === 'the-daily-bugle' }]}>{#if t.id !== 'the-daily-bugle'}<Poster {t} sizes="44px" />{/if}</span><span>{t.label}</span></a></li>{/each}</ul>{/if}
	{/if}
</dialog>
