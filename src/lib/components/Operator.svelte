<script lang="ts" module>
	/** Name, lines of the address, email. Kept in memory only, never stored. */
	let known: [string, string[], string] | undefined;
</script>
<script lang="ts">
	import { T } from '../lang.svelte.ts';
	import { onMount } from 'svelte';
	/** Who runs the site. Fetched by a real browser and written into the page there, see src/routes/operator. */
	let who = $state.raw(known), phase = $state<'wait' | 'ask' | 'missing' | 'failed'>('wait');
	async function load() {
		phase = 'wait';
		try {
			const r = await fetch('/operator', { method: 'POST', body: '{}', headers: { 'x-reader': '1', 'content-type': 'application/json' }, cache: 'no-store' });
			if (!r.ok) { phase = r.status === 501 ? 'missing' : 'failed'; return; }
			const all = Uint8Array.from(atob(await r.text()), (c) => c.charCodeAt(0)), key = all.slice(0, 24);
			who = known = JSON.parse(new TextDecoder().decode(all.slice(24).map((b, i) => b ^ key[i % 24] ^ (i & 255))));
		} catch { phase = 'failed'; }
	}
	/* A browser that says it is driven by a script has to press the button */
	onMount(() => { if (known) return; if (navigator.webdriver) phase = 'ask'; else load(); });
</script>

<div class="operator" data-nosnippet>
	{#if who}
		<address>{who[0]}{#each who[1] as line (line)}<br />{line}{/each}<br /><a href="mailto:{who[2]}" rel="nofollow">{who[2]}</a></address>
	{:else if phase === 'wait'}<p class="wait" role="status">{T('Loading contact details')}</p>
	{:else if phase === 'ask'}<button class="plain" onclick={load}>{T('Show contact details')}</button>
	{:else if phase === 'failed'}<p class="gap">{T('The contact details could not be loaded. They need a connection and an ordinary browser, automated tools do not get them.')} <button onclick={load}>{T('Try again')}</button></p>
	{:else}<p class="gap">Name, address and email of the operator are still missing (OPERATOR_… in .env). The site must not go online without them.</p>{/if}
	<noscript><p class="gap">The contact details are protected against automated collection. Please turn on JavaScript to see them.</p></noscript>
</div>
