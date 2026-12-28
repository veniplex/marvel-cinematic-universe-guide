# Contributing

Nice that you are here! You don't have to be a programmer: a good source for the place of a title helps as much as code.

## How we work

1. **First an issue.** [Open one](https://github.com/veniplex/marvel-cinematic-universe-guide/issues/new/choose) and fill in the form. Look first if there is one already. A typo needs none.
2. **Then a short OK**, so nobody builds something for nothing. If you want to do it yourself, say so there.
3. **Then a pull request** with `Fixes #12` and the number of the issue. One issue, one pull request.

Only the maintainer, [@veniplex](https://github.com/veniplex), can write to this repository. You work in your own copy, a **fork**, and ask for your change to be taken over.

## Help without code

- **Correct the order.** With a source: the official timeline, an interview, or a scene with its time.
- **Correct a text of the site.** Open [`src/lib/de.ts`](src/lib/de.ts), click the pen, change the German text on the right of the colon. Leave `{n}` and the like as they are, the site puts something in there.
- **Correct a description or a picture.** Those come from [TMDB](https://www.themoviedb.org). Correct them there, and they usually arrive here with the next daily update.

## Start it

You need [Git](https://git-scm.com) and [Node 24](https://nodejs.org). Click **Fork** on the project page, then:

```bash
git clone https://github.com/YOUR-NAME/marvel-cinematic-universe-guide.git
cd marvel-cinematic-universe-guide
npm install
npm run dev
```

Open http://localhost:4190. No keys are needed. Without the Firebase values the sign-in is hidden, everything else works.

## Your change

```bash
git switch -c fix-order-of-loki
npm run check
npm test
npm run build
git add .
git commit -m "Loki: move season 2 behind Quantumania"
git push -u origin fix-order-of-loki
```

Then open the pull request on GitHub. A red cross is no drama: click **Details**, the last lines say what is wrong.

New title? The steps are in [docs/technical.md](docs/technical.md#data).

## Rules for code

- **Keep it small and simple.** Change only what the issue needs, and write it like the code around it.
- **Code and comments are in English.** A comment says why, not what.
- **Texts of the site** are English in the code, `T('Next up')`, and translated in `src/lib/de.ts`. The tests find what is missing.
- **Don't edit what the update writes.** Descriptions, ratings and dates in `src/lib/data` are replaced every day.
- **Never rename the id of a title or episode.** People's progress is stored under it.
- **No new dependency** without a good reason.
- **No secrets** and nothing private.

AI is welcome, [AGENTS.md](AGENTS.md) has the rules for agents. It is still your pull request: you have read every line and can explain it.

By contributing you agree that your work is published under the [license](LICENSE) of this project and the terms in [NOTICE.md](NOTICE.md).
