// Sprache der App (Deutsch/Englisch). Deutscher Text = Schlüssel, en.js liefert die Übersetzung;
// Platzhalter {name} werden ersetzt. Sprache: gespeichert, sonst aus navigator.language.
import EN from './en.js';

const KEY = 'sprache';
export const SPRACHEN = [['de', 'Deutsch'], ['en', 'English']];

function start() {
  const url = new URLSearchParams(location.search).get('lang');   // z. B. rechtliches.html?lang=en (Store-Link)
  if (url === 'de' || url === 'en') return url;
  const s = localStorage.getItem(KEY);
  if (s === 'de' || s === 'en') return s;
  return (navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
}
export const sprache = start();
export const LOCALE = sprache === 'en' ? 'en-GB' : 'de-DE';
document.documentElement.lang = sprache;

// Wechsel lädt die Seite neu (alle Texte und Zahlenformate werden neu aufgebaut).
export function setzeSprache(s) {
  localStorage.setItem(KEY, s);
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) { url.searchParams.set('lang', s); location.replace(url); }   // ?lang= hat Vorrang
  else location.reload();
}

const fehlend = new Set();   // fehlende Übersetzungen, zum Prüfen: window.fehlendeTexte
window.fehlendeTexte = fehlend;

export function t(text, werte) {
  let s = text;
  if (sprache === 'en') {
    s = EN[text];
    if (s === undefined) { fehlend.add(text); s = text; }
  }
  return werte ? s.replace(/\{(\w+)\}/g, (_, k) => werte[k] ?? '') : s;
}

// Für el(): feste Texte ohne Platzhalter, nur wenn eine Übersetzung existiert (sonst unverändert, ohne Meldung).
export function auto(text) {
  return sprache === 'en' && typeof text === 'string' && EN[text] !== undefined ? EN[text] : text;
}

// Datenfelder: Land[key + "_en"] bzw. prop.en[key], sonst deutsch.
export function feld(obj, key) {
  if (sprache !== 'en' || !obj) return obj?.[key];
  const v = obj[`${key}_en`];
  return v === undefined || v === null ? obj[key] : v;
}
export function propText(prop, key) {
  return (sprache === 'en' && prop.en?.[key] !== undefined) ? prop.en[key] : prop[key];
}
export const landName = c => (sprache === 'en' && c.name_en) || c.name_de;
