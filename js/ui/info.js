// Dialoge: Erklärung einer Eigenschaft, alle Erklärungen, kurze App-Anleitung.
import { t, auto } from '../i18n/index.js';
import { el } from './dom.js';
import { ebene } from './zurueck.js';
import { icon } from './icons.js';
import { zeigeTour } from './tour.js';
import { zeigeRechtliches } from './rechtliches.js';
import { istApp } from '../native.js';
import { farbe, propFarbe, gruppiert, STATUS } from './theme.js';
import { GELERNT_AB, GOLD_AB } from '../storage/progress.js';
import { bereichText, wertebereich, toleranzText, rangSchaetzen } from '../data/schaetzen.js';

// Daten für Wertebereiche; wird einmal beim Start gesetzt.
let daten = null;
export function setzeDaten(d) { daten = d; }

// "0,00044 bis 17.100 Tsd. km² (Vatikanstadt bis Russland)"
export function bereichMitLaendern(prop) {
  if (!daten || prop.typ !== 'zahl') return '';
  const b = wertebereich(daten.staaten, prop);
  return b ? t('{bereich} ({von} bis {bis})', { bereich: bereichText(daten.staaten, prop), von: b.minLand, bis: b.maxLand }) : '';
}

export function oeffne(titel, ...inhalt) {
  const dlg = el('dialog', { class: 'dialog' },
    el('div', { class: 'dialog-head' },
      el('h2', {}, ...titel),
      el('button', { type: 'button', class: 'info-btn dialog-close', 'aria-label': 'Schließen',
        onclick: () => dlg.close() }, '×')),
    el('div', { class: 'dialog-body' }, ...inhalt));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // Klick auf Hintergrund
  document.body.append(dlg);
  dlg.showModal();
  const fertig = ebene(() => dlg.close());   // Zurück-Taste schließt den Dialog
  dlg.addEventListener('close', () => { dlg.remove(); fertig(); });
  return dlg;
}

export function zeigeEigenschaft(prop, index = 0) {
  const fakten = [
    ['Wertebereich', bereichMitLaendern(prop)],
    ['Schätzung richtig bei', prop.schaetzen && toleranzText(prop.schaetzen)],
    ['Platzierung richtig bei', prop.typ === 'zahl' &&
      t('±{welt} Plätzen weltweit (±5 % der Länderzahl, mind. ±2 – z. B. Europa ±{europa})', { welt: rangSchaetzen(197).absolut, europa: rangSchaetzen(46).absolut })],
    ['Platz 1', prop.platz1],
    ['Einheit', prop.einheit],
    ['Quelle', prop.quelle],
    ['Datenstand', prop.datenjahr],
  ].filter(([, v]) => v);
  oeffne([el('span', { style: propFarbe(prop, index), class: 'erkl-icon' }, icon(prop.key)), prop.label],
    el('p', {}, prop.erklaerung ?? 'Keine Erklärung vorhanden.'),
    el('dl', { class: 'fakten' }, ...fakten.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, String(v))])));
}

// Kleiner (i)-Knopf, öffnet die Erklärung; stoppt den Klick, damit z. B. Karten nicht umdrehen.
export function infoButton(prop, index = 0) {
  return el('button', {
    type: 'button',
    class: 'info-btn',
    title: prop.erklaerung ?? '',
    'aria-label': t('Erklärung: {kategorie}', { kategorie: prop.label }),
    onclick: e => { e.stopPropagation(); e.preventDefault(); zeigeEigenschaft(prop, index); },
  }, icon('info'));
}

export function zeigeAlleEigenschaften(properties) {
  oeffne(['Was bedeuten die Kategorien?'],
    ...gruppiert(properties).flatMap(([gruppe, props]) => [
      el('h3', {}, gruppe),
      el('ul', { class: 'erkl-liste' }, ...props.map(p =>
        el('li', { style: propFarbe(p, properties.indexOf(p)) },
          icon(p.key),
          el('div', {}, el('strong', {}, p.label), el('br'), p.erklaerung ?? '',
            ...(bereichMitLaendern(p) ? [el('br'), el('small', { class: 'erkl-bereich' },
              t('Bereich: {b}', { b: bereichMitLaendern(p) }))] : [])))))]));
}

// Hell / Dunkel / System (js/design.js)
function darstellung() {
  const aktuell = window.TCDesign?.wahl() ?? 'system';
  const wahl = (wert, text) => el('label', { class: 'pill', style: farbe('blue') },
    el('input', { type: 'radio', name: 'design', value: wert, checked: aktuell === wert,
      onchange: () => window.TCDesign?.setze(wert) }),
    el('span', { class: 'pill-body' }, text));
  return el('div', { class: 'pills', role: 'radiogroup', 'aria-label': t('Darstellung') },
    wahl('system', 'Wie System'), wahl('hell', 'Hell'), wahl('dunkel', 'Dunkel'));
}

export function zeigeAppInfo() {
  const stufe = {
    neu: 'noch nie abgefragt',
    nicht_gewusst: 'zuletzt nicht gewusst',
    gewusst: 'zuletzt gewusst',
    gold: t('{n}-mal hintereinander gewusst oder selbst eingestuft – bleibt Gold, auch nach einer falschen Antwort. Gold-Karten werden standardmäßig nicht mehr abgefragt (Lernstand-Filter im Menü)', { n: GOLD_AB }),
    gelernt: t('{n}-mal hintereinander gewusst – eine falsche Antwort setzt die Serie zurück', { n: GELERNT_AB }),
  };
  const dlg = oeffne(['So funktioniert die App'],
    el('p', {}, 'Lerne Zahlen und Fakten zu allen Ländern der Welt mit Karteikarten.'),
    el('p', { class: 'knopfzeile' }, el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); zeigeTour(); } },
      icon('pfeil'), 'Tour starten'),
      el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); zeigeRechtliches(); } }, 'Rechtliches & Quellen')),
    el('h3', {}, 'Darstellung'),
    darstellung(),
    el('h3', {}, 'Lernen und Testen'),
    el('ul', {},
      el('li', {}, 'Unter „Lernen“ wählst du Modus, Kategorien, Kontinente, Lernstand und Anzahl der Länder. Zu jedem Land erscheint pro Kategorie eine Karte.'),
      el('li', {}, el('strong', {}, 'Lernen: '), 'Karte umdrehen und selbst einstufen – Nicht gewusst, Gewusst, Gefestigt oder Gold. Die Einstufung lässt sich auf der Karte ändern.'),
      el('li', {}, el('strong', {}, 'Testen: '), 'Du tippst die Antwort ein, die App prüft sie. Zahlen: richtig innerhalb der Toleranz auf der Karte. Texte: Groß-/Kleinschreibung und Akzente egal, bei Personen genügt der Nachname, bei Sprachen alle nennen; Hauptstadt und Berg auch in Landessprache oder Englisch (z. B. Lisboa). Bei Berg und Fluss erst den Namen, dann die Zahl. Nur Tests bestätigen eine Stufe; selbst eingestufte Gold-Karten kommen ab und zu als Stichprobe.'),
      el('li', {}, 'Im Test kannst du statt der Werte die Platzierung schätzen (z. B. „Platz ? von 193“). Richtig bei ±5 % der Länderzahl, mindestens ±2 Plätze (weltweit ±10, Europa ±2).'),
      el('li', {}, el('strong', {}, '3 Leben: '), 'eine Kategorie, Land für Land, bis drei Fehler. Dein Rekord wird je Kategorie gespeichert.'),
      el('li', {}, el('strong', {}, 'Tagesserie: '), 'Erreichst du dein Tagesziel (beantwortete Karten), wächst die Serie um einen Tag.'),
      el('li', {}, '„Schnellstart“ startet mit den zuletzt gewählten Einstellungen, „Fehler üben“ nur mit nicht gewussten Karten.'),
      el('li', {}, 'Der Rang zeigt die Position unter allen Ländern, mit Kontinentfilter nur innerhalb der gewählten Kontinente. Platz 1 ist der höchste Wert, bei der FIFA-Weltrangliste das beste Team.')),
    el('h3', {}, 'Lernstand'),
    el('ul', {}, ...STATUS.map(([k, label]) => el('li', {},
      el('span', { class: `legende-status s-${k}` }), el("strong", {}, label), `: ${auto(stufe[k])}`))),
    el('h3', {}, 'Ränge'),
    el('p', {}, 'Je Kategorie, Gruppe und insgesamt: Entdecker, Lehrling, Routinier, Experte, Meister, Großmeister. Es zählen nur im Test bestätigte Karten (Lernstand → „Was bedeuten die Ränge?“).'),
    el('h3', {}, 'Weltkarte'),
    el('p', {}, 'Im Lernstand unter „Weltkarte“: für eine Kategorie oder alle zusammen (Durchschnitt), welche Länder du schon kannst. Fahre über ein Land für Wert und Rang; ein Klick zeigt alle Karten des Landes, dort kannst du die Stufe selbst ändern. Zoomen mit Mausrad oder zwei Fingern.'),
    el('h3', {}, 'Speicherung'),
    el('p', {}, istApp ? 'Dein Lernstand liegt nur auf diesem Gerät. Unter „Lernstand“ kannst du ihn exportieren – als Sicherung vor einer Neuinstallation oder um ihn auf ein anderes Gerät zu übertragen.'
      : 'Dein Lernstand liegt nur in diesem Browser. Unter „Lernstand“ kannst du ihn exportieren und in einem anderen Browser importieren.'),
    el('p', {}, 'Die App erhebt keine persönlichen Daten und sendet nichts ins Internet.'),
    el('h3', {}, 'Daten'),
    el('p', {}, 'Quellen u. a. Weltbank, Our World in Data, Wikidata, UNESCO, CIA World Factbook und FIFA. Über das ⓘ an jeder Kategorie siehst du Erklärung, Quelle und Datenstand.'),
    el('p', {}, el('button', { type: 'button', class: 'btn', onclick: () => { dlg.close(); zeigeRechtliches('quellen'); } }, 'Quellen & Lizenzen')));
}
