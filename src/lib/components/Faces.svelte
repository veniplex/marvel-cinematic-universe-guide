<script lang="ts">
	import { account } from '../account.svelte.ts';
	import { T } from '../lang.svelte.ts';
	import { facePic, soft } from '../soft.ts';
	import { CHARACTERS, named } from '../titles.ts';
	import { view } from '../view.svelte.ts';
	/** Every character from A to Z, to choose a profile picture from */
	const all = [...CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, 'en'));
	let dialog: HTMLDialogElement, open = $state(false), q = $state('');
	/** By the character or whoever plays it */
	const found = $derived(q.trim() ? all.filter((c) => named(c.name, q) || c.by?.some((n) => named(n, q))) : all);
	export function show() { q = ''; open = true; dialog.showModal(); requestAnimationFrame(() => dialog.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' })); }
	const pick = (id: string) => { view.pick(id); dialog.close(); };
</script>

<dialog class="panel faces" aria-labelledby="faces-title" bind:this={dialog} closedby="any" onclose={() => (open = false)}>
	<header><h2 id="faces-title">{T('Choose your picture')}</h2><input type="search" placeholder={T('Find a character')} aria-label={T('Find a character')} bind:value={q} autocomplete="off" spellcheck="false" enterkeyhint="search" /><button class="shut" aria-label={T('Close')} onclick={() => dialog.close()}></button></header>
	{#if open}
		{#if !found.length}<p class="none">{T('No character called “{q}”.', { q })}</p>{/if}
		<div class="crew">
			{#if !q.trim()}<button aria-pressed={!view.settings.hero} onclick={() => pick('')}>{#if account.photo}<img src={account.photo} alt="" referrerpolicy="no-referrer" />{T('Your photo')}{:else}<svg class="nobody" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="3.800" /><path d="M5 20c1-4 3.600-5.800 7-5.800s6 1.800 7 5.800" /></svg>{T('No picture')}{/if}</button>{/if}
			{#each found as c (c.id)}<button aria-pressed={view.settings.hero === c.id} onclick={() => pick(c.id)}><img src={facePic(c.id)} alt="" width="256" height="256" loading="lazy" decoding="async" {@attach soft} />{c.name}</button>{/each}
		</div>
	{/if}
</dialog>
