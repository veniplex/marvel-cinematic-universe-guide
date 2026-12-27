/** Everybody once, with the people they stand for: the best known first */
export const TEAMS: { name: string; ids: string[] }[] = ([
	['The Avengers', 'iron-man captain-america thor hulk black-widow hawkeye spider-man doctor-strange black-panther captain-marvel scarlet-witch vision ant-man wasp sam-wilson bucky-barnes war-machine'],
	['A new generation', 'shang-chi ms-marvel moon-knight she-hulk kate-bishop shuri okoye valkyrie monica-rambeau wong'],
	['Thunderbolts', 'yelena-belova red-guardian john-walker valentina'],
	['Guardians of the Galaxy', 'star-lord gamora rocket groot drax nebula mantis yondu'],
	['Fantastic Four', 'mister-fantastic invisible-woman human-torch the-thing'],
	['X-Men and Deadpool', 'wolverine deadpool professor-x jean-grey storm cyclops rogue beast nightcrawler gambit'],
	['Street level', 'daredevil jessica-jones luke-cage iron-fist punisher karen-page foggy-nelson claire-temple'],
	['S.H.I.E.L.D.', 'nick-fury phil-coulson maria-hill peggy-carter howard-stark quake melinda-may'],
	['Friends and colleagues', 'pepper-potts happy-hogan j-jonah-jameson'],
	['Villains', 'thanos loki doctor-doom ultron magneto mystique kingpin green-goblin doctor-octopus venom agatha-harkness']
] as const).map(([name, ids]) => ({ name, ids: ids.split(' ') }));
