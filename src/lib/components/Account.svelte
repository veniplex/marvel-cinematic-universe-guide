<script lang="ts">
	import { toast } from '../actions.svelte.ts';
	import { account, accountsEnabled } from '../account.svelte.ts';
	import { progress } from '../progress.svelte.ts';

	const signedIn = $derived(!!progress.owner || !!account.user);
	let wants = $state(false), sure = $state(false);
	function start() { wants = true; account.error = ''; account.prepare()?.catch(() => {}); }
	async function remove() { if (await account.remove()) toast.show({ text: 'Your account and everything in it is deleted' }); sure = false; }
</script>

<div class="acc">
	{#if accountsEnabled}
		{#if signedIn}
			<div class="who">{#if account.user?.photo}<img src={account.user.photo} alt="" referrerpolicy="no-referrer" width="44" height="44" />{/if}<p>{#if account.user}<b>{account.user.name}</b>Your progress is saved to your account.{:else}<b>Signed in</b>Connecting to your account{/if}</p></div>
		{:else}
			<p>Everything works without an account, your progress is saved on this device. Sign in only if you want it on other devices too.</p>
			{#if !wants}<div class="signin"><button onclick={start}>Sign in</button></div>
			{:else}<div class="signin">
				<button disabled={account.busy} onclick={() => account.signIn('google')}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.600z" /><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .7-2.300 1.100-3.900 1.100-3 0-5.500-2-6.400-4.700H1.800v3A11.500 11.500 0 0 0 12 23.500z" /><path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z" /><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.800l3.800 3C6.500 7.100 9 5.100 12 5.100z" /></svg>Continue with Google</button>
				<button disabled={account.busy} onclick={() => account.signIn('github')}><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.530 15.590c.4.070.550-.170.550-.380v-1.490c-2.230.480-2.700-.950-2.700-.950-.360-.920-.890-1.170-.890-1.170-.730-.500.050-.490.050-.490.800.060 1.230.830 1.230.830.720 1.220 1.880.870 2.340.660.070-.520.280-.870.510-1.070-1.780-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.600 7.600 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480v2.200c0 .210.150.460.550.380A8 8 0 0 0 8 0z" /></svg>Continue with GitHub</button>
			</div>
			<p class="fine">This connects you with Google Firebase. <a href="/privacy#account">What is stored</a></p>{/if}
		{/if}
		{#if signedIn}<div class="row2"><button disabled={account.busy} onclick={() => account.signOut()}>Sign out</button>
			{#if account.user}{#if sure}<button class="bad" disabled={account.busy} onclick={remove}>Yes, delete my account</button><button disabled={account.busy} onclick={() => (sure = false)}>Keep it</button>{:else}<button onclick={() => (sure = true)}>Delete account</button>{/if}{/if}</div>
			{#if sure}<p class="fine">Everything you have watched, rated and skipped is deleted for good. A backup can be saved further down.</p>{/if}{/if}
		<p class="error" role="alert">{account.error}</p>
	{/if}
</div>
