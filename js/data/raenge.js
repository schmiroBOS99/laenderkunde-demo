// Wissensränge je Eigenschaft, Gruppe und gesamt (alle Länder mit Wert, weltweit).
// Es zählt die Lernstufe jeder Karte (Selbsteinschätzung); „abgefragt“ = Karte hat eine Stufe.
// Mit Testmodus (TESTMODUS) zählen nur bestätigte Karten; Gold nach falscher Testantwort als rot.
import { statusOf, istBestaetigt } from '../storage/progress.js';
import { TESTMODUS } from '../funktionen.js';

export const RAENGE = [
  { key: 'entdecker', label: 'Entdecker', regel: 'weniger als 50 % der Karten abgefragt' },
  { key: 'lehrling', label: 'Lehrling', regel: 'mind. 50 % der Karten abgefragt' },
  { key: 'routinier', label: 'Routinier', regel: 'mind. 70 % abgefragt, 25 % mind. grün' },
  { key: 'experte', label: 'Experte', regel: 'mind. 80 % abgefragt, 50 % mind. grün' },
  { key: 'koryphaee', label: 'Koryphäe', regel: 'mind. 90 % abgefragt, 75 % mind. grün' },
  { key: 'meister', label: 'Meister', regel: 'alle mind. grün, 50 % mind. dunkelgrün' },
  { key: 'grossmeister', label: 'Großmeister', regel: 'alle Karten Gold' },
];

const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';

// Stufe einer Karte für die Ränge: 'neu' | 'nicht_gewusst' | 'gewusst' | 'gelernt' | 'gold'
// Gold bleibt nach einer falschen Testantwort Gold, zählt für den Rang aber als rot.
export function rangStufe(progress, iso3, key) {
  const s = statusOf(progress, iso3, key);
  if (!TESTMODUS || s === 'neu' || s === 'nicht_gewusst') return s;
  if (istBestaetigt(progress, iso3, key)) return s;
  return progress[`${iso3}|${key}`].letztes === 'nicht_gewusst' ? 'nicht_gewusst' : 'neu';
}

// Zählt über alle Länder mit Wert für die Eigenschaften props.
export function zaehleRang(countries, props, progress) {
  const z = { gesamt: 0, rot: 0, bestaetigt: 0, dunkel: 0, gold: 0 };
  for (const c of Object.values(countries)) {
    for (const p of props) {
      if (!hasValue(c, p.key)) continue;
      z.gesamt += 1;
      const s = rangStufe(progress, c.iso3, p.key);
      if (s === 'nicht_gewusst') z.rot += 1;
      else if (s !== 'neu') z.bestaetigt += 1;
      if (s === 'gold') z.gold += 1;
      if (s === 'gold' || s === 'gelernt') z.dunkel += 1;
    }
  }
  return z;
}

// Liefert den Rang (Eintrag aus RAENGE) und den Index; null ohne Karten.
export function rangAus(z) {
  if (z.gesamt === 0) return null;
  const q = (z.bestaetigt + z.rot) / z.gesamt;  // abgefragt
  const g = z.bestaetigt / z.gesamt;            // mindestens grün
  const d = z.dunkel / z.gesamt;                // dunkelgrün oder Gold
  let i = 0;
  if (z.gold === z.gesamt) i = 6;
  else if (g === 1 && d >= 0.5) i = 5;
  else if (q >= 0.9 && g >= 0.75) i = 4;
  else if (q >= 0.8 && g >= 0.5) i = 3;
  else if (q >= 0.7 && g >= 0.25) i = 2;
  else if (q >= 0.5) i = 1;
  return { ...RAENGE[i], index: i };
}

export const rang = (countries, props, progress) => {
  const z = zaehleRang(countries, props, progress);
  return { z, rang: rangAus(z) };
};
