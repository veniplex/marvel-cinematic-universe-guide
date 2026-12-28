<script lang="ts">
	import { account, accountsEnabled } from '../account.svelte.ts';
	import { LANGS, T, lang, type Lang } from '../lang.svelte.ts';
	import { tick } from 'svelte';
	import { progress } from '../progress.svelte.ts';
	import { ALL, BADGES, earned, hours, minutesLeft } from '../stats.ts';
	import { TITLES } from '../titles.ts';
	import Drop from './Drop.svelte';
	import Face from './Face.svelte';
	import SignIn from './SignIn.svelte';
	import { GLOBE, speak } from './Tongue.svelte';

	let drop: Drop, open = $state(false), /** The list of languages takes the place of the menu */ tongues = $state(false), box = $state<HTMLElement>();
	async function turn(on: boolean) { tongues = on; await tick(); box?.querySelector<HTMLElement>(on ? '[aria-checked=true]' : '.tongues')?.focus({ preventScroll: !on }); }
	/** Up and down through the languages */
	function step(e: KeyboardEvent) { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const all = [...box!.querySelectorAll<HTMLElement>('[role=radio]')]; all[(all.indexOf(document.activeElement as HTMLElement) + d + all.length) % all.length].focus(); }
	export const close = () => drop.close();
	const signedIn = $derived(!!progress.owner || !!account.user);
	const links = $derived([
		['/achievements', 'Achievements', `${BADGES.filter(earned).length}/${BADGES.length}`, 'M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.200 4.500 3.700 5M16 5.500h3.500c0 3-1.200 4.500-3.700 5M12 14v3.500M8.500 20h7'],
		['/heroes', 'Heroes', '', 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z'],
		['/diary', 'Diary', '', 'M5 5.500h14v14H5zM5 10h14M9 3.500v4M15 3.500v4'],
		['/settings', 'Settings', '', 'M4 7h9M19 7h1M4 17h1M11 17h9M13.500 7a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M5.500 17a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0']
	]);
</script>

{#snippet sign(d: string)}<svg class="sic" viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>{/snippet}

<Drop bind:this={drop} id="drop-me" label={T('You')} onopen={() => { tongues = false; open = true; }} onclose={() => (open = false)}>
	{#if open}<div bind:this={box}>
		{#if tongues}
			<button class="back" onclick={() => turn(false)}><i></i>{T('Language')}</button>
			<!-- svelte-ignore a11y_interactive_supports_focus -->
			<div class="list" role="radiogroup" aria-label={T('Language')} onkeydown={step}>{#each Object.entries(LANGS) as [l, { name }] (l)}<button role="radio" lang={l} aria-checked={lang.now === l} tabindex={lang.now === l ? 0 : -1} onclick={() => speak(l as Lang).then(() => turn(false))}>{name}</button>{/each}</div>
		{:else}
			<a class="mine1" href="/progress"><span class="ring" style:--part={progress.total / ALL()}><span class="pic2"><Face size={44} /></span></span><span><b>{account.user?.name ?? T('Your progress')}</b><small>{T('{n} of {all} watched', { n: progress.total, all: ALL() })}</small><small>{T('{time} to go', { time: hours(minutesLeft(TITLES)) })}</small></span></a>
			<nav aria-label={T('Your pages')}>{#each links as [to, name, note, d] (to)}<a href="/progress{to}">{@render sign(d)}{T(name)}{#if note}<small>{note}</small>{/if}</a>{/each}
				{#if accountsEnabled && signedIn}<a href="/progress/settings#account">{@render sign('M8.200 9a3.800 3.800 0 1 0 7.600 0a3.800 3.800 0 1 0-7.600 0M5 20c1-4 3.600-5.800 7-5.800s6 1.800 7 5.800')}{T('Your account')}</a>{/if}
				<button class="tongues" aria-label="{T('Language')}: {LANGS[lang.now].name}" onclick={() => turn(true)}>{@render sign(GLOBE)}{T('Language')}<small>{LANGS[lang.now].name}</small><i></i></button></nav>
			{#if accountsEnabled && !signedIn}<div class="join"><p>{T('Sign in to use it on all your devices')}</p><SignIn short />{#if account.error}<p class="error" role="alert">{account.error}</p>{/if}</div>{/if}
		{/if}
	</div>{/if}
</Drop>
