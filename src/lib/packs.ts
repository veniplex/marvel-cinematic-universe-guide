import { builtOn } from './stats.ts';
import { TITLES, type Title } from './titles.ts';
import { EVENTS } from './universes.ts';

/** Ready-made picks for the filter */
export interface Pack { id: string; name: string; text: string; /** Title whose picture it uses */ still: string; ids: Set<string> }
const of = (f: (t: Title) => boolean) => new Set(TITLES.filter(f).map((t) => t.id));
export const PACKS: Pack[] = [
	{ id: 'doomsday', name: 'Road to Doomsday', text: 'What the film builds on', still: 'avengers-doomsday', ids: new Set([...builtOn('avengers-doomsday').map((t) => t.id), 'avengers-doomsday']) },
	{ id: 'events', name: 'The ten big films', text: 'Where everyone meets', still: 'avengers-endgame', ids: of((t) => EVENTS.has(t.id)) },
	{ id: 'best', name: 'Fan favourites', text: 'IMDb 8.0 and up', still: 'logan', ids: of((t) => (t.imdb ?? 0) >= 8) },
	{ id: 'spider', name: 'Spider-Man films', text: 'All three Peter Parkers', still: 'spider-man-no-way-home', ids: of((t) => (t.kind === 'film' || t.kind === 'event') && /spider-man/.test(t.id)) }
];
