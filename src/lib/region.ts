/** Countries with age ratings and JustWatch links. To add one: put it here and run `npm run update:data`. */
export const REGIONS = { DE: 'Germany', US: 'United States' } as const;
export type Region = keyof typeof REGIONS;

const US_ZONE = /^(US\/|Pacific\/Honolulu|America\/(New_York|Detroit|Chicago|Menominee|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Louisville|Indianapolis|Kentucky\/|Indiana\/|North_Dakota\/))/;
/**
 * The likely country, worked out in the browser from its time zone and languages. Nothing is asked for, looked up or sent.
 * The time zone counts first: many people in Germany use their browser in English.
 */
export function guessRegion(zone = '', languages: readonly string[] = []): Region {
	if (/^Europe\/(Berlin|Busingen)$/.test(zone)) return 'DE'; if (US_ZONE.test(zone)) return 'US';
	for (const l of languages) { const country = l.split('-').at(-1)!; if (country in REGIONS) return country as Region; }
	return languages[0]?.startsWith('de') ? 'DE' : 'US';
}
