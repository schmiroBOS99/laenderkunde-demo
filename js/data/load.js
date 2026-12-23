// Lädt Länder- und Eigenschaftsdaten (einmalig, danach aus dem Cache).
import { sprache } from '../i18n/index.js';

// Englisch: englische Felder über die deutschen legen, damit die Oberfläche nur ein Feld kennt.
// Länder: name_en → name_de, <feld>_en → <feld>; der deutsche Text wird zur gültigen Alternative im Test.
// Eigenschaften: prop.en = { label, einheit, erklaerung, platz1, platzierung, vorsatz, namensfrage, zahlfrage, schaetzen_einheit }.
function englisch(countries, properties) {
  for (const p of properties) {
    const en = p.en ?? {};
    for (const [k, v] of Object.entries(en)) if (k !== 'schaetzen_einheit') p[k] = v;
    if (p.schaetzen && en.schaetzen_einheit) p.schaetzen = { ...p.schaetzen, einheit: en.schaetzen_einheit };
  }
  const textfelder = new Set(properties.flatMap(p => [p.typ === 'text' ? p.key : null, p.namensfeld]).filter(Boolean));
  const altFeld = Object.fromEntries(properties.filter(p => p.alternativen).map(p => [p.key, p.alternativen]));
  for (const c of Object.values(countries)) {
    if (c.name_en) c.name_de = c.name_en;
    for (const k of textfelder) {
      const en = c[`${k}_en`];
      if (en === undefined || en === null || en === c[k]) continue;
      const alt = altFeld[k] ?? (k === 'hoechster_punkt_name' ? altFeld.hoechster_punkt : null);
      if (alt && c[k]) c[alt] = [...(c[alt] ?? []), c[k]];
      c[k] = en;
    }
  }
}
let cache = null;

export async function loadData(base = './data/') {
  if (cache) return cache;
  const [countries, properties] = await Promise.all([
    fetch(base + 'countries.json').then(r => r.json()),
    fetch(base + 'properties.json').then(r => r.json()),
  ]);
  if (sprache === 'en') englisch(countries, properties);
  // staaten = ohne Gebiete: Grundlage für Platzierungen, Wertebereiche und Wissensränge.
  const staaten = Object.fromEntries(Object.entries(countries).filter(([, c]) => c.status !== 'gebiet'));
  cache = { countries, staaten, properties };
  return cache;
}

// Länderumrisse (world-atlas, TopoJSON → GeoJSON). Benötigt globales topojson aus lib/.
let atlas = null;

export async function loadAtlas(url = './lib/countries-50m.json') {
  if (atlas) return atlas;
  const topo = await fetch(url).then(r => r.json());
  atlas = topojson.feature(topo, topo.objects.countries).features
    .filter(f => f.id !== '010');   // Antarktis ausblenden
  return atlas;
}
