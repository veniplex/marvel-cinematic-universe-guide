<script lang="ts">
	import { T, lang } from '../lang.svelte.ts';
	import { minutesLeft } from '../stats.ts';
	import { TITLES, plural } from '../titles.ts';
	import { MOST_HOURS, view } from '../view.svelte.ts';
	/** Hours a week on a slider, and the day everything is watched when you start today */
	const MARKS = [2, 5, 10, 20, 30, MOST_HOURS];
	let moving = $state<number | null>(null);
	const value = $derived(moving ?? view.settings.hours), left = $derived(minutesLeft(TITLES)), days = $derived(Math.ceil((left / 60 / value) * 7)), weeks = $derived(Math.round(days / 7));
	const end = $derived(new Date(Date.now() + days * 864e5).toLocaleDateString(lang.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
	const at = (h: number) => (h - 1) / (MOST_HOURS - 1), save = (h: number) => { view.set('hours', h); moving = null; };
</script>

<div class="pace" style:--part={at(value)}>
	<p class="rate1"><b>{value}</b> {T(value === 1 ? 'hour a week' : 'hours a week')}</p>
	<input type="range" min="1" max={MOST_HOURS} step="1" {value} aria-label={T('Hours a week')} aria-valuetext={plural(value, 'hour')} oninput={(e) => (moving = +e.currentTarget.value)} onchange={(e) => save(+e.currentTarget.value)} />
	<div class="marks">{#each MARKS as h (h)}<button class={{ on: h === value }} style:--at={at(h)} aria-label="{h} {T('hours a week')}" onclick={() => save(h)}>{h}</button>{/each}</div>
	{#if left < 1}<p>{T('You are up to date with everything that is out.')}</p>{:else}<p>{T('Start today and you are done on')} <b>{end}</b>{weeks > 1 ? `, ${T('in {n} weeks', { n: weeks })}` : ''}.</p>{/if}
</div>
