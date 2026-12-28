<script lang="ts">
	import { onMount } from 'svelte';
	import { account } from '#lib/account.svelte.ts';
	import { toast } from '#lib/actions.svelte.ts';
	import { current, isEmpty, read, restore, sum, write, type Backup } from '#lib/backup.ts';
	import Account from '#lib/components/Account.svelte';
	import Legal from '#lib/components/Legal.svelte';
	import Tongue from '#lib/components/Tongue.svelte';
	import { T, lang } from '#lib/lang.svelte.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { BY_ID, get } from '#lib/titles.ts';
	import { view } from '#lib/view.svelte.ts';

	let file: HTMLInputElement, dialog: HTMLDialogElement;
	/** What the dialog asks about: a backup that would replace what is here, or clearing it */
	let ask = $state.raw<{ kind: 'import'; b: Backup } | { kind: 'clear' } | null>(null);
	const here = $derived.by(() => current()), any = $derived(!isEmpty(here)), signedIn = $derived(!!progress.owner || !!account.user);
	const left = $derived(Object.keys(progress.skipped).filter((id) => BY_ID.has(id) && !progress.seen(get(id))).length);
	const day = (iso: string) => new Date(iso).toLocaleDateString(lang.locale, { day: 'numeric', month: 'long', year: 'numeric' });

	function save() {
		const url = URL.createObjectURL(new Blob([write()], { type: 'application/json' })), a = Object.assign(document.createElement('a'), { href: url, download: `mcu-guide-backup-${new Date().toLocaleDateString('sv')}.json` });
		document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10_000);
		toast.show({ text: T('Backup saved: {what}', { what: sum(here) }) });
	}
	async function choose() {
		const f = file.files?.[0]; file.value = ''; if (!f) return;
		const b = f.size < 5e6 ? read(await f.text().catch(() => '')) : null;
		if (!b) return toast.show({ text: T('This file is not a backup from this site. Nothing was changed.') });
		if (isEmpty(b)) return toast.show({ text: T('This backup is empty. Nothing was changed.') });
		if (any) { ask = { kind: 'import', b }; dialog.showModal(); } else put(b, T('Backup imported: {what}', { what: sum(b) }));
	}
	function put(b: Backup, text: string) {
		const before = current(), had = any; restore(b); dialog.close();
		toast.show({ text, ...(had ? { action: T('Undo'), run: () => { restore(before); toast.hide(); } } : {}) }, 12_000);
	}
	onMount(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView(); });
</script>

<svelte:head><title>{T('Settings')} | MCU Guide</title></svelte:head>
<h1 class="sr">{T('Settings')}</h1>

{#snippet icon(d: string)}<svg class="sic" viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>{/snippet}

<div class="sets">
	<section><h2>{T('Timeline')}</h2>
		<div class="set">
			<label>{@render icon('M4 4l16 16M9.900 5.800A9 9 0 0 1 12 5.500c5 0 8 4.300 9 6.500a13 13 0 0 1-2.600 3.500M6.300 7.600A13 13 0 0 0 3 12c1 2.200 4 6.500 9 6.500a9 9 0 0 0 4.300-1.100M10 10.200a2.700 2.700 0 0 0 3.800 3.800')}<span>{T('Hide spoilers')}<small>{T('Covers the characters of titles and the pictures and plots of episodes you have not watched')}</small></span><input type="checkbox" role="switch" checked={view.settings.hideSpoilers} onchange={(e) => view.set('hideSpoilers', e.currentTarget.checked)} /></label>
			<label>{@render icon('M4.500 12.500l5 5L19.500 7')}<span>{T('Hide watched titles')}<small>{T('Leaves only what you still have ahead of you. The filter “Watched” still shows them.')}</small></span><input type="checkbox" role="switch" checked={view.settings.hideSeen} onchange={(e) => view.set('hideSeen', e.currentTarget.checked)} /></label>
			<label>{@render icon('M5 6l8 6-8 6zM18 6v12')}<span>{T('Hide skipped titles')}<small>{left ? T('Takes {n} off the timeline', { n: left }) : T('Takes titles you skip off the timeline')}</small></span><input type="checkbox" role="switch" checked={view.settings.hideSkipped} onchange={(e) => view.set('hideSkipped', e.currentTarget.checked)} /></label>
		</div>
	</section>
	<section><h2>{T('Backup')}</h2>
		<div class="set">
			<button disabled={!any} onclick={save}>{@render icon('M12 4v11M7.500 10.800L12 15.200l4.500-4.400M4.500 19.500h15')}<span>{T('Save a backup')}<small>{any ? sum(here) : T('Nothing to save yet')}</small></span></button>
			<button onclick={() => file.click()}>{@render icon('M12 15.500V4.500M7.500 8.800L12 4.400l4.500 4.400M4.500 19.500h15')}<span>{T('Import a backup')}<small>{T('Brings back your progress, ratings, skipped titles and settings')}</small></span></button>
			<button class="bad" disabled={!any} onclick={() => { ask = { kind: 'clear' }; dialog.showModal(); }}>{@render icon('M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.300 10.500v5.500M13.700 10.500v5.500')}<span>{T('Clear all progress')}<small>{T('Removes everything you have watched, rated and skipped')}</small></span></button>
		</div>
		<input bind:this={file} type="file" accept="application/json,.json" aria-label={T('Backup file')} hidden onchange={choose} />
	</section>
	<section class="wide"><h2>{T('Language')}</h2><div class="set pad"><Tongue /></div></section>
	<section class="wide" id="account"><h2>{T(signedIn ? 'Your account' : 'Use it on all your devices')}</h2><div class="set pad"><Account /></div></section>
</div>
<Legal slim />

<dialog class="panel ask" aria-labelledby="ask-title" bind:this={dialog} closedby="any" onclose={() => (ask = null)}>
	{#if ask?.kind === 'import'}
		{const b = $derived(ask.b)}
		<h2 id="ask-title">{T('Replace your progress?')}</h2>
		<p>{T(signedIn ? 'There is already progress in this browser. The backup takes its place, in your account too.' : 'There is already progress in this browser. The backup takes its place.')}</p>
		<dl><div><dt>{T('Now in this browser')}</dt><dd>{sum(here)}</dd></div><div><dt>{b.saved ? T('In the backup from {date}', { date: day(b.saved) }) : T('In the backup')}</dt><dd>{sum(b)}</dd></div></dl>
		<div class="row2"><button class="bad" onclick={() => put(b, T('Backup imported: {what}', { what: sum(b) }))}>{T('Replace')}</button><button onclick={() => dialog.close()}>{T('Cancel')}</button></div>
	{:else if ask}
		<h2 id="ask-title">{T('Clear all progress?')}</h2>
		<p>{T(signedIn ? 'This removes {what}, from your account too. Your settings stay.' : 'This removes {what}. Your settings stay.', { what: sum(here) })}</p>
		<div class="row2"><button class="bad" onclick={() => put({ units: {}, stones: {}, skipped: {} }, T('Everything is cleared'))}>{T('Clear everything')}</button><button onclick={() => dialog.close()}>{T('Cancel')}</button></div>
	{/if}
</dialog>
