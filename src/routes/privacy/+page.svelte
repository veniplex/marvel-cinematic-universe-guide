<script lang="ts">
	import Paper from '#lib/components/Paper.svelte';
	const VERCEL = 'https://vercel.com/legal/privacy-notice', GITHUB = 'https://github.com/veniplex/marvel-cinematic-universe-guide/issues';
</script>

{#snippet to(href: string, text: string)}<a {href} target="_blank" rel="noopener">{text}</a>{/snippet}
{#snippet tmdb()}<p class="tmdb"><a href="https://www.themoviedb.org" target="_blank" rel="noopener"><img src="/img/tmdb.svg" alt="The Movie Database" width="185" height="24" /></a></p>{/snippet}

<svelte:head><meta name="description" content="No accounts, no ads, no tracking, no cookies. Your progress stays in your browser." /></svelte:head>
<Paper title={{ en: 'Privacy and sources', de: 'Datenschutz und Quellen' }} changed="2026-12-28">
	{#snippet en()}
		<p class="lead">No accounts, no ads, no tracking, no cookies. This is a private, free fan project.</p>
		<h2>Privacy</h2>
		<p><b>On your device:</b> Your progress, ratings and settings, and pages for offline use, are saved in your browser only. We cannot see them. You delete them in the settings or in your browser.</p>
		<p><b>When you open a page:</b> The site is hosted by Vercel Inc., USA. To deliver it and keep it safe, Vercel processes your IP address, the time, the page and details of your browser (Art. 6(1)(f) GDPR). We do not store or evaluate any of it. How long Vercel keeps it is in its {@render to(VERCEL, 'privacy notice')}. Vercel takes part in the EU-US Data Privacy Framework.</p>
		<p><b>Your rights:</b> You can ask about your data, have it corrected, deleted or restricted, object to its use, and complain to a data protection authority. Reach us {@render to(GITHUB, 'on GitHub')}. Messages there are public.</p>
		<h2>Sources and rights</h2>
		{@render tmdb()}
		<p>Pictures, casts and descriptions come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. The picture of The Daily Bugle is from its official YouTube channel.</p>
		<p>IMDb ratings: Information courtesy of IMDb ({@render to('https://www.imdb.com', 'imdb.com')}). Used with permission. Critics' scores: Rotten Tomatoes and Metacritic.</p>
		<p>This site is not connected with or approved by Marvel, Disney, Sony Pictures, Netflix or any other rights holder. All titles, characters, pictures and logos belong to their owners. If something of yours should not be here, tell us on GitHub and it will be removed.</p>
	{/snippet}
	{#snippet de()}
		<p class="lead">Keine Konten, keine Werbung, kein Tracking, keine Cookies. Dies ist ein privates, kostenloses Fanprojekt.</p>
		<h2>Datenschutz</h2>
		<p><b>Auf deinem Gerät:</b> Fortschritt, Wertungen und Einstellungen sowie Seiten für die Offline-Nutzung werden nur in deinem Browser gespeichert. Wir können sie nicht sehen. Du löschst sie in den Einstellungen oder in deinem Browser.</p>
		<p><b>Wenn du eine Seite öffnest:</b> Die Seite liegt bei Vercel Inc., USA. Um sie auszuliefern und zu schützen, verarbeitet Vercel deine IP-Adresse, die Uhrzeit, die aufgerufene Seite und Angaben zu deinem Browser (Art. 6 Abs. 1 lit. f DSGVO). Wir speichern davon nichts und werten nichts aus. Wie lange Vercel die Daten behält, steht in dessen {@render to(VERCEL, 'Datenschutzhinweisen')}. Vercel nimmt am EU-US Data Privacy Framework teil.</p>
		<p><b>Deine Rechte:</b> Du kannst Auskunft über deine Daten verlangen, sie berichtigen, löschen oder einschränken lassen, ihrer Nutzung widersprechen und dich bei einer Datenschutzbehörde beschweren. Du erreichst uns {@render to(GITHUB, 'auf GitHub')}. Nachrichten dort sind öffentlich.</p>
		<h2>Quellen und Rechte</h2>
		{@render tmdb()}
		<p>Bilder, Besetzung und Beschreibungen stammen von TMDB. Dieses Produkt verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert. Das Bild von The Daily Bugle stammt vom offiziellen YouTube-Kanal der Serie.</p>
		<p>IMDb-Bewertungen: Information courtesy of IMDb ({@render to('https://www.imdb.com', 'imdb.com')}). Used with permission. Kritikerwertungen: Rotten Tomatoes und Metacritic.</p>
		<p>Diese Seite steht in keiner Verbindung zu Marvel, Disney, Sony Pictures, Netflix oder anderen Rechteinhabern und wurde von ihnen nicht genehmigt. Alle Titel, Figuren, Bilder und Logos gehören ihren Inhabern. Soll etwas von dir hier nicht stehen, melde dich auf GitHub, und es wird entfernt.</p>
	{/snippet}
</Paper>
