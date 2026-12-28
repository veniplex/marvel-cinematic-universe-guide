/** Languages of the site. The English text in the code is the key, `de.ts` holds the German for it. Where one English word needs two German ones, a hint follows after a bar: "Series|many". */
export const LANGS = { de: 'Deutsch', en: 'English' } as const;
export type Lang = keyof typeof LANGS;
const KEY = 'mcu-lang';

class Language {
	now = $state<Lang>('en');
	private words = $state.raw<Record<string, string>>({});
	/** For dates and numbers */
	locale = $derived(this.now === 'de' ? 'de-DE' : 'en-GB');
	/** Before the page comes to life: what was chosen here, or else the language of the browser */
	async load() {
		let l: Lang = 'en';
		try { const s = localStorage.getItem(KEY); l = s === 'de' || s === 'en' ? s : navigator.language.startsWith('de') ? 'de' : 'en'; } catch { /* no storage: English */ }
		if (l !== this.now) await this.turn(l);
	}
	/** The person chooses */
	async set(l: Lang) { if (await this.turn(l)) try { localStorage.setItem(KEY, l); } catch { /* private mode */ } }
	/** The German texts are only loaded for those who read them */
	private async turn(l: Lang) {
		try { if (l === 'de' && !this.words.Timeline) this.words = (await import('./de.ts')).default; } catch { return false; /* offline: stays as it is */ }
		this.now = l; if (typeof document !== 'undefined') document.documentElement.lang = l; return true;
	}
	find(text: string) { return (this.now === 'en' ? undefined : this.words[text]) ?? text.split('|')[0]; }
}
export const lang = new Language();

/** A text in the chosen language. `{n}` and the like are filled in afterwards. */
export const T = (text: string, fill?: Record<string, string | number>) => { const s = lang.find(text); return fill ? s.replace(/\{(\w+)\}/g, (all, k) => String(fill[k] ?? all)) : s; };
/** "1 title", "3 titles". German has both forms in its list, as "title" and "titles". */
export const plural = (n: number, w: string) => `${n.toLocaleString(lang.locale)} ${T(n === 1 ? w : w + 's')}`;
