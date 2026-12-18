// Wissensränge je Eigenschaft, Gruppe und gesamt (alle Länder mit Wert, weltweit).
// Es zählen nur bestätigte Karten (im Test richtig beantwortet); rote Karten zählen immer als rot.
// Unbestätigte grüne/dunkelgrüne/Gold-Karten gelten für den Rang als noch nicht abgefragt
// (Gold nach falscher Testantwort als rot).
import { statusOf, istBestaetigt } from '../storage/progress.js';

export const RAENGE = [
  { key: 'entdecker', label: 'Entdecker', regel: 'weniger als 50 % der Karten bestätigt' },
  { key: 'lehrling', label: 'Lehrling', regel: 'mind. 50 % der Karten bestätigt oder rot' },
  { key: 'routinier', label: 'Routinier', regel: 'mind. 80 % bestätigt oder rot, höchstens 20 % rot' },
  { key: 'experte', label: 'Experte', regel: 'mind. 95 % bestätigt oder rot, höchstens 5 % rot' },
  { key: 'meister', label: 'Meister', regel: 'alle Karten bestätigt, mindestens grün' },
  { key: 'grossmeister', label: 'Großmeister', regel: 'alle Karten bestätigt Gold' },
];

const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';

// Stufe einer Karte für die Ränge: 'neu' | 'nicht_gewusst' | 'gewusst' | 'gelernt' | 'gold'
// Gold bleibt nach einer falschen Testantwort Gold, zählt für den Rang aber als rot.
export function rangStufe(progress, iso3, key) {
  const s = statusOf(progress, iso3, key);
  if (s === 'neu' || s === 'nicht_gewusst') return s;
  if (istBestaetigt(progress, iso3, key)) return s;
  return progress[`${iso3}|${key}`].letztes === 'nicht_gewusst' ? 'nicht_gewusst' : 'neu';
}

// Zählt über alle Länder mit Wert für die Eigenschaften props.
export function zaehleRang(countries, props, progress) {
  const z = { gesamt: 0, rot: 0, bestaetigt: 0, gold: 0 };
  for (const c of Object.values(countries)) {
    for (const p of props) {
      if (!hasValue(c, p.key)) continue;
      z.gesamt += 1;
      const s = rangStufe(progress, c.iso3, p.key);
      if (s === 'nicht_gewusst') z.rot += 1;
      else if (s !== 'neu') z.bestaetigt += 1;
      if (s === 'gold') z.gold += 1;
    }
  }
  return z;
}

// Liefert den Rang (Eintrag aus RAENGE) und den Index; null ohne Karten.
export function rangAus(z) {
  if (z.gesamt === 0) return null;
  const q = (z.bestaetigt + z.rot) / z.gesamt;
  const r = z.rot / z.gesamt;
  let i = 0;
  if (z.gold === z.gesamt) i = 5;
  else if (z.bestaetigt === z.gesamt) i = 4;
  else if (q >= 0.95 && r <= 0.05) i = 3;
  else if (q >= 0.8 && r <= 0.2) i = 2;
  else if (q >= 0.5) i = 1;
  return { ...RAENGE[i], index: i };
}

export const rang = (countries, props, progress) => {
  const z = zaehleRang(countries, props, progress);
  return { z, rang: rangAus(z) };
};
