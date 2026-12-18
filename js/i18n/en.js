// Englische Texte. Schlüssel = deutscher Text im Code (Platzhalter {name} bleiben gleich).
// Fehlende Übersetzungen im Browser: window.fehlendeTexte (nur Aufrufe von t()).
export default {
  // App, Navigation
  'Terra Cognita': 'Terra Cognita',
  'Lernen': 'Learn',
  'Testen': 'Test',
  'Lernstand': 'Progress',
  'Info': 'Info',
  'Info zur App': 'About the app',
  'Keine passenden Karten gefunden.': 'No matching cards found.',
  'Daten konnten nicht geladen werden.': 'Data could not be loaded.',
  'Schließen': 'Close',
  'Rechtliches': 'Legal',
  'Darstellung': 'Appearance',
  'Wie System': 'System',
  'Hell': 'Light',
  'Dunkel': 'Dark',
  'Rechtliches & Quellen': 'Legal & sources',
  'Datenschutz': 'Privacy',
  'Impressum': 'Legal notice',
  'Quellen & Lizenzen': 'Sources & licences',
  'Die App erhebt keine persönlichen Daten und sendet nichts ins Internet.': 'The app collects no personal data and sends nothing to the internet.',

  // Kontinente, Gruppen, Länderauswahl
  'Afrika': 'Africa',
  'Asien': 'Asia',
  'Europa': 'Europe',
  'Nordamerika': 'North America',
  'Südamerika': 'South America',
  'Ozeanien': 'Oceania',
  'Steckbrief': 'Profile',
  'Bevölkerung': 'Population',
  'Geographie': 'Geography',
  'Kultur': 'Culture',
  'Wirtschaft': 'Economy',
  'Politik': 'Politics',
  'Sonstiges': 'Other',
  'UN-Staaten': 'UN members',
  '+ sonstige': '+ others',
  '+ Gebiete': '+ territories',

  // Stufen, Ränge
  'Neu': 'New',
  'Nicht gewusst': 'Didn’t know',
  'Gewusst': 'Knew it',
  'Gefestigt': 'Solid',
  'Gold': 'Gold',
  'Entdecker': 'Explorer',
  'Lehrling': 'Apprentice',
  'Routinier': 'Practitioner',
  'Experte': 'Expert',
  'Meister': 'Master',
  'Großmeister': 'Grandmaster',
  'weniger als 50 % der Karten bestätigt': 'less than 50% of cards confirmed',
  'mind. 50 % der Karten bestätigt oder rot': 'at least 50% of cards confirmed or red',
  'mind. 80 % bestätigt oder rot, höchstens 20 % rot': 'at least 80% confirmed or red, at most 20% red',
  'mind. 95 % bestätigt oder rot, höchstens 5 % rot': 'at least 95% confirmed or red, at most 5% red',
  'alle Karten bestätigt, mindestens grün': 'all cards confirmed, at least green',
  'alle Karten bestätigt Gold': 'all cards confirmed Gold',
  'wie Platz {platz} von {von}': 'like rank {platz} of {von}',
  'Platz {platz} von {von}': 'Rank {platz} of {von}',

  // Zahlen
  'Bio.': 'trillion',
  'Mrd.': 'billion',
  'Mio.': 'million',
  'ca. ': 'approx. ',
  ' bis ': ' to ',
  'Plätze': 'places',
  '±{p} (mind. {abs})': '±{p} (at least {abs})',

  // Startseite
  'Was lernen wir heute?': 'What shall we learn today?',
  'Karten gelernt': 'Cards learned',
  'dazu {n} gewusst': 'plus {n} known',
  'Tagesziel': 'Daily goal',
  '{n} Karten': '{n} cards',
  '1 Tag': '1 day',
  '{n} Tage': '{n} days',
  'Tagesziel geschafft!': 'Daily goal reached!',
  'Heute': 'Today',
  'Tage in Folge mit erreichtem Tagesziel': 'Days in a row with the daily goal reached',
  ' Karten': ' cards',
  'Ziel ': 'Goal ',
  'Weiterlernen': 'Keep learning',
  'Jetzt lernen': 'Start learning',
  'Fehler üben': 'Practise mistakes',
  'Schnellstart': 'Quick start',
  '3 Leben': '3 Lives',
  'Weltkarte': 'World map',

  // Menü
  'Alle': 'All',
  'Keine': 'None',
  'Kategorien': 'Categories',
  'Erklärungen': 'Explanations',
  'Ganze Gruppe an-/abwählen': 'Select/deselect whole group',
  'Weitere Optionen': 'More options',
  'Länder': 'Countries',
  '„+ sonstige“: Beobachter (Vatikanstadt, Palästina), Taiwan, Kosovo. „+ Gebiete“: abhängige und umstrittene Gebiete wie Grönland, Hongkong oder Westsahara.':
    '“+ others”: observers (Vatican City, Palestine), Taiwan, Kosovo. “+ territories”: dependent and disputed territories such as Greenland, Hong Kong or Western Sahara.',
  'Nur Karten mit diesen Stufen werden abgefragt.': 'Only cards at these levels are asked.',
  'Du tippst die Antworten ein, die App prüft sie. Nur getestete Karten gelten als bestätigt; selbst eingestufte Gold-Karten kommen ab und zu als Stichprobe.':
    'You type the answers and the app checks them. Only tested cards count as confirmed; cards you rated Gold yourself come up now and then as a spot check.',
  'Karte umdrehen und selbst einstufen: Nicht gewusst, Gewusst, Gefestigt oder Gold.':
    'Flip the card and rate yourself: Didn’t know, Knew it, Solid or Gold.',
  'Bei Zahlen': 'For numbers',
  'Wert schätzen': 'Guess the value',
  'Platzierung schätzen': 'Guess the rank',
  'Kontinente': 'Continents',
  'Anzahl Länder': 'Number of countries',
  'Los geht’s': 'Let’s go',
  'Keine Länder passen zur Auswahl': 'No countries match the selection',
  '{n} von {max}': '{n} of {max}',
  'kein Lernstand': 'no level',

  // Spiel
  'Flagge {land}': 'Flag of {land}',
  'Abhängiges oder umstrittenes Gebiet': 'Dependent or disputed territory',
  'Gebiet': 'Territory',
  ' in {kontinent}': ' in {kontinent}',
  ' in der Auswahl': ' in the selection',
  'Nachname genügt': 'Surname is enough',
  'Alle nennen, Reihenfolge egal': 'Name all, any order',
  'Auch in Landessprache oder Englisch': 'Also in the local language or German',
  'Name': 'name',
  'Platz 1 = {land}': 'Rank 1 = {land}',
  'Bisher: {stufe}': 'So far: {stufe}',
  '{kategorie} aufdecken': 'Reveal {kategorie}',
  'Selbst als Gold eingestuft – stimmt das?': 'You rated this Gold – is that right?',
  'Stichprobe': 'Spot check',
  'Weiter': 'Next',
  'Auswertung': 'Results',
  'Land {n} von {max}': 'Country {n} of {max}',
  'Beenden': 'End',

  // Schätzkarte
  'Prüfen': 'Check',
  'Prüfen (Enter)': 'Check (Enter)',
  'Keine Schätzung abgegeben': 'No guess given',
  'Weiß nicht': 'Don’t know',
  'Bitte eine Zahl eingeben.': 'Please enter a number.',
  'Deine Schätzung: {s} · Abweichung {a}': 'Your guess: {s} · off by {a}',
  'Bereich {b}': 'Range {b}',
  'Richtig bei {tol}': 'Correct within {tol}',
  'Wertebereich {b}, richtig bei {tol}': 'Range {b}, correct within {tol}',
  'von {n}': 'of {n}',
  'höchster Wert': 'highest value',
  'Richtig bei ±{n} Plätzen': 'Correct within ±{n} places',
  'Platz 1 bis {n}, richtig bei {tol}': 'Rank 1 to {n}, correct within {tol}',
  'Platz {n}': 'Rank {n}',
  'Platz': 'place',
  'Keine Antwort gegeben': 'No answer given',
  'Bitte eine Antwort eingeben.': 'Please enter an answer.',
  'Deine Antwort: {a}': 'Your answer: {a}',

  // Auswertung
  'Keine Karten beantwortet.': 'No cards answered.',
  '{n} von {max} gewusst': '{n} of {max} known',
  'Nicht Gewusstes wiederholen': 'Repeat what you didn’t know',
  'Zur Startseite': 'Back to start',

  // 3 Leben
  'Wähle eine Kategorie. Du bekommst Land für Land – nach drei Fehlern ist Schluss. Länderauswahl (Kontinente, UN-Staaten/sonstige/Gebiete) wie unter „Lernen“ eingestellt.':
    'Pick a category. You get one country after another – three mistakes and it’s over. Country selection (continents, UN members/others/territories) as set under “Learn”.',
  'Werte schätzen': 'Guess values',
  'Rekord {n}': 'Record {n}',
  '{n} richtig · Rekord {r}': '{n} correct · record {r}',
  'Ergebnis': 'Result',
  '3 Leben: {kategorie}': '3 Lives: {kategorie}',
  'Neuer Rekord! (vorher {n})': 'New record! (before: {n})',
  'Erster Rekord!': 'First record!',
  'richtig · Rekord {n}': 'correct · record {n}',
  'Nochmal': 'Again',
  'Andere Kategorie': 'Other category',

  // Lernstand
  'Wissensränge': 'Knowledge ranks',
  'Ränge gibt es je Kategorie, je Gruppe und insgesamt – immer über alle Staaten der Welt (ohne Gebiete). Es zählen nur bestätigte Karten, also im Test richtig eingegebene. Selbst eingestufte Karten zählen erst, wenn du sie im Test bestätigst; rote Karten zählen immer als rot.':
    'There are ranks per category, per group and overall – always across all countries of the world (without territories). Only confirmed cards count, i.e. answered correctly in a test. Self-rated cards only count once you confirm them in a test; red cards always count as red.',
  'Dein Rang': 'Your rank',
  'Was bedeuten die Ränge?': 'What do the ranks mean?',
  '{b} bestätigt · {r} rot · {n} Karten (alle Staaten)': '{b} confirmed · {r} red · {n} cards (all countries)',
  'Gold · gefestigt · gewusst · nicht gewusst / Karten gesamt': 'Gold · solid · knew it · didn’t know / total cards',
  'Ansicht': 'View',
  'Übersicht': 'Overview',
  'Karte konnte nicht geladen werden.': 'The map could not be loaded.',
  '{n} Einträge importiert.': '{n} entries imported.',
  'Import fehlgeschlagen: keine gültige Lernstand-Datei.': 'Import failed: not a valid progress file.',
  'Keine Lernstand-Datei': 'Not a progress file',
  'Fortschritt': 'Progress',
  'Sichern und übertragen': 'Back up and transfer',
  'Der Lernstand liegt nur auf diesem Gerät und geht beim Deinstallieren verloren. Exportiere ihn als Sicherung oder um ihn auf ein anderes Gerät zu übertragen.':
    'Your progress is stored only on this device and is lost when you uninstall the app. Export it as a backup or to move it to another device.',
  'Dein Lernstand liegt nur auf diesem Gerät. Unter „Lernstand“ kannst du ihn exportieren – als Sicherung vor einer Neuinstallation oder um ihn auf ein anderes Gerät zu übertragen.':
    'Your progress is stored only on this device. Under “Progress” you can export it – as a backup before reinstalling or to move it to another device.',
  'Der Lernstand liegt nur in diesem Browser. Exportiere ihn als Sicherung oder um ihn in einem anderen Browser zu importieren.':
    'Your progress is stored only in this browser. Export it as a backup or to import it in another browser.',
  'Exportieren': 'Export',
  'Importieren': 'Import',
  'Gesamten Lernstand löschen? Das kann nicht rückgängig gemacht werden.': 'Delete all progress? This cannot be undone.',
  'Zurücksetzen': 'Reset',

  // Weltkarte
  'Kein Wert': 'No value',
  'Nicht in den Daten': 'Not in the data',
  'Im Test bestätigt': 'Confirmed in a test',
  'Stufe hier selbst ändern (z. B. Gold herabstufen). ✓ = im Test bestätigt; eine Änderung hebt die Bestätigung auf.':
    'Change the level yourself here (e.g. downgrade Gold). ✓ = confirmed in a test; a change removes the confirmation.',
  'Lade Karte …': 'Loading map …',
  'Eigenschaft': 'Category',
  'Alle Kategorien (Durchschnitt)': 'All categories (average)',
  'Mausrad oder Zwei-Finger-Geste zum Zoomen, Ziehen zum Verschieben. Land anklicken: alle Karten des Landes, Stufe änderbar.':
    'Zoom with the mouse wheel or two fingers, drag to move. Click or tap a country to see all its cards and change their level.',
  ' (Gebiet)': ' (territory)',
  '{n} von {max} Karten abgefragt': '{n} of {max} cards asked',
  'Alle Kategorien: ': 'All categories: ',
  'Jedes Land in der durchschnittlichen Stufe seiner schon abgefragten Karten (Nicht gewusst = 1 bis Gold = 4, gerundet). Wie viele Karten abgefragt sind, zeigt der Tooltip.':
    'Each country is coloured by the average level of its cards asked so far (Didn’t know = 1 to Gold = 4, rounded). The tooltip shows how many cards have been asked.',

  // Info
  '{bereich} ({von} bis {bis})': '{bereich} ({von} to {bis})',
  'Wertebereich': 'Range',
  'Schätzung richtig bei': 'Guess correct within',
  'Platzierung richtig bei': 'Rank correct within',
  '±{welt} Plätzen weltweit (±5 % der Länderzahl, mind. ±2 – z. B. Europa ±{europa})':
    '±{welt} places worldwide (±5% of the number of countries, at least ±2 – e.g. Europe ±{europa})',
  'Platz 1': 'Rank 1',
  'Einheit': 'Unit',
  'Quelle': 'Source',
  'Datenstand': 'Data year',
  'Keine Erklärung vorhanden.': 'No explanation available.',
  'Erklärung: {kategorie}': 'Explanation: {kategorie}',
  'Was bedeuten die Kategorien?': 'What do the categories mean?',
  'Bereich: {b}': 'Range: {b}',
  'noch nie abgefragt': 'never asked',
  'zuletzt nicht gewusst': 'last time not known',
  'zuletzt gewusst': 'last time known',
  '{n}-mal hintereinander gewusst oder selbst eingestuft – bleibt Gold, auch nach einer falschen Antwort. Gold-Karten werden standardmäßig nicht mehr abgefragt (Lernstand-Filter im Menü)':
    'known {n} times in a row or self-rated – stays Gold even after a wrong answer. Gold cards are no longer asked by default (level filter in the menu)',
  '{n}-mal hintereinander gewusst – eine falsche Antwort setzt die Serie zurück': 'known {n} times in a row – a wrong answer resets the streak',
  'So funktioniert die App': 'How the app works',
  'Lerne Zahlen und Fakten zu allen Ländern der Welt mit Karteikarten.': 'Learn numbers and facts about every country in the world with flashcards.',
  'Lernen und Testen': 'Learn and test',
  'Unter „Lernen“ wählst du Modus, Kategorien, Kontinente, Lernstand und Anzahl der Länder. Zu jedem Land erscheint pro Kategorie eine Karte.':
    'Under “Learn” you choose mode, categories, continents, level and number of countries. Each country gets one card per category.',
  'Lernen: ': 'Learn: ',
  'Karte umdrehen und selbst einstufen – Nicht gewusst, Gewusst, Gefestigt oder Gold. Die Einstufung lässt sich auf der Karte ändern.':
    'Flip the card and rate yourself – Didn’t know, Knew it, Solid or Gold. You can change the rating on the card.',
  'Testen: ': 'Test: ',
  'Du tippst die Antwort ein, die App prüft sie. Zahlen: richtig innerhalb der Toleranz auf der Karte. Texte: Groß-/Kleinschreibung und Akzente egal, bei Personen genügt der Nachname, bei Sprachen alle nennen; Hauptstadt und Berg auch in Landessprache oder Englisch (z. B. Lisboa). Bei Berg und Fluss erst den Namen, dann die Zahl. Nur Tests bestätigen eine Stufe; selbst eingestufte Gold-Karten kommen ab und zu als Stichprobe.':
    'You type the answer and the app checks it. Numbers: correct within the tolerance shown on the card. Text: case and accents don’t matter, for people the surname is enough, for languages name all; capital and mountain also in the local language or German (e.g. Lisboa). For mountain and river first the name, then the number. Only tests confirm a level; cards you rated Gold yourself come up now and then as a spot check.',
  'Im Test kannst du statt der Werte die Platzierung schätzen (z. B. „Platz ? von 193“). Richtig bei ±5 % der Länderzahl, mindestens ±2 Plätze (weltweit ±10, Europa ±2).':
    'In a test you can guess the rank instead of the value (e.g. “rank ? of 193”). Correct within ±5% of the number of countries, at least ±2 places (worldwide ±10, Europe ±2).',
  '3 Leben: ': '3 Lives: ',
  'eine Kategorie, Land für Land, bis drei Fehler. Dein Rekord wird je Kategorie gespeichert.':
    'one category, country after country, until three mistakes. Your record is saved per category.',
  'Tagesserie: ': 'Daily streak: ',
  'Erreichst du dein Tagesziel (beantwortete Karten), wächst die Serie um einen Tag.':
    'If you reach your daily goal (cards answered), your streak grows by one day.',
  '„Schnellstart“ startet mit den zuletzt gewählten Einstellungen, „Fehler üben“ nur mit nicht gewussten Karten.':
    '“Quick start” uses your last settings, “Practise mistakes” only cards you didn’t know.',
  'Der Rang zeigt die Position unter allen Ländern, mit Kontinentfilter nur innerhalb der gewählten Kontinente. Platz 1 ist der höchste Wert, bei der FIFA-Weltrangliste das beste Team.':
    'The rank shows the position among all countries, with a continent filter only within the chosen continents. Rank 1 is the highest value, for the FIFA ranking the best team.',
  'Ränge': 'Ranks',
  'Je Kategorie, Gruppe und insgesamt: Entdecker, Lehrling, Routinier, Experte, Meister, Großmeister. Es zählen nur im Test bestätigte Karten (Lernstand → „Was bedeuten die Ränge?“).':
    'Per category, group and overall: Explorer, Apprentice, Practitioner, Expert, Master, Grandmaster. Only cards confirmed in a test count (Progress → “What do the ranks mean?”).',
  'Im Lernstand unter „Weltkarte“: für eine Kategorie oder alle zusammen (Durchschnitt), welche Länder du schon kannst. Fahre über ein Land für Wert und Rang; ein Klick zeigt alle Karten des Landes, dort kannst du die Stufe selbst ändern. Zoomen mit Mausrad oder zwei Fingern.':
    'Under Progress → “World map”: which countries you already know, for one category or all together (average). Hover over a country for value and rank; a click shows all its cards, where you can change the level yourself. Zoom with the mouse wheel or two fingers.',
  'Speicherung': 'Storage',
  'Dein Lernstand liegt nur in diesem Browser. Unter „Lernstand“ kannst du ihn exportieren und in einem anderen Browser importieren.':
    'Your progress is stored only in this browser. Under “Progress” you can export it and import it in another browser.',
  'Daten': 'Data',
  'Quellen u. a. Weltbank, Our World in Data, Wikidata, UNESCO, CIA World Factbook und FIFA. Über das ⓘ an jeder Kategorie siehst du Erklärung, Quelle und Datenstand.':
    'Sources include the World Bank, Our World in Data, Wikidata, UNESCO, the CIA World Factbook and FIFA. The ⓘ on each category shows explanation, source and data year.',

  // Tour
  'Tour starten': 'Start tour',
  'Schritt {n}': 'Step {n}',
  'Zurück': 'Back',
  'Überspringen': 'Skip',
  'Willkommen!': 'Welcome!',
  'Lerne Zahlen und Fakten zu allen Ländern der Welt – Hauptstädte, Einwohner, Berge, Flüsse und vieles mehr – mit Karteikarten.':
    'Learn numbers and facts about every country in the world – capitals, population, mountains, rivers and much more – with flashcards.',
  'Spiel starten': 'Start a game',
  'Wähle „Lernen“, „Testen“ oder „3 Leben“. Im Menü legst du Kategorien, Kontinente und die Anzahl der Länder fest. „Jetzt lernen“ auf der Startseite startet sofort.':
    'Choose “Learn”, “Test” or “3 Lives”. In the menu you pick categories, continents and the number of countries. “Start learning” on the home page starts right away.',
  'Karten umdrehen und schätzen': 'Flip cards and guess',
  'Beim Lernen tippst du eine Karte an, um sie umzudrehen. Beim Testen gibst du die Antwort ein: Texte tippen, Zahlen schätzen – richtig ist alles innerhalb der Toleranz auf der Karte.':
    'When learning, tap a card to flip it. When testing, you enter the answer: type text, guess numbers – anything within the tolerance shown on the card is correct.',
  'Wertung': 'Scoring',
  'Beim Lernen stufst du dich selbst ein. Im Test prüft die App deine Antwort. Nur Tests bestätigen eine Karte – und nur bestätigte Karten zählen für deine Ränge.':
    'When learning, you rate yourself. In a test, the app checks your answer. Only tests confirm a card – and only confirmed cards count towards your ranks.',
  'Lernstufen': 'Levels',
  'Jede Karte hat eine Stufe. Richtig beantwortet steigt sie: {gelernt}-mal in Folge = Gefestigt, {gold}-mal = Gold. Eine falsche Antwort macht sie wieder rot – außer bei Gold.':
    'Every card has a level. Correct answers raise it: {gelernt} in a row = Solid, {gold} = Gold. A wrong answer turns it red again – except for Gold.',
  'Unter „Lernstand“ siehst du deinen Fortschritt und auf der Weltkarte, welche Länder du schon kannst. Ein Klick auf ein Land zeigt alle seine Karten.':
    'Under “Progress” you see how you are doing, and the world map shows which countries you already know. Click a country to see all its cards.',
  'Lernstand sichern': 'Back up your progress',
  'Dein Lernstand bleibt nur auf diesem Gerät. Unter „Lernstand“ kannst du ihn exportieren und auf einem anderen Gerät importieren.':
    'Your progress stays on this device only. Under “Progress” you can export it and import it on another device.',

  // Sprachausgabe
  'Vorlesen': 'Read aloud',
  'Vorlesen auf {sprache}': 'Read aloud in {sprache}',
};
