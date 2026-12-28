<script lang="ts">
	import { account, accountsEnabled } from '../account.svelte.ts';
	import { T } from '../lang.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import { ALL, BADGES, earned, hours, minutesLeft } from '../stats.ts';
	import { TITLES } from '../titles.ts';
	import Drop from './Drop.svelte';
	import Face from './Face.svelte';
	import SignIn from './SignIn.svelte';
	import Tongue from './Tongue.svelte';

	let drop: Drop, open = $state(false);
	export const close = () => drop.close();
	const signedIn = $derived(!!progress.owner || !!account.user);
	const links = $derived([
		['', 'Overview', '', 'M4 19.500V12M9.300 19.500V5M14.700 19.500v-9M20 19.500V8'],
		['/achievements', 'Achievements', T('{n} of {all}', { n: BADGES.filter(earned).length, all: BADGES.length }), 'M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.200 4.500 3.700 5M16 5.500h3.500c0 3-1.200 4.500-3.700 5M12 14v3.500M8.500 20h7'],
		['/heroes', 'Heroes', '', 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z'],
		['/diary', 'Diary', '', 'M5 5.500h14v14H5zM5 10h14M9 3.500v4M15 3.500v4'],
		['/settings', 'Settings', '', 'M4 7h9M19 7h1M4 17h1M11 17h9M13.500 7a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M5.500 17a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0']
	]);
</script>

<Drop bind:this={drop} id="drop-me" label={T('You')} onopen={() => (open = true)} onclose={() => (open = false)}>
	{#if open}
		<a class="mine1" href="/progress"><span class="pic2"><Face size={52} /></span><span><b>{account.user?.name ?? T('Your progress')}</b><small>{T('{n} of {all} watched', { n: progress.total, all: ALL() })}</small></span><span class="tube" style:--part={progress.total / ALL()}></span><small>{T('{time} to go', { time: hours(minutesLeft(TITLES)) })}</small></a>
		<nav aria-label={T('Your pages')}>{#each links as [to, name, note, d] (to)}<a href="/progress{to}"><svg class="sic" viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>{T(name)}{#if note}<small>{note}</small>{/if}</a>{/each}</nav>
		<Tongue />
		{#if accountsEnabled}
			{#if signedIn}<a class="sign" href="/progress/settings#account">{T('Your account')}</a>
			{:else}<div class="join"><p>{T('Sign in to use it on all your devices')}</p><SignIn />{#if account.error}<p class="error" role="alert">{account.error}</p>{/if}<p class="fine">{T('This connects you with Google Firebase.')} <a href="/privacy#account">{T('What is stored')}</a></p></div>{/if}
		{/if}
	{/if}
</Drop>
