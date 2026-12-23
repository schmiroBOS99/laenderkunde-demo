// Rechtstexte (Datenschutz, Impressum, Haftung, Quellen & Lizenzen) je Sprache.
// Ganze Absätze statt en.js-Schlüssel, damit die Texte als Ganzes lesbar und prüfbar bleiben.
// Bausteine: 'Text' = Absatz ([Link](url), **fett**), { h: 'Zwischentitel' }, { ul: ['…'] }, { anbieter: true }.
import { ANBIETER, STAND } from './impressum.js';

const GITHUB_DS = 'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement';

// Datenquellen: [Name (oder [de, en]), Kategorien (de, en), Lizenz/Hinweis (de, en), Link]
export const QUELLEN = [
  [['Weltbank – World Development Indicators', 'World Bank – World Development Indicators'], 'Einwohner, Fläche, Geburtenrate, Mordrate, Wald, Niederschlag, BIP, BIP pro Kopf, Militär; Lücken bei Lebenserwartung, Alkohol, Touristen',
    'Population, area, birth rate, homicide rate, forest, precipitation, GDP, GDP per capita, military; gaps in life expectancy, alcohol, tourists',
    'CC BY 4.0', 'CC BY 4.0', 'https://datacatalog.worldbank.org/public-licenses'],
  ['Our World in Data', 'Medianalter, Lebenserwartung, Alkohol, Touristen, Glück, Korruption, Religion, Temperatur; Lücken bei Einwohnern',
    'Median age, life expectancy, alcohol, tourists, happiness, corruption, religion, temperature; gaps in population',
    'CC BY 4.0; Daten jeweils „processed by Our World in Data“ aus den unten genannten Primärquellen', 'CC BY 4.0; data “processed by Our World in Data” from the primary sources below',
    'https://ourworldindata.org/faqs#can-i-use-or-reproduce-your-data'],
  ['UN World Population Prospects (via OWID)', 'Medianalter, Lebenserwartung', 'Median age, life expectancy', 'CC BY 3.0 IGO', 'CC BY 3.0 IGO', 'https://population.un.org/wpp/'],
  ['WHO Global Health Observatory (via OWID)', 'Alkohol', 'Alcohol', 'Namensnennung', 'Attribution', 'https://www.who.int/data/gho'],
  ['UN Tourism (via OWID)', 'Touristen', 'Tourists', 'Namensnennung', 'Attribution', 'https://www.unwto.org/tourism-statistics'],
  ['World Happiness Report (via OWID)', 'Glück (Cantril-Leiter)', 'Happiness (Cantril ladder)', 'CC BY 4.0', 'CC BY 4.0', 'https://worldhappiness.report/'],
  ['Transparency International – Corruption Perceptions Index (via OWID)', 'Korruption', 'Corruption', 'CC BY-ND 4.0, Werte unverändert übernommen', 'CC BY-ND 4.0, values unchanged', 'https://www.transparency.org/en/cpi'],
  ['Pew Research Center (via OWID)', 'Religion', 'Religion', 'Namensnennung', 'Attribution', 'https://www.pewresearch.org/religion/'],
  ['Copernicus Climate Change Service – ERA5 (via OWID)', 'Temperatur', 'Temperature',
    'Enthält modifizierte Informationen des Copernicus-Dienstes zur Überwachung des Klimawandels (2025). Weder die Europäische Kommission noch das EZMW haften für die Verwendung dieser Informationen.',
    'Contains modified Copernicus Climate Change Service information (2025). Neither the European Commission nor ECMWF is responsible for any use of this information.',
    'https://cds.climate.copernicus.eu/licences'],
  ['Wikidata', 'Hauptstadt, höchster Punkt, Fluss, Sprachen, Staatsoberhaupt, Regierungschef, Ländernamen; Fakten der Infokarten', 'Capital, highest point, river, languages, head of state, head of government, country names; facts on the info cards', 'CC0 (gemeinfrei)', 'CC0 (public domain)', 'https://www.wikidata.org/wiki/Wikidata:Licensing'],
  ['Wikipedia (en): All-time Olympic Games medal table; Owner-occupancy', 'Olympia-Medaillen, Wohneigentum', 'Olympic medals, home ownership', 'CC BY-SA 4.0', 'CC BY-SA 4.0', 'https://en.wikipedia.org/wiki/All-time_Olympic_Games_medal_table'],
  ['CIA World Factbook', 'Küstenlänge', 'Coastline', 'gemeinfrei (US-Regierung)', 'public domain (US government)', 'https://www.cia.gov/the-world-factbook/'],
  ['UNESCO World Heritage Centre – World Heritage List', 'UNESCO-Welterbe', 'UNESCO World Heritage', 'Quelle: UNESCO World Heritage Centre', 'Source: UNESCO World Heritage Centre', 'https://whc.unesco.org/en/list/'],
  ['FIFA/Coca-Cola Men’s World Ranking', 'FIFA-Weltrangliste', 'FIFA World Ranking', 'Quelle: FIFA. „FIFA“ ist eine Marke der FIFA; diese App steht in keiner Verbindung zur FIFA.', 'Source: FIFA. “FIFA” is a trademark of FIFA; this app is not affiliated with FIFA.', 'https://inside.fifa.com/fifa-world-ranking/men'],
  ['Wikimedia Commons', 'Fotos und Aussprache-Aufnahmen der Infokarten (Hauptstadt, Berg, Fluss), Aufnahmen u. a. aus dem Projekt Lingua Libre; Urheber und Lizenz stehen am jeweiligen Foto bzw. unter den Fakten', 'Photos and pronunciation recordings on the info cards (capital, mountain, river), recordings partly from the Lingua Libre project; author and licence are shown on each photo or below the facts',
    'je Datei freie Lizenz (meist CC BY, CC BY-SA oder gemeinfrei); Fotos verkleinert, Aufnahmen gekürzt und umgewandelt', 'free licence per file (mostly CC BY, CC BY-SA or public domain); photos resized, recordings trimmed and converted', 'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia'],
  ['Natural Earth', 'Flussverläufe auf den Infokarten (große Flüsse)', 'River courses on the info cards (major rivers)', 'gemeinfrei', 'public domain', 'https://www.naturalearthdata.com/about/terms-of-use/'],
  ['OpenStreetMap', 'Flussverläufe auf den Infokarten (übrige Flüsse); © OpenStreetMap-Mitwirkende', 'River courses on the info cards (other rivers); © OpenStreetMap contributors',
    'ODbL 1.0; die daraus abgeleitete Datei data/fluesse.json steht ebenfalls unter der ODbL', 'ODbL 1.0; the derived file data/fluesse.json is also available under the ODbL', 'https://www.openstreetmap.org/copyright'],
  ['Passport Index Dataset (Ilya Ilyankou) / passportindex.org', 'Reisepass', 'Passport', 'MIT-Lizenz', 'MIT License', 'https://github.com/ilyankou/passport-index-dataset'],
];

// Software, Karte, Flaggen, Schriften: [Name, Zweck (de, en), Lizenz, Copyright, Link]
export const SOFTWARE = [
  ['D3', 'Karte, Diagramme', 'Map, charts', 'ISC', 'Copyright 2010–2023 Mike Bostock', 'https://d3js.org'],
  ['topojson-client', 'Kartendaten', 'Map data', 'ISC', 'Copyright 2019 Mike Bostock', 'https://github.com/topojson/topojson-client'],
  ['world-atlas / Natural Earth', 'Länderflächen', 'Country shapes', 'ISC; Natural Earth gemeinfrei', 'Copyright 2013–2019 Mike Bostock', 'https://github.com/topojson/world-atlas'],
  ['flag-icons', 'Flaggen', 'Flags', 'MIT', 'Copyright (c) 2013 Panayiotis Lipiridis', 'https://github.com/lipis/flag-icons'],
  ['Lilita One', 'Schrift', 'Font', 'SIL Open Font License 1.1', 'Copyright (c) 2011 Juan Montoreano', 'https://fonts.google.com/specimen/Lilita+One'],
  ['Fira Sans', 'Schrift', 'Font', 'SIL Open Font License 1.1', 'Copyright (c) 2012–2015 The Mozilla Foundation and Telefonica S.A.', 'https://github.com/mozilla/Fira'],
];

const anschrift = l => [ANBIETER.name, ...ANBIETER.anschrift, ANBIETER.land[l]];

export const TEXTE = {
  de: {
    datenschutz: ['Datenschutzerklärung', [
      `Stand: ${STAND.de}`,
      { h: 'Kurz gesagt' },
      'Terra Cognita erhebt keine personenbezogenen Daten. Es gibt kein Konto, keine Werbung, kein Tracking und keine Analyse-Dienste. Die App sendet keine Daten an den Anbieter oder an Dritte.',
      { h: 'Verantwortlicher' },
      { anbieter: true },
      { h: 'Daten auf deinem Gerät' },
      'Lernstand, Einstellungen, Tagesserie, Rekorde und die gewählte Sprache werden nur im lokalen Speicher deines Geräts bzw. Browsers abgelegt (localStorage). Sie verlassen das Gerät nicht. Du kannst sie jederzeit löschen: im Lernstand über „Zurücksetzen“, über die App-Einstellungen deines Geräts („Daten löschen“) oder durch Deinstallation.',
      'Export und Import: Eine Export-Datei entsteht nur, wenn du sie selbst anlegst. Wohin du sie speicherst oder weitergibst, entscheidest du.',
            'Die App lädt keine Inhalte aus dem Internet nach; Schriften, Karten, Flaggen, Fotos und Aufnahmen sind in der App enthalten.',
      { h: 'Website (GitHub Pages)' },
      `Die Website wird bei GitHub (GitHub Inc., USA) gehostet. Beim Aufruf verarbeitet GitHub technisch notwendige Daten wie IP-Adresse, Zeitpunkt und Browser-Angaben in Server-Protokollen, um die Seite auszuliefern und abzusichern. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren, funktionierenden Website). GitHub ist nach dem EU-US Data Privacy Framework zertifiziert. Details: [Datenschutzerklärung von GitHub](${GITHUB_DS}). Die Website verwendet keine Cookies und lädt keine Inhalte von anderen Servern.`,
      { h: 'Kontakt per E-Mail' },
      'Wenn du mir schreibst, verwende ich deine Adresse und Nachricht nur, um zu antworten, und lösche sie, sobald sie dafür nicht mehr nötig sind (Art. 6 Abs. 1 lit. f DSGVO).',
      { h: 'Deine Rechte' },
      'Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Da die App keine Daten erhebt, liegen beim Anbieter in der Regel keine Daten über dich vor.',
      { h: 'Kinder' },
      'Die App erhebt auch von Kindern keine Daten.',
    ]],
    impressum: ['Impressum', [
      'Angaben gemäß § 5 DDG',
      { anbieter: true },
      'Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: siehe oben.',
      'Terra Cognita ist ein privates, kostenloses Projekt ohne Werbung und ohne Gewinnabsicht.',
    ]],
    haftung: ['Haftungsausschluss', [
      'Die Inhalte wurden mit Sorgfalt aus öffentlichen Quellen zusammengestellt, aber ohne Gewähr für Richtigkeit, Vollständigkeit und Aktualität. Werte sind gerundet; Quelle und Datenstand stehen beim ⓘ jeder Kategorie.',
      'Die Darstellung von Staaten, Gebieten, Namen und Grenzen ist keine politische Stellungnahme. Die Einteilung folgt der Mitgliedschaft in den Vereinten Nationen: UN-Mitglieder, Beobachterstaaten, weitere Staaten mit eingeschränkter Anerkennung (z. B. Kosovo, Taiwan) und Gebiete (abhängige oder umstrittene Gebiete, z. B. Grönland, Hongkong, Westsahara). Kartengrundlage: Natural Earth.',
      'Für Inhalte verlinkter Websites sind ausschließlich deren Betreiber verantwortlich.',
    ]],
    quellen: ['Quellen & Lizenzen', [
      'Die Werte wurden aus diesen Quellen übernommen, ausgewählt (jeweils neuester Wert der letzten zehn Jahre) und gerundet.',
      { quellen: true },
      { h: 'Software, Karte, Flaggen, Schriften' },
      { software: true },
      'Vollständige Lizenztexte: [LIZENZEN.txt](LIZENZEN.txt).',
    ]],
  },
  en: {
    datenschutz: ['Privacy policy', [
      `Last updated: ${STAND.en}`,
      { h: 'In short' },
      'Terra Cognita does not collect any personal data. There is no account, no advertising, no tracking and no analytics. The app does not send any data to the provider or to third parties.',
      { h: 'Controller' },
      { anbieter: true },
      { h: 'Data on your device' },
      'Your progress, settings, daily streak, records and chosen language are stored only in the local storage of your device or browser (localStorage). They never leave your device. You can delete them at any time: via “Reset” on the progress page, via your device’s app settings (“Clear data”) or by uninstalling the app.',
      'Export and import: an export file is only created when you create it yourself. You decide where you save it or whom you share it with.',
            'The app does not load any content from the internet; fonts, maps, flags, photos and recordings are included in the app.',
      { h: 'Website (GitHub Pages)' },
      `The website is hosted by GitHub (GitHub Inc., USA). When you visit it, GitHub processes technically necessary data such as IP address, time and browser details in server logs to deliver and secure the site. Legal basis is Art. 6(1)(f) GDPR (legitimate interest in a secure, working website). GitHub is certified under the EU-US Data Privacy Framework. Details: [GitHub Privacy Statement](${GITHUB_DS}). The website uses no cookies and loads no content from other servers.`,
      { h: 'Contact by email' },
      'If you write to me, I only use your address and message to reply and delete them once they are no longer needed for that (Art. 6(1)(f) GDPR).',
      { h: 'Your rights' },
      'You have the right to access, rectification, erasure, restriction of processing, data portability and objection, and the right to lodge a complaint with a data protection supervisory authority. As the app collects no data, the provider usually holds no data about you.',
      { h: 'Children' },
      'The app does not collect data from children either.',
    ]],
    impressum: ['Legal notice', [
      'Information pursuant to § 5 DDG (German Digital Services Act)',
      { anbieter: true },
      'Responsible for content pursuant to § 18(2) MStV: see above.',
      'Terra Cognita is a private, free project without advertising and without commercial intent.',
    ]],
    haftung: ['Disclaimer', [
      'The content was compiled carefully from public sources, but without warranty of accuracy, completeness or timeliness. Values are rounded; source and data year are shown under the ⓘ of each category.',
      'The depiction of states, territories, names and borders does not imply any political position. The classification follows membership of the United Nations: UN members, observer states, other states with limited recognition (e.g. Kosovo, Taiwan) and territories (dependent or disputed territories, e.g. Greenland, Hong Kong, Western Sahara). Map basis: Natural Earth.',
      'The operators of linked websites are solely responsible for their content.',
    ]],
    quellen: ['Sources & licences', [
      'Values were taken from these sources, selected (latest value of the last ten years) and rounded.',
      { quellen: true },
      { h: 'Software, map, flags, fonts' },
      { software: true },
      'Full licence texts: [LIZENZEN.txt](LIZENZEN.txt).',
    ]],
  },
};

export { anschrift };
