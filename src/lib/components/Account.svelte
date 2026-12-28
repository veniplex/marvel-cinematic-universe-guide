<script lang="ts">
	import { toast } from '../actions.svelte.ts';
	import { account, accountsEnabled } from '../account.svelte.ts';
	import { T } from '../lang.svelte.ts';
	import { progress } from '../progress.svelte.ts';
	import SignIn from './SignIn.svelte';

	const signedIn = $derived(!!progress.owner || !!account.user);
	let sure = $state(false);
	async function remove() { if (await account.remove()) toast.show({ text: T('Your account and everything in it is deleted') }); sure = false; }
</script>

<div class="acc">
	{#if accountsEnabled}
		{#if signedIn}
			<div class="who">{#if account.user?.photo}<img src={account.user.photo} alt="" referrerpolicy="no-referrer" width="44" height="44" />{/if}<p>{#if account.user}<b>{account.user.name}</b>{T('Your progress is saved to your account.')}{:else}<b>{T('Signed in')}</b>{T('Connecting to your account')}{/if}</p></div>
		{:else}
			<p>{T('Everything works without an account, your progress is saved on this device. Sign in only if you want it on other devices too.')}</p>
			<SignIn />
			<p class="fine">{T('This connects you with Google Firebase.')} <a href="/privacy#account">{T('What is stored')}</a></p>
		{/if}
		{#if signedIn}<div class="row2"><button disabled={account.busy} onclick={() => account.signOut()}>{T('Sign out')}</button>
			{#if account.user}{#if sure}<button class="bad" disabled={account.busy} onclick={remove}>{T('Yes, delete my account')}</button><button disabled={account.busy} onclick={() => (sure = false)}>{T('Keep it')}</button>{:else}<button onclick={() => (sure = true)}>{T('Delete account')}</button>{/if}{/if}</div>
			{#if sure}<p class="fine">{T('Everything you have watched, rated and skipped is deleted for good. You can save a backup above.')}</p>{/if}{/if}
		<p class="error" role="alert">{account.error}</p>
	{/if}
</div>
