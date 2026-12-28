# Instructions for AI agents

MCU Guide is a timeline of all Marvel films and series: SvelteKit 3 with Svelte 5 runes, TypeScript, prerendered pages, Firebase only for people who sign in. Small, fast and easy to read matters more than the number of features.

Read before you change something:

- [CONTRIBUTING.md](CONTRIBUTING.md): the way from an issue to a pull request, and the rules for code
- [docs/technical.md](docs/technical.md): where things are, where the data comes from, how accounts work

## Commands

```bash
npm run dev      # http://localhost:4190
npm run check    # types, has to pass without errors and warnings
npm test         # data, progress, account sync, translations
npm run build
```

## Code

- Change only what the issue needs. No refactoring on the side, no options nobody asked for.
- Look for something that already does it before you write it. Styles are in `src/app.css`, look there before you invent a class name.
- Prefer deleting to adding. No new dependency without asking.
- Look at every visible change at 320, 390, 768 and 1440 pixels, in both languages and in both orders.

## Texts

- English in the code, `T('Next up')`, and translated in `src/lib/de.ts`. Prerendered pages and everything for search engines stay English.
- Say it once and briefly. README, docs, issues and commits are English.

## Data

- `src/lib/data` is written by `scripts/update.ts` every day. Change the script or the source, not the result.
- Ids of titles and episodes are keys of people's saved progress, on their devices and in their accounts. Never change or reuse one.
- The keys in `localStorage` that begin with `mcu-timeline` are from the first version and stay.

## Security

- Never write secrets, real names or addresses into code, tests, pictures or commits. Never read or print `.env`.
- The operator's name and address must not end up in a page or a public file, see `src/routes/operator`.
- Backups, stored data and answers of other services are untrusted. Check them where they come in.
- `{@html}` only for text the code itself has built and escaped.
- `firestore.rules`: every account reaches only its own data.

Never push to `main`, publish, or start the data update on GitHub without being asked.
