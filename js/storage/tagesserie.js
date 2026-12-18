// Tagesserie: Ein Tag zählt, wenn das Tagesziel (beantwortete Karten, Lernen oder Testen) erreicht ist.
// localStorage "tagesserie": { datum, heute, serie, erfuellt (Datum des letzten erreichten Ziels), ziel }
const KEY = 'tagesserie';
export const ZIELE = [10, 20, 30, 50];
const STANDARD = { datum: null, heute: 0, serie: 0, erfuellt: null, ziel: 20 };

const tag = (d = new Date()) => d.toLocaleDateString('sv');   // YYYY-MM-DD in Ortszeit
const gestern = () => { const d = new Date(); d.setDate(d.getDate() - 1); return tag(d); };

function laden() {
  try { return { ...STANDARD, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...STANDARD }; }
}
function speichern(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Speicher nicht verfügbar */ }
}

// Stand für heute: { heute, ziel, serie (aktuell laufende Tage), erreicht (heute schon geschafft) }
export function tagesstand() {
  const s = laden();
  const heute = s.datum === tag() ? s.heute : 0;
  const laeuft = s.erfuellt === tag() || s.erfuellt === gestern();
  return { heute, ziel: s.ziel, serie: laeuft ? s.serie : 0, erreicht: s.erfuellt === tag() };
}

// Ziel heute erreicht → Serie fortsetzen (gestern erreicht) oder neu beginnen.
function pruefeZiel(s) {
  if (s.datum === tag() && s.heute >= s.ziel && s.erfuellt !== tag()) {
    s.serie = s.erfuellt === gestern() ? s.serie + 1 : 1;
    s.erfuellt = tag();
  }
}

// Eine beantwortete Karte zählen.
export function zaehleKarte() {
  const s = laden();
  if (s.datum !== tag()) { s.datum = tag(); s.heute = 0; }
  s.heute += 1;
  pruefeZiel(s);
  speichern(s);
}

// Ein kleineres Ziel kann heute schon erreicht sein.
export function setzeZiel(ziel) {
  const s = laden();
  s.ziel = ziel;
  pruefeZiel(s);
  speichern(s);
}
