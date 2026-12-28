import type { Attachment } from 'svelte/attachments';

let watch: IntersectionObserver | undefined;
/** Pictures that are on screen before they have arrived. Only these shimmer, so nothing moves where nobody looks. */
const seen = () => (watch ??= new IntersectionObserver((all) => { for (const e of all) { const i = e.target as HTMLElement; if (i.dataset.wait !== undefined) i.dataset.wait = e.isIntersecting ? 'on' : ''; } }));

/** A picture with a placeholder: it shimmers until the picture is there, which then fades in. Whatever is there already, or arrives off screen, simply stands there. `data-low`: a small version, most likely here already from a card, that stands in until then. */
export const soft: Attachment<HTMLImageElement> = (img) => {
	if (img.complete) return;
	img.dataset.wait = ''; seen().observe(img);
	const small = img.dataset.low ? Object.assign(new Image(), { src: img.dataset.low }) : null; if (small) img.style.setProperty('--low', `url(${img.dataset.low})`);
	const stop = () => { seen().unobserve(img); delete img.dataset.wait; img.removeEventListener('load', there); img.removeEventListener('error', stop); };
	const there = () => { const late = img.dataset.wait === 'on' && img.loading !== 'eager' /* the very first picture should not lose a moment */ && !(small?.complete && small.naturalWidth); stop(); if (late && !matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); };
	img.addEventListener('load', there); img.addEventListener('error', stop);
	return stop;
};

const asked = new Set<string>();
/** Fetches pictures ahead of time, as soon as somebody reaches for what will show them. Not for people who save data. */
export function warm(list: { src: string; srcset?: string; sizes?: string }[]) {
	if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
	for (const p of list) { if (asked.has(p.src)) continue; asked.add(p.src); const i = new Image(); i.decoding = 'async'; if (p.sizes) i.sizes = p.sizes; if (p.srcset) i.srcset = p.srcset; i.src = p.src; }
}

/** The files behind a poster and a still, in one place, so that what is fetched ahead is what gets shown */
const files = (kind: string, id: string, a: number, b: number) => ({ src: `/img/${kind}/${id}-${a}.avif`, srcset: `/img/${kind}/${id}-${a}.avif ${a}w, /img/${kind}/${id}-${b}.avif ${b}w` });
export const poster = (id: string) => files('poster', id, 300, 600);
export const still = (id: string) => files('still', id, 640, 1280);
export const POSTER_BESIDE = '(min-width: 800px) 320px, 100vw', POSTER_BEHIND = '(max-width: 799px) 140vw, 1px', STILL_BEHIND = '(min-width: 800px) 100vw, 220vw';
/** Round picture to choose for the profile. Browsers keep pictures for a long time: count up when they are made anew. */
export const facePic = (id: string) => `/img/me/${id}.avif?2`;
export const heroPic = (c: { id: string; pic?: string; hero?: boolean }) => ({ src: c.hero ? `/img/hero/${c.id}.avif` : `/img/face/${c.pic}.avif` });
