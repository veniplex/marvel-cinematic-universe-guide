/** Which universe each title belongs to, and which title really leads to which. */
export const UNIVERSES = {
	mcu: { color: '#ff4356', name: 'MCU' },
	raimi: { color: '#e879b0', name: 'Spider-Man (2002\u20132007)' },
	webb: { color: '#5b9bff', name: 'The Amazing Spider-Man' },
	sony: { color: '#a08bff', name: 'Sony\u2019s Spider-Man Universe' },
	fox: { color: '#f7be2e', name: 'X-Men universes' },
	ff: { color: '#3cc8f0', name: 'Fantastic Four universe' },
	other: { color: '#48d0a0', name: 'Alternate worlds' }
} as const;
export type Universe = keyof typeof UNIVERSES;

/** Only to tell the phases apart where they stand side by side */
export const PHASE_COLOR = ['', '#5aa2ff', '#35c4bd', '#7bcb62', '#efb53c', '#f0803f', '#cf70e6'];

export interface Strand { universe: Universe; side: -1 | 1; rank: number; color: string }
/** The MCU is the line in the middle. The other universes run beside it, counted from the inside out. */
const LEFT: Universe[] = ['webb', 'raimi', 'sony'];
const RIGHT: Universe[] = ['ff', 'other', 'fox'];
const strand = (side: -1 | 1) => (universe: Universe, rank: number): Strand => ({ universe, side, rank, color: UNIVERSES[universe].color });
export const STRANDS: Strand[] = [...LEFT.map(strand(-1)), ...RIGHT.map(strand(1))];

const TITLES: Partial<Record<Universe, string>> = {
	other: 'marvel-zombies marvel-zombies-the-winter-soldier marvel-zombies-the-fist-of-khonshu marvel-zombies-the-last-guardian what-if-s1 what-if-s2 what-if-s3 your-friendly-neighborhood-spider-man-s1 your-friendly-neighborhood-spider-man-s2 your-friendly-neighborhood-spider-man-s3',
	raimi: 'spider-man spider-man-2 spider-man-3',
	webb: 'the-amazing-spider-man the-amazing-spider-man-2',
	sony: 'venom venom-let-there-be-carnage morbius madame-web venom-the-last-dance kraven-the-hunter',
	fox: 'x-men x-men-2 x-men-the-last-stand x-men-origins-wolverine x-men-first-class the-wolverine x-men-days-of-future-past deadpool x-men-apocalypse logan deadpool-2 dark-phoenix the-new-mutants x-men-animated x-men-97-s1 x-men-97-s2 x-men-97-s3 x-men-97-s4',
	ff: 'the-fantastic-four-first-steps'
};
const HOME = new Map(Object.entries(TITLES).flatMap(([u, ids]) => ids.split(' ').map((id) => [id, u as Universe] as const)));
/** Titles in which universes meet */
const MEET: Record<string, Universe[]> = { 'spider-man-no-way-home': ['mcu', 'raimi', 'webb', 'sony'], 'deadpool-and-wolverine': ['mcu', 'fox'], 'avengers-doomsday': ['mcu', 'fox', 'ff'] };
export const universesOf = (id: string): Universe[] => MEET[id] ?? [HOME.get(id) ?? 'mcu'];

/** Story arcs: neighbours on a line lead directly into each other. */
export const ARCS: string[][] = `
iron-man iron-man-2 the-avengers iron-man-3 avengers-age-of-ultron captain-america-civil-war spider-man-homecoming avengers-infinity-war avengers-endgame
captain-america-the-first-avenger the-avengers captain-america-the-winter-soldier avengers-age-of-ultron captain-america-civil-war avengers-infinity-war avengers-endgame the-falcon-and-the-winter-soldier captain-america-brave-new-world avengers-doomsday avengers-secret-wars
thor the-avengers thor-the-dark-world avengers-age-of-ultron thor-ragnarok avengers-infinity-war avengers-endgame thor-love-and-thunder avengers-doomsday
the-incredible-hulk the-avengers
the-incredible-hulk captain-america-brave-new-world
avengers-endgame she-hulk
captain-america-the-first-avenger agent-carter-one-shot agent-carter-s1 agent-carter-s2
captain-america-civil-war black-widow avengers-infinity-war
black-widow hawkeye thunderbolts avengers-doomsday
avengers-endgame hawkeye echo daredevil-born-again-s1
the-falcon-and-the-winter-soldier thunderbolts
ant-man-and-the-wasp thunderbolts
the-avengers agents-of-shield-s1 agents-of-shield-s2 agents-of-shield-s3 agents-of-shield-s4 agents-of-shield-s5 agents-of-shield-s6 agents-of-shield-s7
captain-america-the-winter-soldier agents-of-shield-s1
agents-of-shield-s3 inhumans
agents-of-shield-s3 aos-slingshot agents-of-shield-s4
guardians-of-the-galaxy guardians-of-the-galaxy-vol-2 avengers-infinity-war
avengers-endgame thor-love-and-thunder
avengers-endgame guardians-holiday-special guardians-of-the-galaxy-vol-3
guardians-of-the-galaxy i-am-groot-s1 i-am-groot-s2
daredevil-s1 daredevil-s2 the-defenders daredevil-s3 daredevil-born-again-s1 daredevil-born-again-s2 daredevil-born-again-s3
jessica-jones-s1 the-defenders jessica-jones-s2 jessica-jones-s3
jessica-jones-s1 luke-cage-s1 the-defenders luke-cage-s2
iron-fist-s1 the-defenders iron-fist-s2
daredevil-s2 the-punisher-s1 the-punisher-s2 daredevil-born-again-s1 punisher-one-last-kill spider-man-brand-new-day
avengers-age-of-ultron captain-america-civil-war avengers-infinity-war wandavision doctor-strange-multiverse-of-madness
wandavision agatha-all-along
wandavision visionquest
doctor-strange thor-ragnarok
doctor-strange avengers-infinity-war
avengers-endgame spider-man-far-from-home the-daily-bugle spider-man-no-way-home doctor-strange-multiverse-of-madness
spider-man-far-from-home spider-man-no-way-home spider-man-brand-new-day x-men-2028
eyes-of-wakanda black-panther
captain-america-civil-war black-panther avengers-infinity-war
avengers-endgame black-panther-wakanda-forever ironheart
black-panther-wakanda-forever black-panther-3
avengers-secret-wars x-men-2028
shang-chi shang-chi-2
your-friendly-neighborhood-spider-man-s1 your-friendly-neighborhood-spider-man-s2 your-friendly-neighborhood-spider-man-s3
marvel-zombies marvel-zombies-the-winter-soldier marvel-zombies-the-fist-of-khonshu marvel-zombies-the-last-guardian
black-panther-wakanda-forever avengers-doomsday
ant-man whih-newsfront whih-newsfront-s2 captain-america-civil-war ant-man-and-the-wasp avengers-endgame ant-man-quantumania
captain-marvel avengers-endgame
captain-marvel wandavision the-marvels
ms-marvel the-marvels
captain-marvel secret-invasion
captain-marvel the-marvels
iron-man-3 all-hail-the-king shang-chi wonder-man
avengers-endgame eternals captain-america-brave-new-world
shang-chi avengers-doomsday
runaways-s1 runaways-s2 runaways-s3
cloak-and-dagger-s1 cloak-and-dagger-s2 runaways-s3
iron-man-2 a-funny-thing-happened-thors-hammer thor
the-incredible-hulk the-consultant the-avengers
the-avengers item-47
avengers-age-of-ultron team-thor team-thor-part-2 thor-ragnarok team-darryl
x-men-first-class x-men-days-of-future-past x-men-apocalypse dark-phoenix
x-men-origins-wolverine x-men x-men-2 x-men-the-last-stand the-wolverine logan
x-men-the-last-stand avengers-doomsday
x-men-apocalypse the-new-mutants
deadpool deadpool-2 deadpool-and-wolverine logan
x-men-animated x-men-97-s1 x-men-97-s2 x-men-97-s3 x-men-97-s4
spider-man spider-man-2 spider-man-3 spider-man-no-way-home
the-amazing-spider-man the-amazing-spider-man-2 spider-man-no-way-home
venom venom-let-there-be-carnage spider-man-no-way-home venom-the-last-dance
morbius spider-man-no-way-home
avengers-endgame loki-s1 loki-s2 deadpool-and-wolverine
loki-s2 avengers-doomsday
loki-s1 what-if-s1 what-if-s2 what-if-s3
what-if-s1 marvel-zombies
the-fantastic-four-first-steps avengers-doomsday`
	.trim()
	.split('\n')
	.map((line) => line.split(' '));

const words = (s: string) => new Set(s.split(' '));
/** Short films and clips */
export const SHORTS = words('agent-carter-one-shot a-funny-thing-happened-thors-hammer the-consultant item-47 all-hail-the-king i-am-groot-s1 i-am-groot-s2 whih-newsfront whih-newsfront-s2 team-thor team-thor-part-2 team-darryl aos-slingshot the-daily-bugle');
/** Those Marvel released as "Marvel One-Shots" */
export const ONE_SHOTS = words('the-consultant a-funny-thing-happened-thors-hammer item-47 agent-carter-one-shot all-hail-the-king');
export const WEB_SERIES = words('whih-newsfront whih-newsfront-s2 aos-slingshot the-daily-bugle');
/** The only titles in the middle: MCU films in which the heroes or whole universes come together, and the last film of each saga (Far From Home, Secret Wars) */
export const EVENTS = words('the-avengers avengers-age-of-ultron captain-america-civil-war avengers-infinity-war avengers-endgame spider-man-far-from-home spider-man-no-way-home deadpool-and-wolverine avengers-doomsday avengers-secret-wars');
/** Part of the MCU, but Marvel lists them in no phase: the older Marvel Television series, One-Shots and promotional clips */
export const NO_PHASE = /^(agent-carter|agents-of-shield|aos-|inhumans|runaways|cloak|helstrom|daredevil-s|jessica|luke-cage|iron-fist|the-defenders|the-punisher|the-consultant|a-funny-thing|item-47|all-hail-the-king|team-thor|team-darryl|whih|the-daily-bugle)/;
/** Sort year where the setting names no clear one */
export const SORT_YEAR: Record<string, number> = { 'eyes-of-wakanda': -1, 'x-men-animated': 1992.5, 'x-men-97-s2': 1997.5, 'x-men-97-s3': 1997.6, 'x-men-97-s4': 1997.7, 'your-friendly-neighborhood-spider-man-s2': 2016.5, 'your-friendly-neighborhood-spider-man-s3': 2016.6, 'marvel-zombies-the-winter-soldier': 2023.36, 'marvel-zombies-the-fist-of-khonshu': 2023.37, 'marvel-zombies-the-last-guardian': 2023.38, 'avengers-endgame': 2018.9, 'agents-of-shield-s7': 2019.5, 'loki-s1': 2023.1, 'loki-s2': 2023.2, 'what-if-s1': 2023.3, 'marvel-zombies': 2023.35, 'what-if-s2': 2023.4, 'what-if-s3': 2023.5, helstrom: 2019.9, 'werewolf-by-night': 2025.5, 'daredevil-born-again-s3': 9998, 'avengers-secret-wars': 9999, 'x-men-2028': 10000, 'ghost-rider': 10000, 'black-panther-3': 10000, zodiac: 10000, 'armor-wars': 10000, 'shang-chi-2': 10000 };
/** Phase as Marvel assigns it, only for titles that officially belong to one */
export const phaseOf = (id: string, phase?: number) => (['mcu', 'ff', 'other'].includes(universesOf(id)[0]) && !NO_PHASE.test(id) ? phase : undefined);
/** The X-Men strand holds two universes: that of the films and that of the animated series */
export const nameIn = (id: string, u: Universe) => (u !== 'fox' ? UNIVERSES[u].name : /^x-men-(animated|97)/.test(id) ? 'Animated X-Men universe' : 'X-Men universe');
