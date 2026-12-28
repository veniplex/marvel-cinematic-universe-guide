<script lang="ts">
	import { account } from '../account.svelte.ts';
	import { T } from '../lang.svelte.ts';
	import { soft } from '../soft.ts';
	import { CHARACTERS } from '../titles.ts';
	import { view } from '../view.svelte.ts';
	/** Every character from A to Z, to choose a profile picture from */
	const all = [...CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, 'en'));
	let dialog: HTMLDialogElement, open = $state(false);
	export function show() { open = true; dialog.showModal(); requestAnimationFrame(() => dialog.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' })); }
	const pick = (id: string) => { view.set('hero', id); dialog.close(); };
</script>

<dialog class="panel faces" aria-labelledby="faces-title" bind:this={dialog} closedby="any" onclose={() => (open = false)}>
	<header><h2 id="faces-title">{T('Choose your picture')}</h2><button class="shut" aria-label={T('Close')} onclick={() => dialog.close()}></button></header>
	{#if open}
		<div class="crew">
			<button aria-pressed={!view.settings.hero} onclick={() => pick('')}>{#if account.user?.photo}<img src={account.user.photo} alt="" referrerpolicy="no-referrer" />{T('Your photo')}{:else}<svg class="nobody" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="3.800" /><path d="M5 20c1-4 3.600-5.800 7-5.800s6 1.800 7 5.800" /></svg>{T('No picture')}{/if}</button>
			{#each all as c (c.id)}<button aria-pressed={view.settings.hero === c.id} onclick={() => pick(c.id)}><img src="/img/me/{c.id}.avif" alt="" width="256" height="256" loading="lazy" decoding="async" {@attach soft} />{c.name}</button>{/each}
		</div>
	{/if}
</dialog>
