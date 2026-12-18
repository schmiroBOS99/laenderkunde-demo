// Prüfung freier Texteingaben im Testmodus. Streng: Groß/Klein, Akzente, Satzzeichen und Leerzeichen egal,
// sonst muss die Antwort stimmen. Ausnahmen je Eigenschaft (Feld "pruefung" in properties.json):
//   "person": Nachname genügt (jedes Ende des Namens, z. B. „Steinmeier“, „Van der Bellen“); mehrere Personen: alle.
//   "liste":  alle genannten Einträge (z. B. Amtssprachen), Reihenfolge und Trennzeichen egal.
// Alternative Schreibweisen stehen im Land unter prop.alternativen (Hauptstadt, Erhebung).

// Kleinbuchstaben ohne Akzente, ß → ss, Satzzeichen → Leerzeichen; liefert Wörter.
export function woerter(text) {
  return String(text ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/ß/g, 'ss').replace(/[øœæ]/g, m => ({ ø: 'o', œ: 'oe', æ: 'ae' })[m])
    .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
}
const kompakt = text => woerter(text).join('');

// Klammerzusätze („(56 %)“, „(zugleich Staatsoberhaupt)“) und „u. a.“/„and others“ gehören nicht zur Antwort.
export const ohneZusatz = text => String(text ?? '').replace(/\s*\([^)]*\)/g, '').replace(/\s*(u\. a\.|and others)$/, '').trim();

const ROEMISCH = /^[ivx]+$/;

// "Ferdinand Marcos, Jr." / "Guillaume V, Großherzog von Luxembourg" bleiben je eine Person.
function personen(text) {
  const teile = ohneZusatz(text).split(/,\s*/);
  const out = [];
  for (const t of teile) {
    if (out.length && /^(jr|sr|großherzog|großherzogin|könig|königin|fürst|fürstin|grand duke|king|queen|prince)\b/i.test(t)) continue;
    out.push(t);
  }
  return out;
}

// Gültige Antworten für eine Person als Wortfolgen: voller Name und jedes Namensende
// (ohne „Jr.“ und Ordnungszahl wie „III.“), z. B. „steinmeier“, „van der bellen“.
function personVarianten(name) {
  const w = woerter(name).filter(x => x !== 'jr' && x !== 'sr');
  const kern = w.filter(x => !ROEMISCH.test(x));
  return [w, ...kern.map((_, i) => kern.slice(i))];
}

// Prüft, ob alle Einträge (als Wortfolgen) in der Antwort vorkommen und nichts übrig bleibt
// außer Bindewörtern. varianten: je Eintrag eine Menge gültiger Wortfolgen (Arrays).
function alleEnthalten(antwort, eintraege) {
  let rest = ` ${woerter(antwort).join(' ')} `;
  for (const varianten of eintraege) {
    const treffer = [...varianten].sort((a, b) => b.length - a.length)
      .find(v => rest.includes(` ${v.join(' ')} `));
    if (!treffer) return false;
    rest = rest.replace(` ${treffer.join(' ')} `, ' ');
  }
  return rest.trim().split(' ').every(x => ['', 'und', 'sowie', 'u', 'a', 'and'].includes(x));
}

// Musterantworten für die Anzeige („Richtig wäre …“).
export function richtigeAntwort(country, prop, feld = prop.key) {
  return ohneZusatz(country[feld]);
}

// country, prop: Datensätze; feld: geprüftes Feld (bei Namensfragen z. B. "hoechster_punkt_name").
export function pruefeText(country, prop, eingabe, feld = prop.key) {
  const wert = country[feld];
  if (!woerter(eingabe).length || wert == null) return false;
  if (prop.pruefung === 'person') return alleEnthalten(eingabe, personen(wert).map(personVarianten));
  if (prop.pruefung === 'liste') {
    const eintraege = ohneZusatz(wert).split(/,\s*/).filter(Boolean).map(t => [woerter(t)]);
    return alleEnthalten(eingabe, eintraege);
  }
  const alternativen = feld === prop.key || feld === prop.namensfeld ? country[prop.alternativen] ?? [] : [];
  const k = kompakt(eingabe);
  return [wert, ...alternativen].some(n => kompakt(ohneZusatz(n)) === k);
}
