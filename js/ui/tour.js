// Geführte Tour: beim ersten Start automatisch, danach über „Info“ erneut aufrufbar.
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
    text: 'Lerne Zahlen und Fakten zu allen Ländern der Welt – Hauptstädte, Einwohner, Berge, Flüsse und vieles mehr – mit Karteikarten.' },
  { titel: 'Spiel starten', bild: [kachel('karten', 'orange'), kachel('testen', 'coral'), kachel('herz', 'pink')],
    text: 'Wähle „Lernen“, „Testen“ oder „3 Leben“. Im Menü legst du Kategorien, Kontinente und die Anzahl der Länder fest. „Jetzt lernen“ auf der Startseite startet sofort.' },
  { titel: 'Karten umdrehen und schätzen', bild: [kachel('einwohner', 'teal'), kachel('pfeil', 'yellow'), kachel('hauptstadt', 'purple')],
    text: 'Beim Lernen tippst du eine Karte an, um sie umzudrehen. Beim Testen gibst du die Antwort ein: Texte tippen, Zahlen schätzen – richtig ist alles innerhalb der Toleranz auf der Karte.' },
  { titel: 'Wertung', bild: [kachel('ja', 'green'), kachel('nein', 'coral')],
    text: 'Beim Lernen stufst du dich selbst ein. Im Test prüft die App deine Antwort. Nur Tests bestätigen eine Karte – und nur bestätigte Karten zählen für deine Ränge.' },
  { titel: 'Lernstufen', fertig: true, bild: [el('span', { class: 'tour-stufen' }, ...['nicht_gewusst', 'gewusst', 'gelernt', 'gold'].map(stufe))],
    text: t('Jede Karte hat eine Stufe. Richtig beantwortet steigt sie: {gelernt}-mal in Folge = Gefestigt, {gold}-mal = Gold. Eine falsche Antwort macht sie wieder rot – außer bei Gold.',
      { gelernt: GELERNT_AB, gold: GOLD_AB }) },
  { titel: 'Weltkarte', bild: [kachel('globus', 'green'), kachel('diagramm', 'blue')],
    text: 'Unter „Lernstand“ siehst du deinen Fortschritt und auf der Weltkarte, welche Länder du schon kannst. Ein Klick auf ein Land zeigt alle seine Karten.' },
  { titel: 'Lernstand sichern', bild: [kachel('export', 'yellow'), kachel('import', 'teal')],
    text: 'Dein Lernstand bleibt nur auf diesem Gerät. Unter „Lernstand“ kannst du ihn exportieren und auf einem anderen Gerät importieren.' },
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
