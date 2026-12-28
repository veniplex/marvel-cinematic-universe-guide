<script lang="ts">
	import { onMount } from 'svelte';
	import { account, type Provider } from '../account.svelte.ts';
	import { T } from '../lang.svelte.ts';
	/** Straight to Google or GitHub. The code comes from this site as soon as the buttons are there, Google is only contacted once one is pressed. */
	onMount(() => { account.fetch(); });
	let { short = false }: { short?: boolean } = $props();
	const ways: [Provider, string][] = [['google', 'Google'], ['github', 'GitHub']];
</script>

<div class={['signin', { short }]}>{#each ways as [id, name] (id)}
	<button aria-label={T('Continue with {name}', { name })} disabled={account.busy} onpointerdown={() => account.prepare()?.catch(() => {})} onclick={() => account.signIn(id)}>{#if id === 'google'}<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.600z" /><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .7-2.300 1.100-3.900 1.100-3 0-5.500-2-6.400-4.700H1.800v3A11.500 11.500 0 0 0 12 23.500z" /><path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z" /><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.800l3.800 3C6.500 7.100 9 5.100 12 5.100z" /></svg>{:else}<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.530 15.590c.4.070.550-.170.550-.380v-1.490c-2.230.480-2.700-.950-2.700-.950-.360-.920-.890-1.170-.890-1.170-.730-.500.050-.490.050-.490.800.060 1.230.830 1.230.830.720 1.220 1.880.870 2.340.660.070-.520.280-.870.510-1.070-1.780-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.600 7.600 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480v2.200c0 .210.150.460.550.380A8 8 0 0 0 8 0z" /></svg>{/if}{short ? name : T('Continue with {name}', { name })}</button>
{/each}</div>
