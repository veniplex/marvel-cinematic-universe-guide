<script lang="ts">
	import Badge from '#lib/components/Badge.svelte';
	import Poster from '#lib/components/Poster.svelte';
	import { T } from '#lib/lang.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { BADGES, badgeAt, earned, hours, minutesLeft, type Badge as B } from '#lib/stats.ts';

	const sets: [string, (b: B) => boolean][] = [['Milestones', (b) => !b.list], ['Phases and sagas', (b) => /^(phase|saga)-/.test(b.id)], ['Teams and universes', (b) => !!b.list && !/^(phase|saga)-/.test(b.id)]];
	const close = $derived(BADGES.filter((b) => !earned(b) && badgeAt(b)).sort((a, b) => badgeAt(b) / b.goal - badgeAt(a) / a.goal).slice(0, 3));
	let dialog: HTMLDialogElement, open = $state.raw<B | null>(null);
	const show = (b: B) => { open = b; dialog.showModal(); };
	const missing = $derived(open?.list?.filter((t) => !progress.seen(t)) ?? []);
</script>

<svelte:head><title>{T('Achievements')} | MCU Guide</title></svelte:head>
<h1 class="sr">{T('Achievements')}</h1>

{#if close.length}
	<section><h2>{T('Almost there')}</h2><ul class="near">{#each close as b (b.id)}<li><button onclick={() => show(b)} style:--u={b.color} style:--part={badgeAt(b) / b.goal}><Badge {b} bare /><span><b>{T(b.name)}</b><small>{T(b.text)}</small><i></i><em>{T('{n} of {all}', { n: badgeAt(b), all: b.goal })}</em></span></button></li>{/each}</ul></section>
{/if}
{#each sets as [name, is] (name)}{const l = $derived(BADGES.filter(is))}
	<section><h2>{T(name)}<small>{T('{n} of {all}', { n: l.filter(earned).length, all: l.length })}</small></h2><ul class="bdgs">{#each l as b (b.id)}<li><button onclick={() => show(b)}><Badge {b} /></button></li>{/each}</ul></section>
{/each}

<dialog class="panel one" aria-label={open && T(open.name)} bind:this={dialog} closedby="any" onclose={() => (open = null)}>
	{#if open}
		<button class="shut" aria-label={T('Close')} onclick={() => dialog.close()}></button>
		<Badge b={open} />
		{#if missing.length}<h3>{T('Still to watch')}<small>{hours(minutesLeft(missing))}</small></h3><ul class="minis">{#each missing as t (t.id)}<li><a href="/{t.id}"><span class="mini"><Poster {t} sizes="44px" /></span><span>{t.label}</span></a></li>{/each}</ul>{/if}
	{/if}
</dialog>
