<script lang="ts">
	/** Round tick: fills with the colour of its universe. `part`: how much of a series has been watched, drawn as an arc */
	let { part = 0 }: { part?: number } = $props();
</script>

<svg class="chk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" />{#if part > 0 && part < 1}<circle class="arc" cx="12" cy="12" r="10.500" pathLength="100" stroke-dasharray="{part * 100} 100" transform="rotate(-90 12 12)" />{/if}<path d="M7.400 12.400l3.100 3.100L16.700 9.200" pathLength="10" /></svg>
