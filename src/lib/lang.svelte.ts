/** Languages of the site: name, how it writes dates and numbers, and its texts. One more language is one more line here, a file like `de.ts`, and texts from TMDB in `data/<language>`, which are optional.
 * The English text in the code is the key, `de.ts` holds the German for it. Where one English word needs two German ones, a hint follows after a bar: "Series|many". */
interface Tongue { name: string; locale: string; words?: () => Promise<{ default: Record<string, string> }> }
export const LANGS = { de: { name: 'Deutsch', locale: 'de-DE', words: () => import('./de.ts') }, en: { name: 'English', locale: 'en-GB' } } satisfies Record<string, Tongue>;
export type Lang = keyof typeof LANGS;
const KEY = 'mcu-lang', known = (l?: string | null): l is Lang => !!l && Object.hasOwn(LANGS, l);

class Language {
	now = $state<Lang>('en');
	private words = $state.raw<Record<string, string>>({});
	/** For dates and numbers */
	locale = $derived(LANGS[this.now].locale);
	/** Before the page comes to life: what was chosen here, or else the language of the browser */
	async load() {
		let l: Lang = 'en';
		try { l = [localStorage.getItem(KEY), navigator.language.slice(0, 2)].find(known) ?? 'en'; } catch { /* no storage: English */ }
		if (l !== this.now) await this.turn(l);
	}
	/** The person chooses */
	async set(l: Lang) { if (await this.turn(l)) try { localStorage.setItem(KEY, l); } catch { /* private mode */ } }
	/** Other languages are only loaded for those who read them */
	private async turn(l: Lang) {
		try { this.words = (await (LANGS[l] as Tongue).words?.())?.default ?? {}; } catch { return false; /* offline: stays as it is */ }
		this.now = l; if (typeof document !== 'undefined') document.documentElement.lang = l; return true;
	}
	find(text: string) { return this.words[text] ?? text.split('|')[0]; }
}
export const lang = new Language();

/** A text in the chosen language. `{n}` and the like are filled in afterwards. */
export const T = (text: string, fill?: Record<string, string | number>) => { const s = lang.find(text); return fill ? s.replace(/\{(\w+)\}/g, (all, k) => String(fill[k] ?? all)) : s; };
/** "1 title", "3 titles". German has both forms in its list, as "title" and "titles". */
export const plural = (n: number, w: string) => `${n.toLocaleString(lang.locale)} ${T(n === 1 ? w : w + 's')}`;
