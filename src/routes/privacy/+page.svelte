<script lang="ts">
	import Operator from '#lib/components/Operator.svelte';
	import Paper from '#lib/components/Paper.svelte';
</script>

<svelte:head><meta name="description" content="No ads, no tracking, no cookies. What is stored, where, and how to delete it." /></svelte:head>
<Paper title={{ en: 'Privacy', de: 'Datenschutz' }} changed="2026-12-28">
	{#snippet en()}
		<p class="lead">No ads, no tracking, no analytics, no cookies of our own. Without an account, your progress never leaves your device.</p>
		<h2>Who is responsible</h2><Operator />
		<h2>When you open the site</h2>
		<p>The site is hosted by Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA. To deliver a page, Vercel processes your IP address, the time, the address you opened, the page you came from, and your browser and system. This keeps the site running and safe from attacks, which is our legitimate interest (Art. 6(1)(f) GDPR). Vercel deletes these logs after a short time. We do not combine them with anything else.</p>
		<p>Fonts and pictures come from this site itself. Nothing is loaded from Marvel, TMDB or streaming services until you follow a link to them.</p>
		<h2>What stays on your device</h2>
		<p>What you have watched, rated and skipped, your filters, your settings, the language, the character you chose as your picture, and pages and pictures for offline use are saved in your browser. No cookies are used for this. It is needed for what you ask the site to do, so there is no cookie banner (section 25(2) no. 2 TDDDG, Art. 6(1)(b) GDPR). We cannot see any of it. It stays until you clear it in the settings or in your browser.</p>
		<p>To show the right age rating, your browser itself works out the country from its time zone and language. We do not ask for your location, and the result is not sent to anybody.</p>
		<h2 id="account">If you sign in</h2>
		<p>An account is optional. The site connects to Google only once you press "Continue with Google" or "Continue with GitHub", or if you are already signed in. We use Firebase Authentication and Cloud Firestore by Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. You can sign in with Google or with GitHub (GitHub, Inc., USA).</p>
		<ul>
			<li>From Google or GitHub we receive your name, email address, profile picture and an account number.</li>
			<li>In your account we save which titles and episodes you have watched and when, your ratings, skipped titles and the order you chose. Accounts from the earlier version of this site can also hold language, colour theme and filters.</li>
			<li>Google also processes your IP address and browser details to keep sign-in secure. Your profile picture is loaded from Google or GitHub.</li>
		</ul>
		<p>We use this only to keep your progress on all your devices (Art. 6(1)(b) GDPR). It is kept until you delete your account.</p>
		<h2>Data outside the EU</h2>
		<p>Vercel, Google and GitHub may process data in the USA. They take part in the EU-US Data Privacy Framework (Art. 45 GDPR) or are bound by the EU's standard contractual clauses (Art. 46 GDPR).</p>
		<h2>Delete everything</h2>
		<p>Settings, then "Delete account", removes your account and everything in it at once. "Clear all progress" removes everything you have watched, rated and skipped. If you cannot get into your account any more, write to us.</p>
		<h2>If you write to us</h2><p>We use your message and address only to answer you, and delete them when the matter is closed (Art. 6(1)(f) GDPR).</p>
		<h2>Your rights</h2>
		<p>You can ask what we have stored about you, have it corrected, deleted or restricted, receive a copy of it, and object to its use (Art. 15 to 21 GDPR). A message to the address above is enough. A copy of your progress is also available in the settings under "Save a backup". You can complain to a data protection authority, for example where you live.</p>
		<p>You do not have to give us any data. We make no automated decisions about you.</p>
	{/snippet}
	{#snippet de()}
		<p class="lead">Keine Werbung, kein Tracking, keine Analyse, keine eigenen Cookies. Ohne Konto verlässt dein Fortschritt nie dein Gerät.</p>
		<h2>Wer verantwortlich ist</h2><Operator />
		<h2>Wenn du die Seite öffnest</h2>
		<p>Die Seite wird von Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA, gehostet. Um eine Seite auszuliefern, verarbeitet Vercel deine IP-Adresse, die Uhrzeit, die aufgerufene Adresse, die zuvor besuchte Seite sowie Browser und System. Das hält die Seite am Laufen und schützt sie vor Angriffen, darin liegt unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO). Vercel löscht diese Protokolle nach kurzer Zeit. Wir führen sie mit nichts anderem zusammen.</p>
		<p>Schriften und Bilder kommen von dieser Seite selbst. Von Marvel, TMDB oder Streamingdiensten wird nichts geladen, bevor du einem Link dorthin folgst.</p>
		<h2>Was auf deinem Gerät bleibt</h2>
		<p>Was du gesehen, bewertet und übersprungen hast, deine Filter, deine Einstellungen, die Sprache, die als Profilbild gewählte Figur sowie Seiten und Bilder für die Offline-Nutzung werden in deinem Browser gespeichert. Cookies werden dafür nicht verwendet. Es ist nötig für das, was du von der Seite möchtest, deshalb gibt es kein Cookie-Banner (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 lit. b DSGVO). Wir können nichts davon sehen. Es bleibt, bis du es in den Einstellungen oder in deinem Browser löschst.</p>
		<p>Um die passende Altersfreigabe zu zeigen, bestimmt dein Browser das Land selbst aus Zeitzone und Sprache. Wir fragen nicht nach deinem Standort, und das Ergebnis wird an niemanden gesendet.</p>
		<h2>Wenn du dich anmeldest</h2>
		<p>Ein Konto ist freiwillig. Die Seite verbindet sich erst mit Google, wenn du auf "Weiter mit Google" oder "Weiter mit GitHub" drückst oder schon angemeldet bist. Wir nutzen Firebase Authentication und Cloud Firestore von Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Anmelden kannst du dich mit Google oder GitHub (GitHub, Inc., USA).</p>
		<ul>
			<li>Von Google oder GitHub erhalten wir deinen Namen, deine E-Mail-Adresse, dein Profilbild und eine Kontonummer.</li>
			<li>In deinem Konto speichern wir, welche Titel und Folgen du wann gesehen hast, deine Bewertungen, übersprungene Titel und die gewählte Reihenfolge. Konten aus der früheren Version dieser Seite können außerdem Sprache, Farbschema und Filter enthalten.</li>
			<li>Google verarbeitet zudem deine IP-Adresse und Browserdaten, um die Anmeldung abzusichern. Dein Profilbild wird von Google oder GitHub geladen.</li>
		</ul>
		<p>Wir nutzen das nur, damit dein Fortschritt auf all deinen Geräten verfügbar ist (Art. 6 Abs. 1 lit. b DSGVO). Es bleibt gespeichert, bis du dein Konto löschst.</p>
		<h2>Daten außerhalb der EU</h2>
		<p>Vercel, Google und GitHub können Daten in den USA verarbeiten. Sie nehmen am EU-US Data Privacy Framework teil (Art. 45 DSGVO) oder sind an die Standardvertragsklauseln der EU gebunden (Art. 46 DSGVO).</p>
		<h2>Alles löschen</h2>
		<p>In den Einstellungen entfernt "Konto löschen" sofort dein Konto mit allem darin. "Fortschritt löschen" entfernt alles, was du gesehen, bewertet und übersprungen hast. Kommst du nicht mehr in dein Konto, schreib uns.</p>
		<h2>Wenn du uns schreibst</h2><p>Wir nutzen deine Nachricht und Adresse nur, um dir zu antworten, und löschen sie, sobald die Sache erledigt ist (Art. 6 Abs. 1 lit. f DSGVO).</p>
		<h2>Deine Rechte</h2>
		<p>Du kannst Auskunft über deine gespeicherten Daten verlangen, sie berichtigen, löschen oder einschränken lassen, eine Kopie erhalten und der Nutzung widersprechen (Art. 15 bis 21 DSGVO). Eine Nachricht an die Adresse oben genügt. Eine Kopie deines Fortschritts gibt es auch in den Einstellungen unter "Backup speichern". Du kannst dich bei einer Datenschutzbehörde beschweren, zum Beispiel an deinem Wohnort.</p>
		<p>Du musst uns keine Daten geben. Automatisierte Entscheidungen über dich gibt es nicht.</p>
	{/snippet}
</Paper>
