<script lang="ts">
	import { account } from '../account.svelte.ts';
	import { view } from '../view.svelte.ts';
	/** The person's picture: the character they chose, or the photo of their account, or nobody yet */
	let { size }: { size: number } = $props();
</script>

{#if view.settings.hero}<img src="/img/me/{view.settings.hero}.avif" alt="" width={size} height={size} />
{:else if account.user?.photo}<img src={account.user.photo} alt="" width={size} height={size} referrerpolicy="no-referrer" />
{:else}<svg class="nobody" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="3.800" /><path d="M5 20c1-4 3.600-5.800 7-5.800s6 1.800 7 5.800" /></svg>{/if}
