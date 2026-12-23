// Lernstand pro Land × Eigenschaft in localStorage. Key: "ISO3|propKey".
const KEY = 'lernstand';

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch { /* Speicher nicht verfügbar */ }
}

// Stufen: neu → nicht_gewusst (rot) → gewusst (grün) → gelernt (dunkelgrün, GELERNT_AB in Folge)
// → gold (GOLD_AB in Folge oder selbst eingestuft). Gold sinkt nie automatisch, nur über setStufe.
export const GELERNT_AB = 3;
export const GOLD_AB = 10;
export const STUFEN = ['neu', 'nicht_gewusst', 'gewusst', 'gelernt', 'gold'];

// Richtige Antworten in Folge; ältere Einträge ohne "serie": 1 bei zuletzt gewusst, sonst 0.
const serieOf = e => e.serie ?? (e.letztes === 'gewusst' ? 1 : 0);
const eintrag = (progress, iso3, propKey) => progress[`${iso3}|${propKey}`];

// Richtige Antworten in Folge einer Karte (0 ohne Eintrag)
export function serieVon(progress, iso3, propKey) {
  const e = eintrag(progress, iso3, propKey);
  return e ? serieOf(e) : 0;
}

export function statusOf(progress, iso3, propKey) {
  const e = eintrag(progress, iso3, propKey);
  if (!e || !e.letztes) return 'neu';
  if (e.gold) return 'gold';
  if (e.letztes !== 'gewusst') return 'nicht_gewusst';
  return serieOf(e) >= GELERNT_AB ? 'gelernt' : 'gewusst';
}

// Bestätigt = die aktuelle Stufe wurde in einer geprüften Abfrage (Eingabe) richtig beantwortet.
// Nur bestätigte Karten zählen später für die Ränge.
export function istBestaetigt(progress, iso3, propKey) {
  return !!eintrag(progress, iso3, propKey)?.bestaetigt;
}

// Setzt serie/gold/bestaetigt nach einer Antwort; v = Zustand vor der Antwort.
function wende(e, v, gewusst, geprueft) {
  e.serie = gewusst ? v.serie + 1 : 0;
  const gold = v.gold || e.serie >= GOLD_AB;
  // Gold: nur geprüfte Antworten ändern die Bestätigung; sonst bestätigt nur eine geprüfte richtige Antwort.
  const bestaetigt = v.gold ? (geprueft ? gewusst : v.bestaetigt) : geprueft && gewusst;
  if (gold) e.gold = true; else delete e.gold;
  if (bestaetigt) e.bestaetigt = true; else delete e.bestaetigt;
  e.letztes = gewusst ? 'gewusst' : 'nicht_gewusst';
  e.ts = Date.now();
}
const zustand = e => ({ serie: serieOf(e), gold: !!e.gold, bestaetigt: !!e.bestaetigt, letztes: e.letztes });

// geprueft = Antwort wurde von der App geprüft (Eingabe), nicht selbst eingeschätzt.
export function recordAnswer(iso3, propKey, gewusst, geprueft = false) {
  const progress = loadProgress();
  const k = `${iso3}|${propKey}`;
  const e = progress[k] ?? { gefragt: 0, gewusst: 0, nicht_gewusst: 0 };
  e.vorher = zustand(e);   // für reviseAnswer
  delete e.serie_vorher;
  e.gefragt += 1;
  e[gewusst ? 'gewusst' : 'nicht_gewusst'] += 1;
  wende(e, e.vorher, gewusst, geprueft);
  progress[k] = e;
  saveProgress(progress);
}

// Korrigiert die zuletzt gespeicherte Antwort (gefragt bleibt gleich); die Korrektur gilt als ungeprüft.
export function reviseAnswer(iso3, propKey, gewusst) {
  const progress = loadProgress();
  const e = progress[`${iso3}|${propKey}`];
  const neu = gewusst ? 'gewusst' : 'nicht_gewusst';
  if (!e || e.letztes === neu) return;
  e[e.letztes] = Math.max(0, e[e.letztes] - 1);
  e[neu] += 1;
  const v = e.vorher ?? { serie: e.serie_vorher ?? 0, gold: false, bestaetigt: false };
  wende(e, v, gewusst, false);
  saveProgress(progress);
}

// Stufe direkt setzen: Selbsteinschätzung (zaehlen = true, zählt als Antwort) oder manuelle Korrektur.
// Darf auch Gold herabstufen. "neu" löscht den Eintrag.
// korrektur = true: ersetzt die eben gesetzte Selbsteinschätzung (Zustand davor wird wiederhergestellt).
export function setStufe(iso3, propKey, stufe, { zaehlen = false, korrektur = false } = {}) {
  if (!STUFEN.includes(stufe)) throw new Error(`Unbekannte Stufe: ${stufe}`);
  const progress = loadProgress();
  const k = `${iso3}|${propKey}`;
  if (stufe === 'neu') { delete progress[k]; saveProgress(progress); return; }
  const e = progress[k] ?? { gefragt: 0, gewusst: 0, nicht_gewusst: 0 };
  if (korrektur && e.vorher) {
    if (zaehlen) { e.gefragt -= 1; e[e.letztes] = Math.max(0, e[e.letztes] - 1); }
    const v = e.vorher;
    Object.assign(e, { serie: v.serie, letztes: v.letztes });
    if (v.gold) e.gold = true; else delete e.gold;
    if (v.bestaetigt) e.bestaetigt = true; else delete e.bestaetigt;
  } else {
    e.vorher = zustand(e);
  }
  const vorher = statusOf({ [k]: e }, iso3, propKey);
  delete e.serie_vorher;
  const gewusst = stufe !== 'nicht_gewusst';
  if (zaehlen) { e.gefragt += 1; e[gewusst ? 'gewusst' : 'nicht_gewusst'] += 1; }
  e.letztes = gewusst ? 'gewusst' : 'nicht_gewusst';
  e.serie = { nicht_gewusst: 0, gewusst: 1, gelernt: GELERNT_AB, gold: Math.max(serieOf(e), GELERNT_AB) }[stufe];
  if (stufe === 'gold') e.gold = true; else delete e.gold;
  if (stufe !== vorher) delete e.bestaetigt;   // neue Stufe ist (noch) nicht bestätigt
  e.ts = Date.now();
  progress[k] = e;
  saveProgress(progress);
}

export function exportProgress() {
  return JSON.stringify({ app: 'laender-lernapp', version: 1, exportiert: new Date().toISOString(), lernstand: loadProgress() }, null, 2);
}

const valid = e => e && typeof e === 'object'
  && Number.isFinite(e.gefragt) && Number.isFinite(e.gewusst) && Number.isFinite(e.nicht_gewusst)
  && ['gewusst', 'nicht_gewusst'].includes(e.letztes) && Number.isFinite(e.ts)
  && (e.serie === undefined || Number.isFinite(e.serie))
  && (e.gold === undefined || typeof e.gold === 'boolean')
  && (e.bestaetigt === undefined || typeof e.bestaetigt === 'boolean');

// Führt einen Export mit dem aktuellen Stand zusammen; pro Key gewinnt der neuere Eintrag.
// Liefert die Anzahl übernommener Einträge; wirft bei ungültiger Datei.
export function importProgress(text) {
  const data = JSON.parse(text);
  const incoming = data?.lernstand;
  if (!incoming || typeof incoming !== 'object') throw new Error('Keine Lernstand-Datei');
  const progress = loadProgress();
  let n = 0;
  for (const [k, e] of Object.entries(incoming)) {
    if (!/^[A-Z0-9]{3}\|\w+$/.test(k) || !valid(e)) continue;
    if (!progress[k] || progress[k].ts < e.ts) { progress[k] = e; n += 1; }
  }
  saveProgress(progress);
  return n;
}

export function resetProgress() {
  try { localStorage.removeItem(KEY); } catch { /* ignorieren */ }
}
