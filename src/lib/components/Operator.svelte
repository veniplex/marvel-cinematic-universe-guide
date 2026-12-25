<script lang="ts">
	const o = __OPERATOR__;
</script>

{#if o.name && o.address.length && o.email}
	<address>{o.name}{#each o.address as line (line)}<br />{line}{/each}<br /><a href="mailto:{o.email}">{o.email}</a></address>
{:else}
	<p class="gap">Name, address and email of the operator are still missing (PUBLIC_OPERATOR_… in .env). The site must not go online without them.</p>
{/if}
