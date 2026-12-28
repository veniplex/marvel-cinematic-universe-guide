import { COMING, OUT, factsOf } from '#lib/seo.ts';
import { ORDERS, SAGAS, phaseTitles, type Order } from '#lib/titles.ts';
export const prerender = true;
/** The whole timeline as text, for AI assistants (llmstxt.org) */
const list = (origin: string, order: Order) => ORDERS[order].map((t, i) => `${i + 1}. [${t.label}](${origin}/${t.id}): ${factsOf(t)}`).join('\n');
export const GET = ({ url: { origin } }: { url: URL }) => new Response(`# MCU Guide

> Every Marvel film, series, special and short in one timeline, in story order and in release order: ${OUT} released titles and ${COMING} announced ones. Free, without ads, and a private hobby project, not connected with Marvel or Disney.

The site answers in which order to watch Marvel, what to watch before a title, where a title sits in the story and how long everything takes. Every title links to JustWatch for where it is streaming. Visitors can tick off what they have watched, with or without an account.

"Story order" is the order in which the events take place. "Release order" is the order in which the titles came out. Phases and sagas are Marvel's grouping of releases, so they only make sense in release order. Titles outside the main MCU line (the X-Men films by Fox, the Spider-Man films by Sony, older series) are named with their own universe. Dates are US releases.

## Pages

- [Timeline](${origin}/): interactive, with filters and progress
- [Chronological order](${origin}/chronological-order): the list below as a page
- [Release order](${origin}/release-order): by US release date

## Phases

${SAGAS.map((s) => s.phases.map((p) => { const l = phaseTitles(p); return `- Phase ${p} (${s.name}): ${l[0].label} to ${l.at(-1)!.label}, ${l.length} titles`; }).join('\n')).join('\n')}

## Story order

${list(origin, 'story')}

## Release order

${list(origin, 'release')}
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
