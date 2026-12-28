<script lang="ts">
	import Paper from '#lib/components/Paper.svelte';
	const VERCEL = 'https://vercel.com/legal/privacy-notice', FIREBASE = 'https://firebase.google.com/support/privacy', GITHUB = 'https://github.com/veniplex/marvel-cinematic-universe-guide/issues';
</script>

{#snippet to(href: string, text: string)}<a {href} target="_blank" rel="noopener">{text}</a>{/snippet}
{#snippet tmdb()}<p class="tmdb"><a href="https://www.themoviedb.org" target="_blank" rel="noopener"><img src="/img/tmdb.svg" alt="The Movie Database" width="185" height="24" /></a></p>{/snippet}

<svelte:head><meta name="description" content="No ads, no tracking, no cookies. Without an account, your progress stays in your browser." /></svelte:head>
<Paper title={{ en: 'Privacy and sources', de: 'Datenschutz und Quellen' }} changed="2026-12-28">
	{#snippet en()}
		<p class="lead">No ads, no tracking, no cookies of our own. This is a private hobby project, free of charge.</p>
		<h2>Privacy</h2>
		<p><b>On your device:</b> Your progress, ratings and settings, and pages for offline use, are saved in your browser. Without an account they never leave it. You delete them in the settings or in your browser.</p>
		<p><b>When you open a page:</b> The site is hosted by Vercel Inc., USA. To deliver it and keep it safe, Vercel processes your IP address, the time, the page and details of your browser (Art. 6(1)(f) GDPR). We do not store or evaluate any of it. How long Vercel keeps it is in its {@render to(VERCEL, 'privacy notice')}. Vercel takes part in the EU-US Data Privacy Framework.</p>
		<p id="account"><b>If you sign in:</b> An account is optional and only keeps your progress on all your devices (Art. 6(1)(b) GDPR). Your browser connects to Google once you press a sign-in button, or if you are signed in already. We use Firebase by Google Ireland Limited. From Google or GitHub we receive your name, email address, profile picture and an account number. We save what you have watched and when, your ratings, skipped titles, the order and the profile picture you chose; accounts from the earlier version can also hold language, colour theme and filters. Your account's profile picture is loaded from Google or GitHub. Google also processes your IP address and browser details, partly in the USA under the EU-US Data Privacy Framework ({@render to(FIREBASE, 'details')}). It is kept until you press "Delete account" in the settings, which removes everything at once.</p>
		<p><b>Your rights:</b> You can ask about your data, have it corrected, deleted or restricted, object to its use, and complain to a data protection authority. Reach us {@render to(GITHUB, 'on GitHub')}. Messages there are public.</p>
		<h2>Sources and rights</h2>
		{@render tmdb()}
		<p>Pictures, casts and descriptions come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. The picture of The Daily Bugle is from its official YouTube channel.</p>
		<p>IMDb ratings: Information courtesy of IMDb ({@render to('https://www.imdb.com', 'imdb.com')}). Used with permission. Critics' scores: Rotten Tomatoes and Metacritic.</p>
		<p>This site is not connected with or approved by Marvel, Disney, Sony Pictures, Netflix or any other rights holder. All titles, characters, pictures and logos belong to their owners. If something of yours should not be here, tell us on GitHub and it will be removed.</p>
	{/snippet}
	{#snippet de()}
		<p class="lead">Keine Werbung, kein Tracking, keine eigenen Cookies. Dies ist ein privates, kostenloses Hobbyprojekt.</p>
		<h2>Datenschutz</h2>
		<p><b>Auf deinem Gerät:</b> Fortschritt, Wertungen und Einstellungen sowie Seiten für die Offline-Nutzung werden in deinem Browser gespeichert. Ohne Konto verlassen sie ihn nie. Du löschst sie in den Einstellungen oder in deinem Browser.</p>
		<p><b>Wenn du eine Seite öffnest:</b> Die Seite liegt bei Vercel Inc., USA. Um sie auszuliefern und zu schützen, verarbeitet Vercel deine IP-Adresse, die Uhrzeit, die aufgerufene Seite und Angaben zu deinem Browser (Art. 6 Abs. 1 lit. f DSGVO). Wir speichern davon nichts und werten nichts aus. Wie lange Vercel die Daten behält, steht in dessen {@render to(VERCEL, 'Datenschutzhinweisen')}. Vercel nimmt am EU-US Data Privacy Framework teil.</p>
		<p id="account"><b>Wenn du dich anmeldest:</b> Ein Konto ist freiwillig und dient nur dazu, deinen Fortschritt auf all deinen Geräten zu haben (Art. 6 Abs. 1 lit. b DSGVO). Dein Browser verbindet sich mit Google, sobald du auf eine der Anmeldungen drückst oder schon angemeldet bist. Wir nutzen Firebase von Google Ireland Limited. Von Google oder GitHub erhalten wir deinen Namen, deine E-Mail-Adresse, dein Profilbild und eine Kontonummer. Wir speichern, was du wann gesehen hast, deine Wertungen, übersprungene Titel, die gewählte Reihenfolge und das gewählte Profilbild; Konten aus der früheren Version können auch Sprache, Farbschema und Filter enthalten. Das Profilbild deines Kontos wird von Google oder GitHub geladen. Google verarbeitet außerdem deine IP-Adresse und Browserdaten, teils in den USA unter dem EU-US Data Privacy Framework ({@render to(FIREBASE, 'Einzelheiten')}). Alles bleibt gespeichert, bis du in den Einstellungen auf „Konto löschen“ drückst. Dann ist es sofort weg.</p>
		<p><b>Deine Rechte:</b> Du kannst Auskunft über deine Daten verlangen, sie berichtigen, löschen oder einschränken lassen, ihrer Nutzung widersprechen und dich bei einer Datenschutzbehörde beschweren. Du erreichst uns {@render to(GITHUB, 'auf GitHub')}. Nachrichten dort sind öffentlich.</p>
		<h2>Quellen und Rechte</h2>
		{@render tmdb()}
		<p>Bilder, Besetzung und Beschreibungen stammen von TMDB. Dieses Produkt verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert. Das Bild von The Daily Bugle stammt vom offiziellen YouTube-Kanal der Serie.</p>
		<p>IMDb-Bewertungen: Information courtesy of IMDb ({@render to('https://www.imdb.com', 'imdb.com')}). Used with permission. Kritikerwertungen: Rotten Tomatoes und Metacritic.</p>
		<p>Diese Seite steht in keiner Verbindung zu Marvel, Disney, Sony Pictures, Netflix oder anderen Rechteinhabern und wurde von ihnen nicht genehmigt. Alle Titel, Figuren, Bilder und Logos gehören ihren Inhabern. Soll etwas von dir hier nicht stehen, melde dich auf GitHub, und es wird entfernt.</p>
	{/snippet}
</Paper>
