<script lang="ts">
	import { heroPic, soft } from '../soft.ts';
	import type { Character } from '../titles.ts';
	/** Portrait of a character with the name on it */
	let { c }: { c: Character } = $props();
</script>

<img {...heroPic(c)} alt="" width={c.hero ? 320 : 168} height={c.hero ? 400 : 210} loading="lazy" decoding="async" {@attach soft} /><b>{c.name}</b>
