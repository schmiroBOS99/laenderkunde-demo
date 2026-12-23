// Geführte Tour: beim ersten Start automatisch, danach über Einstellungen → Hilfe erneut aufrufbar.
// Dialog mit Schritten (Bild, Titel, Text); Zurück/Weiter, Punkte, Überspringen, Pfeiltasten.
import { t } from '../i18n/index.js';
import { el } from './dom.js';
import { icon } from './icons.js';
import { oeffne } from './info.js';
import { farbe, statusFarbe, STATUS } from './theme.js';
import { GELERNT_AB, GOLD_AB } from '../storage/progress.js';

const KEY = 'tour';   // localStorage: "gesehen" nach dem ersten Schließen

// Kleine Bildchen aus vorhandenen Symbolen und Stufenfarben.
const kachel = (name, f) => el('span', { class: 'tour-kachel', style: farbe(f) }, icon(name));
const stufe = key => el('span', { class: 'tour-stufe', style: statusFarbe(key) },
  t(STATUS.find(([k]) => k === key)[1]));

const SCHRITTE = () => [
  { titel: 'Willkommen!', bild: [kachel('globus', 'blue')],
    text: 'Terra Cognita ist der strukturierte Weg zu echtem Länderwissen: 197 Staaten, 33 Kategorien – von der Hauptstadt bis zur Lebenserwartung. Du lernst Schritt für Schritt und siehst jederzeit, wie viel der Welt du schon kennst.' },
  { titel: 'Lernen starten', bild: [kachel('karten', 'orange')],
    text: 'Unter „Lernen“ wählst du Kategorien, Kontinente und die Anzahl der Länder. „Jetzt lernen“ auf der Startseite startet sofort mit deinen letzten Einstellungen. Länder, die du lange nicht hattest, kommen zuerst dran.' },
  { titel: 'Karte umdrehen', bild: [kachel('einwohner', 'teal'), kachel('pfeil', 'yellow'), kachel('ja', 'green')],
    text: 'Überlege dir die Antwort und tippe die Karte an. Die Rückseite zeigt die Lösung und bei Zahlen den Rang des Landes. Dann sagst du ehrlich: Gewusst oder Nicht gewusst.' },
  { titel: 'Infos und Infokarten', bild: [kachel('info', 'blue'), kachel('hauptstadt', 'purple'), kachel('fluss', 'teal')],
    text: 'Das ⓘ erklärt jede Kategorie: was gemessen wird und wer Platz 1 ist. Tippst du auf der Rückseite Hauptstadt, Berg oder Fluss an, öffnet sich eine Infokarte mit Foto, Lage und echter Aussprache.' },
  { titel: 'Lernstufen', fertig: true, bild: [el('span', { class: 'tour-stufen' }, ...['nicht_gewusst', 'gewusst', 'gelernt', 'gold'].map(stufe))],
    text: t('Jede Karte hat eine Stufe. Mit richtigen Antworten steigt sie: {gelernt}-mal in Folge = Gefestigt, {gold}-mal = Verankert. Eine falsche Antwort macht sie wieder rot – nur Verankertes bleibt. So übst du genau das, was noch nicht sitzt.',
      { gelernt: GELERNT_AB, gold: GOLD_AB }) },
  { titel: 'Länder', bild: [kachel('globus', 'blue'), kachel('ja', 'green')],
    text: 'Unter „Länder“ öffnest du jedes Land mit allen Karten. In der Ansicht „Üben“ sind die Antworten abgedeckt: aufdecken, dich prüfen und die Stufe direkt einstellen – ideal, um vorhandenes Wissen schnell einzuordnen.' },
  { titel: '3 Leben', bild: [kachel('herz', 'pink')],
    text: 'Die Herausforderung zwischendurch: eine Kategorie, Land für Land, bis du dreimal falsch liegst. Zahlen schätzt du – richtig ist alles innerhalb der Toleranz. Dein Rekord wird je Kategorie gespeichert.' },
  { titel: 'Dein Wissen im Überblick', bild: [kachel('diagramm', 'green'), kachel('globus', 'green')],
    text: 'Unter „Lernstand“ siehst du Fortschritt und Rang je Kategorie – vom Entdecker bis zum Großmeister. Die Weltkarte färbt jedes Land nach deiner Lernstufe: So erkennst du sofort, wo deine Lücken liegen.' },
  { titel: 'Abzeichen sammeln', bild: [kachel('abzeichen', 'yellow')],
    text: 'Kennst du alle Steckbrief-Karten eines Landes, bekommst du sein Abzeichen – in Grün, Dunkelgrün und Gold. Jedes Abzeichen ist eine Sammelkarte als Briefmarke. Sammle die ganze Welt!' },
  { titel: 'Lernstand sichern', bild: [kachel('export', 'yellow'), kachel('import', 'teal')],
    text: 'Dein Lernstand bleibt nur auf diesem Gerät. Unter „Lernstand“ oder in den Einstellungen kannst du ihn exportieren und auf einem anderen Gerät wieder importieren.' },
];

export const tourGesehen = () => localStorage.getItem(KEY) === 'gesehen';

export function zeigeTour() {
  const schritte = SCHRITTE();
  let i = 0;
  const titel = el('span', {});
  const bild = el('div', { class: 'tour-bild', 'aria-hidden': 'true' });
  const text = el('p', { class: 'tour-text', 'aria-live': 'polite' });
  const punkte = el('div', { class: 'tour-punkte' }, ...schritte.map((_, n) =>
    el('button', { type: 'button', class: 'tour-punkt', 'aria-label': t('Schritt {n}', { n: n + 1 }),
      onclick: () => zeige(n) })));
  const zurueck = el('button', { type: 'button', class: 'btn', onclick: () => zeige(i - 1) }, t('Zurück'));
  const weiter = el('button', { type: 'button', class: 'btn btn-primary', onclick: () => {
    if (i < schritte.length - 1) zeige(i + 1); else dlg.close();
  } });
  const ueberspringen = el('button', { type: 'button', class: 'link tour-skip', onclick: () => dlg.close() },
    t('Überspringen'));

  const dlg = oeffne([titel], bild, text, punkte,
    el('div', { class: 'tour-knoepfe' }, ueberspringen, zurueck, weiter));
  dlg.classList.add('tour');
  dlg.addEventListener('close', () => localStorage.setItem(KEY, 'gesehen'));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && i < schritte.length - 1) zeige(i + 1);
    if (e.key === 'ArrowLeft' && i > 0) zeige(i - 1);
  });

  function zeige(n) {
    i = n;
    const s = schritte[i];
    titel.textContent = t(s.titel);
    bild.replaceChildren(...s.bild);
    text.textContent = s.fertig ? s.text : t(s.text);   // fertig = schon mit Werten übersetzt
    punkte.querySelectorAll('button').forEach((b, k) => b.toggleAttribute('aria-current', k === i));
    zurueck.hidden = i === 0;
    const letzter = i === schritte.length - 1;
    ueberspringen.hidden = letzter;
    weiter.replaceChildren(letzter ? t('Los geht’s') : t('Weiter'), ...(letzter ? [] : [icon('pfeil')]));
    weiter.focus();
  }
  zeige(0);
}
