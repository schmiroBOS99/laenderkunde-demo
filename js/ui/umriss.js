// Länderumriss als flache Fläche (Maske für den Kartenhintergrund). Nur das Kerngebiet:
// Teilflächen, die weit vom Rest liegen (Alaska, Französisch-Guayana, Spitzbergen) oder winzig sind, entfallen,
// damit das Land groß und erkennbar bleibt. Benötigt d3 (global) und den Atlas aus lib/.
import { loadAtlas } from '../data/load.js';
import { NAME_FALLBACK } from './map.js';

const NAH = 900 / 6371;       // max. Abstand (Bogenmaß) einer Teilfläche zum Kerngebiet
const cache = new Map();

function polygone(features) {
  return features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates]
    : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []);
}

function teil(coordinates) {
  let g = { type: 'Polygon', coordinates };
  // Kleine Inseln haben im Atlas teils die falsche Umlaufrichtung (d3 hält sie dann für „alles außer der Insel“).
  if (d3.geoArea(g) > 2 * Math.PI) g = { type: 'Polygon', coordinates: coordinates.map(r => [...r].reverse()) };
  const ring = coordinates[0];
  const punkte = ring.filter((_, i) => i % Math.max(1, Math.floor(ring.length / 40)) === 0);
  return { g, flaeche: d3.geoArea(g), mitte: d3.geoCentroid(g), punkte };
}
const multi = teile => ({ type: 'MultiPolygon', coordinates: teile.map(k => k.g.coordinates) });

// Kerngebiet: größte Teilfläche, dann schrittweise alle, die nahe an schon gewählten liegen.
// fern = Teilflächen weit weg vom Kerngebiet (jede Größe, z. B. Kanaren, Azoren).
function aufteilen(polys, nah = NAH) {
  const alle = polys.map(teil).sort((a, b) => b.flaeche - a.flaeche);
  const kern = [alle[0]];
  // Winzige Inseln (< 1 % der größten Teilfläche) gehören nicht zum Kern, sonst schrumpfen Inselstaaten auf Punkte.
  const rest = alle.slice(1).filter(t => t.flaeche >= kern[0].flaeche / 100);
  let neu = true;
  while (neu) {
    neu = false;
    for (let i = rest.length - 1; i >= 0; i--) {
      if (kern.some(k => k.punkte.some(p => d3.geoDistance(p, rest[i].mitte) < nah))) {
        kern.push(...rest.splice(i, 1));
        neu = true;
      }
    }
  }
  const fern = alle.filter(t => !kern.includes(t) && !kern.some(k => k.punkte.some(p => d3.geoDistance(p, t.mitte) < nah)));
  return { kern, fern };
}
const kerngebiet = polys => multi(aufteilen(polys).kern);

// Teilflächen eines Landes aus dem Atlas
async function polygoneVon(country) {
  const features = await loadAtlas();
  const name = NAME_FALLBACK[country.iso3];
  return polygone(features.filter(f => (country.isonum && f.id === country.isonum) || (name && f.properties.name === name)));
}

// Kerngebiet und ferne Gebiete (in Gruppen, die nah beieinander liegen) für die Sammelkarte.
// { kern: GeoJSON | null, gebiete: [{ geo, mitte, flaeche }] } – gebiete nach Fläche absteigend.
// nahKm: bis zu diesem Abstand gehört eine Teilfläche zum Kerngebiet.
export async function umrissTeile(country, nahKm = 900) {
  const polys = await polygoneVon(country);
  if (!polys.length) return { kern: null, gebiete: [] };
  const { kern, fern } = aufteilen(polys, nahKm / 6371);
  const gruppen = [];
  for (const t of fern) {
    const g = gruppen.find(g => g.some(x => d3.geoDistance(x.mitte, t.mitte) < 700 / 6371));
    g ? g.push(t) : gruppen.push([t]);
  }
  const gebiete = gruppen.map(g => { const geo = multi(g); return { geo, mitte: d3.geoCentroid(geo), flaeche: d3.geoArea(geo) }; })
    .sort((a, b) => b.flaeche - a.flaeche);
  return { kern: multi(kern), gebiete };
}

// Liefert eine data:-URL (SVG, schwarze Fläche) oder null, wenn das Land keine Fläche im Atlas hat.
export async function umrissBild(country) {
  if (cache.has(country.iso3)) return cache.get(country.iso3);
  let url = null;
  const polys = await polygoneVon(country);
  if (polys.length) {
    const geo = kerngebiet(polys);
    const [lon, lat] = d3.geoCentroid(geo);
    const proj = d3.geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([200, 200], geo);
    const d = d3.geoPath(proj)(geo);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="${d}"/></svg>`;
    url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }
  cache.set(country.iso3, url);
  return url;
}

// Setzt --umriss und die Klasse mit-umriss am Element (für .card-face::before).
export function setzeUmriss(elem, country) {
  umrissBild(country).then(u => {
    if (!u) return;
    elem.style.setProperty('--umriss', u);
    elem.classList.add('mit-umriss');
  }).catch(() => {});
  return elem;
}
