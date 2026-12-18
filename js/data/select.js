// Auswahl der Länder × Eigenschaften anhand der Menü-Einstellungen.
import { statusOf, istBestaetigt } from '../storage/progress.js';
import { laenderErlaubt } from '../storage/settings.js';

const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';

// Paare (Eigenschaften) eines Landes, die zu Wert- und Lernstandfilter passen.
function matchingProps(c, props, progress, lernstand) {
  return props.filter(p => hasValue(c, p.key) && lernstand.includes(statusOf(progress, c.iso3, p.key)));
}

// Alle Länder, die die Filter erfüllen, mit ihren passenden Eigenschaften.
// unsicher = hat rote oder grüne Karten (werden bei der Auswahl bevorzugt);
// gold = selbst eingestufte, unbestätigte Gold-Karten (Stichproben im Testmodus).
export function availableCountries(data, settings, progress) {
  const props = data.properties.filter(p => settings.eigenschaften.includes(p.key));
  return Object.values(data.countries)
    .filter(c => settings.kontinente.includes(c.kontinent))
    .filter(c => laenderErlaubt(c, settings))
    .map(c => {
      const passend = matchingProps(c, props, progress, settings.lernstand);
      return {
        country: c,
        props: passend,
        unsicher: passend.some(p => ['nicht_gewusst', 'gewusst'].includes(statusOf(progress, c.iso3, p.key))),
        gold: props.filter(p => hasValue(c, p.key) && statusOf(progress, c.iso3, p.key) === 'gold'
          && !istBestaetigt(progress, c.iso3, p.key) && !passend.includes(p)),
      };
    })
    .filter(x => x.props.length > 0);
}

// Anteil der unbestätigten Gold-Karten, die im Testmodus als Stichprobe dazukommen.
export const STICHPROBE = 0.25;

function mischen(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Auswahl von n Ländern; liefert [{ iso3, props: [key], stichproben: [key] }] in zufälliger Reihenfolge.
// verlauf = zuletzt abgefragte Länder (neueste zuerst): Noch nie gezeigte Länder kommen zuerst dran,
// danach die am längsten nicht gezeigten. So wird über mehrere Runden durch alle Länder rotiert.
// Länder mit roten/grünen Karten gelten als doppelt so lange her (kommen eher wieder).
// stichproben = true (Testmodus): unbestätigte Gold-Karten der gewählten Länder kommen zufällig dazu.
export function pickSession(available, n, verlauf = [], stichproben = false) {
  const pos = new Map(verlauf.map((iso3, i) => [iso3, i]));
  const alter = x => {   // größer = länger her
    const p = pos.get(x.country.iso3);
    return p === undefined ? Number.MAX_SAFE_INTEGER : p * (x.unsicher ? 2 : 1);
  };
  const auswahl = mischen(available.slice())
    .sort((a, b) => alter(b) - alter(a))   // stabil: Gleichrangige bleiben zufällig gemischt
    .slice(0, n);
  return mischen(auswahl).map(x => {
    const extra = stichproben ? (x.gold ?? []).filter(() => Math.random() < STICHPROBE).map(p => p.key) : [];
    return { iso3: x.country.iso3, props: [...x.props.map(p => p.key), ...extra], stichproben: extra };
  });
}
