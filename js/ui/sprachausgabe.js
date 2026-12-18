// Sprachausgabe über die Web Speech API, nur mit Stimmen auf dem Gerät (localService): Es geht kein Text
// an Online-Dienste. Knöpfe erscheinen nur, wenn eine passende Stimme vorhanden ist.
// Android (Capacitor) später über ein Plugin, siehe ROADMAP 7e.
import { el } from './dom.js';
import { icon } from './icons.js';
import { t, sprache } from '../i18n/index.js';

export const APP_SPRACHE = sprache === 'en' ? 'en-GB' : 'de-DE';

const synth = globalThis.speechSynthesis;
let stimmen = [];
const knoepfe = new Set();   // angezeigte Knöpfe; nach dem Laden der Stimmen ein-/ausblenden

function laden() {
  stimmen = synth ? synth.getVoices().filter(v => v.localService) : [];
  for (const k of knoepfe) {
    if (k.isConnected || !k.dataset.neu) zeigen(k);
    if (!k.isConnected && !k.dataset.neu) knoepfe.delete(k);
  }
}
if (synth) {
  laden();
  synth.addEventListener?.('voiceschanged', laden);
}

// Passende Stimme: genaue Sprache (z. B. "zh-TW") vor Grundsprache ("zh"), Standardstimme bevorzugt.
function stimmeFuer(lang) {
  const l = lang.toLowerCase();
  const basis = l.split('-')[0];
  const kandidaten = stimmen.filter(v => v.lang.toLowerCase().replace('_', '-') === l)
    .concat(stimmen.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === basis));
  return kandidaten.find(v => v.default) ?? kandidaten[0] ?? null;
}

export const kannSprechen = lang => !!stimmeFuer(lang);
const zeigen = k => { k.hidden = !kannSprechen(k.dataset.lang); };

// Abkürzungen der Anzeige in Sprechtext (je App-Sprache).
const ERSETZEN_DE = [
  [/\bca\. /g, 'circa '], [/\bMio\./g, 'Millionen'], [/\bMrd\./g, 'Milliarden'], [/\bBio\./g, 'Billionen'],
  [/\bTsd\./g, 'Tausend'], [/km²/g, 'Quadratkilometer'], [/°C/g, 'Grad Celsius'], [/\bEinw\./g, 'Einwohner'],
  [/\bu\. a\./g, 'und andere'], [/\bkm\b/g, 'Kilometer'], [/\bm\b/g, 'Meter'], [/ %/g, ' Prozent'],
  [/US\$/g, 'US-Dollar'], [/\bl Alkohol/g, 'Liter Alkohol'], [/\bmm\b/g, 'Millimeter'],
];
const ERSETZEN_EN = [
  [/\bapprox\. /g, 'approximately '], [/km²/g, 'square kilometres'], [/°C/g, 'degrees Celsius'],
  [/\bkm\b/g, 'kilometres'], [/\bm\b/g, 'metres'], [/ %/g, ' percent'], [/US\$/g, 'US dollars'],
  [/\bl of alcohol/g, 'litres of alcohol'], [/\bmm\b/g, 'millimetres'],
];
const ERSETZEN = sprache === 'en' ? ERSETZEN_EN : ERSETZEN_DE;
export function sprechtext(text) {
  return ERSETZEN.reduce((t, [re, ersatz]) => t.replace(re, ersatz), String(text));
}

export function sprich(text, lang = APP_SPRACHE) {
  const stimme = stimmeFuer(lang);
  if (!synth || !stimme) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(lang === APP_SPRACHE ? sprechtext(text) : text);
  u.voice = stimme;
  u.lang = stimme.lang;
  synth.speak(u);
}

const sprachname = code => {
  try { return new Intl.DisplayNames([sprache], { type: 'language' }).of(code); } catch { return code; }
};

// Lautsprecher-Knopf; text als String oder Funktion. lang ≠ App-Sprache: Knopf mit Sprachkürzel (z. B. „PT“).
// Unsichtbar, solange keine passende Gerätestimme da ist.
export function sprechKnopf(text, lang = APP_SPRACHE) {
  const fremd = lang !== APP_SPRACHE;
  const wort = typeof text === 'function' ? text : () => text;
  const knopf = el('button', {
    type: 'button',
    class: fremd ? 'sprech-btn fremd' : 'sprech-btn',
    title: fremd ? t('Vorlesen auf {sprache}', { sprache: sprachname(lang) }) : t('Vorlesen'),
    'aria-label': fremd ? t('Vorlesen auf {sprache}', { sprache: sprachname(lang) }) : t('Vorlesen'),
    onclick: e => { e.stopPropagation(); e.preventDefault(); sprich(wort(), lang); },
  }, icon('lautsprecher'), ...(fremd ? [el('span', {}, lang.split('-')[0].toUpperCase())] : []));
  knopf.dataset.lang = lang;
  knopf.dataset.neu = '1';   // noch nicht eingehängt: beim nächsten Laden nicht verwerfen
  queueMicrotask(() => { delete knopf.dataset.neu; });
  zeigen(knopf);
  knoepfe.add(knopf);
  return knopf;
}
