// Infokarten-Daten (data/info.json, erzeugt von scripts/infokarten.py): Hauptstadt, höchster Punkt, längster Fluss.
// Wird erst beim ersten Öffnen einer Infokarte geladen.
import { sprache } from '../i18n/index.js';

export const ORT_FELDER = ['hauptstadt', 'hoechster_punkt', 'fluss'];

let laden = null;
export function ladeOrte() {
  laden ??= fetch('./data/info.json').then(r => r.json()).catch(() => ({ laender: {}, orte: {} }));
  return laden;
}

// Ort zu Land und Eigenschaft oder null
export async function ortVon(iso3, key) {
  const { laender, orte } = await ladeOrte();
  const qid = laender[iso3]?.[key];
  return qid && orte[qid] ? { qid, ...orte[qid] } : null;
}

// Flussverlauf { quelle: "ne"|"osm", linien } oder null (data/fluesse.json, scripts/flussverlauf.py)
let verlaeufe = null;
export async function flussVerlauf(qid) {
  verlaeufe ??= fetch('./data/fluesse.json').then(r => r.json()).catch(() => ({}));
  return (await verlaeufe)[qid] ?? null;
}

// Name eines verknüpften Orts ({ de, en? }) in der App-Sprache
export const ortName = n => n && (sprache === 'en' ? n.en ?? n.de : n.de);
