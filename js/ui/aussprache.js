// Aussprache: echte Aufnahmen (Wikimedia Commons / Lingua Libre, freie Lizenzen), erzeugt von scripts/aussprache.py.
// Daten data/aussprache.json { QID: { namen: { sprache: Name }, audio: { sprache: { autor, lizenz, seite } } } },
// Dateien assets/aussprache/<QID>-<sprache>.m4a. Ohne Aufnahme kein Knopf (keine Computerstimme).
import { el } from './dom.js';
import { icon } from './icons.js';
import { t, sprache } from '../i18n/index.js';

let laden = null;
export function ladeAussprache(qid) {
  laden ??= fetch('./data/aussprache.json').then(r => r.json()).catch(() => ({}));
  return laden.then(d => d[qid] ?? {});
}

let spielt = null;
function abspielen(qid, s) {
  spielt?.pause();
  spielt = new Audio(`./assets/aussprache/${qid}-${s}.m4a`);
  spielt.play().catch(() => {});
}

const sprachname = code => {
  try { return new Intl.DisplayNames([sprache], { type: 'language' }).of(code); } catch { return code; }
};

// Lautsprecher-Knopf; andere Sprache als die App: mit Sprachkürzel (z. B. „PT“).
export function aufnahmeKnopf(qid, s) {
  const fremd = s !== sprache;
  const titel = fremd ? t('Anhören auf {sprache}', { sprache: sprachname(s) }) : t('Anhören');
  return el('button', {
    type: 'button', class: fremd ? 'sprech-btn fremd' : 'sprech-btn', title: titel, 'aria-label': titel,
    onclick: e => { e.stopPropagation(); e.preventDefault(); abspielen(qid, s); },
  }, icon('lautsprecher'), ...(fremd ? [el('span', {}, s.toUpperCase())] : []));
}
