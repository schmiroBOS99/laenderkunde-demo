// Rekorde im Modus „3 Leben“ je Eigenschaft (und Abfrageart): localStorage "rekorde" { "<key>|<abfrage>": n }
const KEY = 'rekorde';

export function loadRekorde() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

export const rekordKey = (propKey, abfrage) => `${propKey}|${abfrage}`;

// Speichert n, wenn es ein neuer Rekord ist; liefert true bei neuem Rekord.
export function meldeErgebnis(propKey, abfrage, n) {
  const r = loadRekorde();
  const k = rekordKey(propKey, abfrage);
  if (n <= (r[k] ?? 0)) return false;
  r[k] = n;
  try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* Speicher nicht verfügbar */ }
  return true;
}
