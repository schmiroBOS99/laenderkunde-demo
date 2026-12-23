# Terra Cognita – Demo

Web-Version einer Lern-App für Länderkunde nach dem Karteikarten-Prinzip: Zahlen und Fakten zu allen Staaten der Welt,
mit Lernstufen, Weltkarte und Abzeichen. Läuft komplett im Browser, ohne Backend und ohne Build-Schritt.
Deutsch und Englisch, heller und dunkler Modus. Eine Android-App ist in Vorbereitung.

**Demo:** https://schmirobos99.github.io/laenderkunde-demo/

## Was die App kann

- **Lernen:** Karteikarten zu 197 Staaten (193 UN-Mitglieder, Vatikan, Palästina, Taiwan, Kosovo) in 33 Kategorien,
  gruppiert in Steckbrief, Bevölkerung, Geographie, Kultur, Wirtschaft und Politik – z. B. Hauptstadt, Einwohner,
  höchster Punkt, Lebenserwartung, BIP, FIFA-Rang oder UNESCO-Welterbe. Zu Zahlen zeigt die Rückseite den Rang
  („Platz 19 von 143“), Filter nach Kontinent, Kategorie und Lernstand.
- **Länder:** jedes Land mit allen Karten; Antworten ansehen oder abgedeckt üben und die Stufe direkt einstellen.
- **3 Leben:** eine Kategorie, Land für Land, bis drei Fehler, mit Rekord je Kategorie.
- **Lernstand:** Übersicht mit Rängen (Entdecker bis Großmeister), Weltkarte nach Lernstufe und Länderabzeichen
  als Sammelkarten (Briefmarken) mit Freischalt-Animation.
- **Tagesziel und Serie:** beantwortete Karten pro Tag, Tage in Folge.
- **Infokarten:** Hauptstadt, Berg oder Fluss antippen → Foto, Lagekarte, Fakten und echte Aussprache-Aufnahmen.

## Lernlogik

- Jede Karte (Land × Kategorie) hat eine Stufe: neu, nicht gewusst, gewusst, gefestigt (3× in Folge gewusst)
  oder verankert (10× in Folge, Farbe Gold). Eine falsche Antwort setzt die Serie zurück, verankerte Karten bleiben.
- Nach dem Umdrehen sagst du nur „Gewusst“ oder „Nicht gewusst“; die Antwort lässt sich nachträglich ändern.
- Die Länderauswahl rotiert: zuerst Länder, die noch nie oder am längsten nicht dran waren.
- Lernstand, Einstellungen und Verlauf liegen im `localStorage` des Browsers. Es werden keine Daten gesendet;
  der Lernstand lässt sich als JSON-Datei exportieren und importieren.

## Starten

Die App nutzt ES-Module und muss über einen Webserver geöffnet werden, nicht per Doppelklick auf `index.html`:

```bash
git clone https://github.com/schmiroBOS99/laenderkunde-demo.git
cd laenderkunde-demo
python3 -m http.server 8000
```

Danach http://localhost:8000 öffnen. Seiten über den URL-Hash: `#/`, `#/lernen`, `#/laender`, `#/leben`,
`#/lernstand`, `#/karte`, `#/abzeichen`, `#/einstellungen`. Sprache auch per `?lang=de` bzw. `?lang=en`.

## Aufbau

```
index.html            Einstieg
rechtliches.html      Datenschutz, Impressum, Haftung, Quellen & Lizenzen
data/                 countries.json (Länderwerte), properties.json (Kategorien, Quellen, Rundung),
                      info.json, fluesse.json, aussprache.json (Infokarten)
js/main.js            Start, Routing über den URL-Hash
js/data/              Laden, Rundung, Ränge, Abzeichen, Auswahl
js/storage/           Lernstand, Einstellungen, Verlauf, Tagesserie (localStorage)
js/ui/                Oberfläche: Startseite, Menü, Spiel, Länder, Karte, Lernstand, Sammelkarten, Infokarten
js/i18n/              Sprache, englische Texte
js/rechtliches/       Rechtstexte DE/EN
css/                  Gestaltung (Design „Topo“)
lib/                  D3, topojson-client, Kartendaten, Schriften (lokal eingebunden)
assets/               Flaggen, Fotos und Aufnahmen der Infokarten, App-Icons
```

## Stand

Demo zum Ausprobieren: keine Benutzerkonten, der Lernstand gilt nur für den jeweiligen Browser, die Daten sind ein
fester Stand (Quelle und Datenjahr je Kategorie in `properties.json`). Die Seite ist als `noindex` markiert und
nicht zur Indexierung durch Suchmaschinen gedacht.

## Daten und Lizenzen

Daten: Weltbank (CC BY 4.0), Our World in Data (CC BY 4.0), Wikidata (CC0), UNESCO, CIA World Factbook,
Passport Index Dataset (MIT), FIFA, Wikipedia (CC BY-SA). Fotos und Aufnahmen: Wikimedia Commons, Lingua Libre
(Urheber und Lizenz je Datei in der App). Flussverläufe: Natural Earth, OpenStreetMap (ODbL). Flaggen: flag-icons (MIT).
Schriften: Lilita One, Fira Sans (OFL). Karte: world-atlas / Natural Earth. Bibliotheken: D3, topojson-client (ISC).
Vollständige Angaben: rechtliches.html (Quellen & Lizenzen), LIZENZEN.txt
