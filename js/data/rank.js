// Rangberechnung zur Laufzeit: Platz 1 = höchster Wert (bei richtung "aufsteigend" der niedrigste,
// z. B. FIFA-Platz). Gleiche Werte teilen sich den Platz. Gesamtzahl = Anzahl Länder mit Wert.
// Texteigenschaften haben keinen Rang.
import { t } from '../i18n/index.js';

const cache = new Map();

function buildRanks(countries, prop) {
  const key = prop.key;
  const vz = prop.richtung === 'aufsteigend' ? 1 : -1;
  const list = Object.values(countries)
    .filter(c => typeof c[key] === 'number')
    .sort((a, b) => vz * (a[key] - b[key]));
  const ranks = new Map();
  list.forEach((c, i) => {
    const prev = list[i - 1];
    const platz = prev && prev[key] === c[key] ? ranks.get(prev.iso3).platz : i + 1;
    ranks.set(c.iso3, { platz, von: list.length });
  });
  return ranks;
}

// Liefert { platz, von, eingeordnet? } oder null (kein Wert bzw. Texteigenschaft).
// scopeKey benennt die Vergleichsgruppe (z. B. "Europa"), damit Teilmengen getrennt gecacht werden.
// Länder außerhalb der Vergleichsgruppe (Gebiete) werden eingeordnet, ohne mitzuzählen:
// Platz = 1 + Anzahl besserer Länder, eingeordnet = true.
export function getRank(countries, prop, country, scopeKey = 'welt') {
  if (prop.typ !== 'zahl') return null;
  const k = `${prop.key}|${scopeKey}`;
  if (!cache.has(k)) cache.set(k, buildRanks(countries, prop));
  const ranks = cache.get(k);
  if (ranks.has(country.iso3)) return ranks.get(country.iso3);
  const v = country[prop.key];
  if (typeof v !== 'number') return null;
  const vz = prop.richtung === 'aufsteigend' ? 1 : -1;
  const besser = Object.values(countries).filter(c => typeof c[prop.key] === 'number' && vz * (c[prop.key] - v) < 0).length;
  return { platz: besser + 1, von: ranks.size, eingeordnet: true };
}

export function formatRank(rank) {
  if (!rank) return '';
  return t(rank.eingeordnet ? 'wie Platz {platz} von {von}' : 'Platz {platz} von {von}', rank);
}

export function clearRankCache() {
  cache.clear();
}
