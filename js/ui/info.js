// Dialoge: Erklärung einer Eigenschaft, alle Erklärungen, kurze App-Anleitung.
import { t, auto, sprache } from '../i18n/index.js';
import { el } from './dom.js';
import { ebene } from './zurueck.js';
import { icon } from './icons.js';
import { istApp } from '../native.js';
import { farbe, propFarbe, gruppiert, STATUS } from './theme.js';
import { GELERNT_AB, GOLD_AB } from '../storage/progress.js';
import { bereichText, wertebereich } from '../data/schaetzen.js';
import { formatNumber } from '../data/format.js';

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

// „Platz 1 ist das Land mit den meisten Einwohnern der Welt. Gewertet werden 197 Staaten.“
function platzierung(prop) {
  if (!prop.platzierung) return '';
  const n = daten ? Object.values(daten.staaten).filter(c => c[prop.key] != null).length : 0;
  return t('Platz 1 ist {satz}.', { satz: prop.platzierung }) + (n ? ' ' + t('Gewertet werden {n} Staaten.', { n }) : '');
}

// "500 bis 1,48 Mrd. Einwohner (Vatikanstadt bis Indien)" – Zahlen in der Rundung der Eigenschaft
function wertebereichText(prop) {
  if (!daten || prop.typ !== 'zahl') return '';
  const b = wertebereich(daten.staaten, prop);
  if (!b) return '';
  const zahl = v => formatNumber(v, Math.abs(v) >= 1e6 ? 'gross' : prop.rundung).replace(/^(ca\.|approx\.|about)\s*/, '');
  const e = prop.einheit || (prop.rundung === 'gross' ? prop.label : '');   // „1,46 Mrd. Einwohner“
  const einheit = !e ? '' : e === '%' && sprache === 'en' ? '%' : ' ' + e;
  return t('{von} bis {bis} ({land1} bis {land2})', { von: (prop.vorsatz ?? '') + zahl(b.min), bis: zahl(b.max) + einheit, land1: b.minLand, land2: b.maxLand });
}

export function zeigeEigenschaft(prop, index = 0) {
  const fakten = [
    ['Platzierung', platzierung(prop)],
    ['Wertebereich', wertebereichText(prop)],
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
export function darstellung() {
  const aktuell = window.TCDesign?.wahl() ?? 'system';
  const wahl = (wert, text) => el('label', { class: 'pill', style: farbe('blue') },
    el('input', { type: 'radio', name: 'design', value: wert, checked: aktuell === wert,
      onchange: () => window.TCDesign?.setze(wert) }),
    el('span', { class: 'pill-body' }, text));
  return el('div', { class: 'pills', role: 'radiogroup', 'aria-label': t('Darstellung') },
    wahl('system', 'Wie System'), wahl('hell', 'Hell'), wahl('dunkel', 'Dunkel'));
}

// Aufklappbarer Abschnitt der Anleitung
const abschnitt = (titel, ...inhalt) => el('details', { class: 'anleitung-teil' }, el('summary', {}, titel), ...inhalt);

// „So funktioniert's“ (Einstellungen → Hilfe): kurze, aufklappbare Abschnitte
export function zeigeAnleitung({ raenge = [], abzeichen = [] } = {}) {
  const stufe = {
    neu: 'noch nie abgefragt',
    nicht_gewusst: 'zuletzt nicht gewusst',
    gewusst: 'zuletzt gewusst',
    gold: t('{n}-mal hintereinander gewusst oder unter „Länder“ eingestellt – bleibt verankert, auch nach einer falschen Antwort. Verankerte Karten werden standardmäßig nicht mehr abgefragt (Lernstand-Filter im Menü)', { n: GOLD_AB }),
    gelernt: t('{n}-mal hintereinander gewusst – eine falsche Antwort setzt die Serie zurück', { n: GELERNT_AB }),
  };
  const liste = eintraege => el('ul', { class: 'anleitung-liste' }, ...eintraege.map(([marke, text]) => el('li', {}, marke, ' ', text)));
  oeffne(['So funktioniert die App'],
    el('p', {}, 'Lerne Zahlen und Fakten zu allen Ländern der Welt mit Karteikarten.'),
    abschnitt('Lernen',
      el('p', {}, 'Unter „Lernen“ wählst du Modus, Kategorien, Kontinente, Lernstand und Anzahl der Länder. Zu jedem Land erscheint pro Kategorie eine Karte.'),
      el('p', {}, 'Karte umdrehen und sagen, ob du es gewusst hast. Die Antwort lässt sich auf der Karte ändern. Richtige Antworten in Folge lassen die Stufe steigen.'),
      el('p', {}, '„Jetzt lernen“ auf der Startseite startet mit den zuletzt gewählten Einstellungen. Nur Fehler üben: im Menü unter „Weitere Optionen“ den Lernstand „Nicht gewusst“ wählen.')),
    abschnitt('Länder', el('p', {}, 'Unter „Länder“ öffnest du jedes Land mit allen Karten. In der Ansicht „Üben“ sind die Antworten abgedeckt und werden durch Antippen aufgedeckt. Eine Zeile antippen klappt die Stufen zum direkten Einstellen auf. Das zählt nicht für die Tagesserie.')),
    abschnitt('3 Leben', el('p', {}, 'eine Kategorie, Land für Land, bis drei Fehler. Dein Rekord wird je Kategorie gespeichert.')),
    abschnitt('Tagesserie', el('p', {}, 'Erreichst du dein Tagesziel (beantwortete Karten), wächst die Serie um einen Tag.')),
    abschnitt('Lernstufen', liste(STATUS.map(([k, label]) => [el('span', { class: `legende-status s-${k}` }), el('span', {}, el('strong', {}, label), `: ${auto(stufe[k])}`)]))),
    abschnitt('Ränge',
      el('p', {}, 'Ränge gibt es je Kategorie, je Gruppe und insgesamt – immer über alle Staaten der Welt (ohne Gebiete). Es zählt die Stufe, die du beim Lernen gewählt hast; „abgefragt“ heißt, die Karte hat schon eine Stufe.'),
      liste(raenge)),
    abschnitt('Abzeichen', el('p', {}, 'Ein Abzeichen je Land im Lernstand unter „Abzeichen“. Antippen zeigt die Sammelkarte.'), liste(abzeichen)),
    abschnitt('Platzierung', el('p', {}, 'Der Rang zeigt die Position unter allen Ländern, mit Kontinentfilter nur innerhalb der gewählten Kontinente. Platz 1 ist der höchste Wert, bei der FIFA-Weltrangliste das beste Team.')),
    abschnitt('Weltkarte', el('p', {}, 'Im Lernstand unter „Weltkarte“: für eine Kategorie oder alle zusammen (Durchschnitt), welche Länder du schon kannst. Fahre über ein Land für Wert und Rang; ein Klick zeigt alle Karten des Landes, dort kannst du die Stufe selbst ändern. Zoomen mit Mausrad oder zwei Fingern.')),
    abschnitt('Infokarten', el('p', {}, 'Auf der Rückseite Hauptstadt, Berg oder Fluss antippen: Foto, Lage, Fakten und der Name in Landessprache mit echter Aussprache.')),
    abschnitt('Speicherung',
      el('p', {}, istApp ? 'Dein Lernstand liegt nur auf diesem Gerät. Unter „Lernstand“ kannst du ihn exportieren – als Sicherung vor einer Neuinstallation oder um ihn auf ein anderes Gerät zu übertragen.'
        : 'Dein Lernstand liegt nur in diesem Browser. Unter „Lernstand“ kannst du ihn exportieren und in einem anderen Browser importieren.'),
      el('p', {}, 'Die App erhebt keine persönlichen Daten und sendet nichts ins Internet.')));
}
