<script lang="ts">
	import Operator from '#lib/components/Operator.svelte';
	import Paper from '#lib/components/Paper.svelte';
</script>

<svelte:head><meta name="description" content="Who runs this site, where its data comes from and who owns the rights." /></svelte:head>
<Paper title={{ en: 'Legal notice', de: 'Impressum' }}>
	{#snippet en()}
		<h2>Who runs this site</h2><p>Information under section 5 of the German Digital Services Act (DDG), also responsible for the content:</p><Operator />
		<h2>Unofficial fan project</h2>
		<p>This is a free, non-commercial site made by a fan. It is not affiliated with, endorsed, sponsored or approved by The Walt Disney Company, Marvel, Sony Pictures, Netflix or any other studio or streaming service.</p>
		<p>Marvel, Marvel Cinematic Universe and all titles, characters, posters, pictures and logos belong to their respective owners. They are used here only to identify and describe the films and series.</p>
		<h2>Where the data comes from</h2>
		<p class="tmdb"><a href="https://www.themoviedb.org" target="_blank" rel="noopener"><img src="/img/tmdb.svg" alt="The Movie Database" width="185" height="24" /></a></p>
		<ul>
			<li>Posters, pictures, casts and descriptions: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. The Daily Bugle is not listed there; its picture is from its official YouTube channel.</li>
			<li>Streaming services: JustWatch, by way of TMDB.</li>
			<li>IMDb ratings: Information courtesy of IMDb (<a href="https://www.imdb.com" target="_blank" rel="noopener">imdb.com</a>). Used with permission.</li>
			<li>Critics' scores: Rotten Tomatoes and Metacritic. The names, logos and scores belong to them.</li>
		</ul>
		<h2>No guarantee</h2>
		<p>Order, dates, ratings and streaming services are put together with care, but may contain mistakes or be out of date. Coming titles can be moved, renamed or cancelled. What counts is what the studios and services say.</p>
		<h2>Links</h2><p>Links lead to sites run by others, who alone are responsible for them. If a link leads to something unlawful, please write and it will be removed.</p>
		<h2>Rights</h2><p>If you hold the rights to something shown here and do not want it shown, write to the address above. It will be taken down without delay.</p>
	{/snippet}
	{#snippet de()}
		<h2>Wer diese Seite betreibt</h2><p>Angaben gemäß § 5 DDG, zugleich verantwortlich für den Inhalt:</p><Operator />
		<h2>Inoffizielles Fanprojekt</h2>
		<p>Dies ist eine kostenlose, nicht kommerzielle Seite von einem Fan. Sie steht in keiner Verbindung zu The Walt Disney Company, Marvel, Sony Pictures, Netflix oder einem anderen Studio oder Streamingdienst und wird von diesen weder unterstützt noch gesponsert oder genehmigt.</p>
		<p>Marvel, Marvel Cinematic Universe sowie alle Titel, Figuren, Poster, Bilder und Logos gehören den jeweiligen Rechteinhabern. Sie dienen hier nur dazu, die Filme und Serien zu benennen und zu beschreiben.</p>
		<h2>Woher die Daten stammen</h2>
		<p class="tmdb"><a href="https://www.themoviedb.org" target="_blank" rel="noopener"><img src="/img/tmdb.svg" alt="The Movie Database" width="185" height="24" /></a></p>
		<ul>
			<li>Poster, Bilder, Besetzung und Beschreibungen: TMDB. Dieses Produkt verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert. The Daily Bugle fehlt dort; das Bild stammt vom offiziellen YouTube-Kanal der Serie.</li>
			<li>Streamingdienste: JustWatch, über TMDB.</li>
			<li>IMDb-Bewertungen: Information courtesy of IMDb (<a href="https://www.imdb.com" target="_blank" rel="noopener">imdb.com</a>). Used with permission.</li>
			<li>Kritikerwertungen: Rotten Tomatoes und Metacritic. Namen, Logos und Wertungen gehören den jeweiligen Anbietern.</li>
		</ul>
		<h2>Keine Gewähr</h2>
		<p>Reihenfolge, Termine, Bewertungen und Streamingdienste sind sorgfältig zusammengestellt, können aber Fehler enthalten oder veraltet sein. Kommende Titel können verschoben, umbenannt oder gestrichen werden. Maßgeblich sind die Angaben der Studios und Dienste.</p>
		<h2>Links</h2><p>Links führen zu Seiten anderer Anbieter, für die allein diese verantwortlich sind. Führt ein Link zu rechtswidrigen Inhalten, genügt eine Nachricht, und er wird entfernt.</p>
		<h2>Rechte</h2><p>Wer Rechte an etwas hier Gezeigtem hat und das nicht möchte, schreibt bitte an die Adresse oben. Es wird umgehend entfernt.</p>
	{/snippet}
</Paper>
