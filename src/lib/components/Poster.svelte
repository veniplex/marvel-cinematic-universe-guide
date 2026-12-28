<script lang="ts">
	import { poster, soft } from '../soft.ts';
	import type { Title } from '../titles.ts';
	let { t, sizes, eager = false, main = eager }: { t: Title; sizes: string; eager?: boolean; /** The picture the page is about: loaded before the others, and until then the small one from its card stands in. Lazy all the same if it may be hidden */ main?: boolean } = $props();
</script>

<img {...poster(t.id)} {sizes} data-low={main && !eager ? `/img/poster/${t.id}-300.avif` : undefined} {@attach soft} width="600" height="900" alt="" loading={eager ? 'eager' : 'lazy'} fetchpriority={main ? 'high' : undefined} decoding="async" />
