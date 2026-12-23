// Länderabzeichen: alle Steckbrief-Karten eines Landes (mit Wert) mindestens grün / gefestigt / Gold.
import { statusOf } from '../storage/progress.js';

export const ABZEICHEN = [
  { key: 'gruen', label: 'Grün', regel: 'alle Steckbrief-Karten mind. grün' },
  { key: 'dunkel', label: 'Dunkelgrün', regel: 'alle Steckbrief-Karten mind. dunkelgrün' },
  { key: 'gold', label: 'Gold', regel: 'alle Steckbrief-Karten Gold' },
];
const WERT = { neu: 0, nicht_gewusst: 0, gewusst: 1, gelernt: 2, gold: 3 };
const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';

export const steckbrief = props => props.filter(p => p.gruppe === 'Steckbrief');

// Abzeichen eines Landes (Eintrag aus ABZEICHEN) oder null
export function abzeichenVon(c, props, progress) {
  const mit = steckbrief(props).filter(p => hasValue(c, p.key));
  if (!mit.length) return null;
  const stufe = Math.min(...mit.map(p => WERT[statusOf(progress, c.iso3, p.key)]));
  return stufe ? ABZEICHEN[stufe - 1] : null;
}
