# MCU Guide

All 149 Marvel films, series, specials and shorts on one timeline, in story order or release order, with watch tracking. 15 of them are announced and still to come.

Built with SvelteKit 3, Svelte 5, Vite 8, TypeScript 7 and Firebase 13. Every page is prerendered.

```
npm install
npm run dev       # http://localhost:4190
npm run check     # types
npm test          # data, progress and account sync
npm run build
```

## Going online

1. Fill in `.env` from `.env.example` (on Vercel: project settings, Environment Variables). Every value is explained there.
2. `npm run release:check` says what is still missing.
3. Add the TMDB and OMDb keys as GitHub secrets `TMDB_API_KEY` and `OMDB_API_KEY` for the automatic updates.
4. Firebase console: the address must be under Authentication > Settings > Authorized domains.

Put it online under the address of the earlier version and nobody notices the change: accounts, sign-ins and the chosen order carry over, and the new service worker replaces the old one.

5. Optional: prove to Google Search Console and Bing Webmaster Tools that the site is yours (see `.env.example`) and submit `/sitemap.xml` there.

On Windows, `npm run build` leaves out the output for Vercel, which needs symbolic links. Vercel builds it itself.

## Search engines, AI assistants and personal data

The timeline is meant to be found: every page is complete HTML with structured data (`src/lib/seo.ts`), `/chronological-order` and `/release-order` are plain lists, `/llms.txt` is the whole timeline as text, and `/sitemap.xml` lists it all.

The operator's personal data is not. Name, address and email (`OPERATOR_…`) stay on the server and are in no page, script or public file:

- `src/routes/operator` hands them out scrambled, and only to a request a real browser makes from the open page. Known crawlers, AI agents and tools are turned away (`src/lib/server/visitor.ts`).
- `/legal` and `/privacy` are `noindex` in the page and in the response header, blocked in `robots.txt`, and missing from the sitemap. Google, Bing and other search engines may open them only because they would not see the `noindex` otherwise. They still get no contact details.

This stops automatic collection, not a person who opens the page: the law requires the details to be readable there.

## Data

`.github/workflows/update-data.yml` refreshes everything every day, runs the tests and commits. A trailer stays until it goes offline; those checked by hand are in `scripts/trailers.ts`. By hand:

```
npm run update:trailers  # chooses every trailer again
npm run update:ratings   # IMDb, Rotten Tomatoes, Metacritic
npm run update:data      # English and German texts, dates, episodes, running times, age ratings, missing and dead trailers
npm run update:justwatch # JustWatch pages that are still missing (part of update:data)
npm run check:links      # opens every link and checks that it leads to the right title
```

A failed answer never removes a known value, and a finished season never changes its number of episodes. Countries with age ratings and JustWatch links are listed in `src/lib/region.ts`.

New title: add a line to `titles.json` in story order, its universe and arcs to `universes.ts`, its poster to `.cache/posters/<id>.jpg`, then `npm run update:data`, `npm run add -- <id>`, `node scripts/characters.ts`, `node scripts/cards.ts`, `python scripts/images.py`, `python scripts/people.py`. A date may be a day, a month (`2027-10`) or a year (`2028`).

## Accounts

Copy `.env.example` to `.env` and fill in the Firebase web config. Without it the app works fully, but only saves on the device.

- Sign-in: Google and GitHub. New hosts must be added in the Firebase console under Authentication > Settings > Authorized domains.
- `users/{uid}/watched/{unit}`: one document per watched title or episode, same keys as mcu.guide.
- `users/{uid}`: `sortMode`, `stones` (own rating, one to six Infinity Stones, see `src/lib/stones.ts`), `skipped`; accounts of the earlier version also hold `locale`, `theme` and `filters`, which stay untouched. Rules: `firestore.rules`.

`SITE_URL` sets the address used in share images (on Vercel the production address is used).

## Where things are

- `src/lib/titles.ts`: data, both orders, phases, search
- `src/lib/universes.ts`: universes and story arcs
- `src/lib/strands.ts`: placement of the titles and drawing of the strands
- `src/lib/view.svelte.ts`: filters and settings, saved on this device only
- `src/lib/stats.ts`: time left, achievements, what a title builds on
- `src/lib/progress.svelte.ts`, `sync.ts`, `account.svelte.ts`: progress on the device and in the account
- `src/lib/data/`: titles and one file of details per title
- `scripts/images.py`: builds pictures
- `src/lib/de.ts`: German for every text of the site, by its English. In the code a text is written as `T('Next up')`; `tests/lang.test.ts` fails when a translation is missing.
- `src/lib/data/de`: descriptions, taglines, episode plots and episode names in German, from TMDB with every `update:data`. Texts TMDB does not have in German are translated from the English ones until it does; what is missing altogether shows in English.
- `scripts/icons.py`: draws the app icons from `scripts/app-icon.svg` (the logo in the header, `Logo.svelte`, is the same drawing) and the small icon for browser tabs, without the letters, from `static/favicon.svg`
- `scripts/share.py`: builds the preview pictures for shared links (1200 x 630), one per title and one for the timeline. Run it after adding or renaming a title
- `scripts/tmdb.ts`, then `characters.ts`, then `people.py`: cast, credits, episode texts, characters and their pictures (needs a TMDB key: `npm run add`)
- `scripts/heroes.json`: which poster each character picture is cut from, picked by hand. `heroes.py` builds the pictures, `cards.ts` links them to the cast and collects what cards and search need (`scripts/heroes.ts` fetches small posters to pick from)

## License

Non-commercial, attribution required, see `LICENSE`. Unofficial fan project. Images and data from TMDB, not endorsed or certified by TMDB.
