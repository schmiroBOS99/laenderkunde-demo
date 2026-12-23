// Rundung und Zahlenformat (Sprache der App) für Eigenschaftswerte.
import { t, LOCALE, sprache } from '../i18n/index.js';

const nf = (opts) => new Intl.NumberFormat(LOCALE, opts);
const SIG3 = nf({ maximumSignificantDigits: 3 });
const GANZ = nf({ maximumFractionDigits: 0 });
const DEZ1 = nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
const DEZ2 = nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 });

const STUFEN = [
  [1e12, t('Bio.')],
  [1e9, t('Mrd.')],
  [1e6, t('Mio.')],
];

const roundSig = (v, n = 3) => (v === 0 ? 0 : Number(v.toPrecision(n)));
const ca = (exact, rounded, text) => (exact === rounded ? text : t('ca. ') + text);

// Zahl ohne Einheit nach Rundungsregel.
export function formatNumber(v, rule) {
  switch (rule) {
    case 'gross': {
      const stufe = STUFEN.find(([f]) => Math.abs(v) >= f);
      if (stufe) {
        const r = roundSig(v / stufe[0]);
        return ca(v / stufe[0], r, `${SIG3.format(r)} ${stufe[1]}`);
      }
      return ca(v, roundSig(v), SIG3.format(v));
    }
    case 'sig3': return ca(v, roundSig(v), SIG3.format(v));
    case 'prozent': return GANZ.format(Math.round(v));
    case 'dezimal1': return DEZ1.format(v);
    case 'dezimal2': return DEZ2.format(v);
    case 'ganz': return GANZ.format(v);
    case 'jahr': return v < 0 ? t('{j} v. Chr.', { j: -v }) : String(v);   // ohne Tausenderpunkt
    default: return String(v);
  }
}

// Vollständige Anzeige inkl. Einheit und ggf. Namensfeld (z. B. "Zugspitze: ca. 2.960 m").
// Gibt null zurück, wenn das Land keinen Wert hat.
export function formatValue(country, prop) {
  const v = country[prop.key];
  if (v === null || v === undefined || v === '') return null;
  if (prop.typ === 'text') return String(v);
  const zahl = (prop.vorsatz ?? '') + formatNumber(v, prop.rundung);
  // Englisch: „51%“ ohne Leerzeichen.
  const text = !prop.einheit ? zahl : prop.einheit === '%' && sprache === 'en' ? `${zahl}%` : `${zahl} ${prop.einheit}`;
  const name = prop.namensfeld && country[prop.namensfeld];
  return name ? `${name}: ${text}` : text;
}
