// Menü-Einstellungen in localStorage merken.

// Länderauswahl: UN-Staaten | + sonstige (Beobachter, Taiwan, Kosovo) | + Gebiete
export const LAENDER = [['un', 'UN-Staaten'], ['staaten', '+ sonstige'], ['alle', '+ Gebiete']];
export function laenderErlaubt(c, s) {
  if (s.laender === 'alle') return true;
  if (s.laender === 'staaten') return c.status !== 'gebiet';
  return c.status === 'un';
}
const KEY = 'einstellungen';

export const DEFAULTS = {
  eigenschaften: null,        // null = alle
  kontinente: null,           // null = alle
  laender: 'un',              // "un" = UN-Staaten, "staaten" = + Beobachter/sonstige, "alle" = + Gebiete
  lernstand: ['neu', 'nicht_gewusst', 'gewusst', 'gelernt'],
  anzahl: 10,
  art: 'lernen',              // "lernen" = umdrehen + selbst einstufen, "testen" = Eingabe wird geprüft
  modus: 'wert',              // Abfrage im Testmodus: "wert" = Werte schätzen, "platz" = Platzierung schätzen
};

// Beim ersten Start vorausgewählt
const START_GRUPPE = 'Steckbrief';

export function loadSettings() {
  try {
    const gespeichert = JSON.parse(localStorage.getItem(KEY) || '{}');
    const s = { ...DEFAULTS, ...gespeichert };
    // Früher nur UN ja/nein („Alle“ = inkl. Beobachter und sonstige)
    if (gespeichert.nurUN !== undefined && gespeichert.laender === undefined) s.laender = gespeichert.nurUN ? 'un' : 'staaten';
    delete s.nurUN;
    // Version 1 kannte nur "gelernt" (= heute "gewusst"); beide Stufen übernehmen.
    if (!s.v2 && s.lernstand.includes('gelernt') && !s.lernstand.includes('gewusst')) {
      s.lernstand = [...s.lernstand, 'gewusst'];
    }
    return s;
  } catch {
    return { ...DEFAULTS };
  }
}

// Gewählte Eigenschaften; Eigenschaften, die beim Speichern noch unbekannt waren, sind automatisch gewählt.
// Ältere Einstellungen ohne "bekannt": alles Nicht-Gewählte gilt als neu (einmalig wieder angehakt).
// Erster Start (nichts gespeichert): nur die Steckbrief-Eigenschaften.
export function selectedProps(settings, properties) {
  const alleKeys = properties.map(p => p.key);
  if (!settings.eigenschaften) return properties.filter(p => p.gruppe === START_GRUPPE).map(p => p.key);
  const bekannt = settings.bekannt ?? settings.eigenschaften;
  return alleKeys.filter(k => settings.eigenschaften.includes(k) || !bekannt.includes(k));
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...settings, v2: true }));
  } catch { /* Speicher nicht verfügbar */ }
}
