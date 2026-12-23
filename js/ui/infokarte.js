// Infokarte zu Hauptstadt, höchstem Punkt und längstem Fluss: große Karteikarte über dem Lernbildschirm
// mit Foto (Wikimedia Commons, mit Quellenangabe), Lagekarte im Land, Fakten und Aussprache.
import { el } from './dom.js';
import { t, LOCALE, sprache } from '../i18n/index.js';
import { ortVon, ortName, flussVerlauf } from '../data/orte.js';
import { loadAtlas } from '../data/load.js';
import { NAME_FALLBACK } from './map.js';
import { propFarbe } from './theme.js';
import { icon } from './icons.js';
import { ladeAussprache, aufnahmeKnopf } from './aussprache.js';
import { ebene } from './zurueck.js';

const zahl = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const zahl1 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });

// Name des Orts aus den Länderdaten (gleiche Schreibweise wie auf der Karte)
function ortsname(country, key) {
  if (key === 'hauptstadt') return String(country.hauptstadt).replace(/\s*\(.*\)$/, '');
  return country[`${key === 'fluss' ? 'fluss' : 'hoechster_punkt'}_name`];
}

// Name in Landessprache (mit Aufnahme, falls vorhanden) – nur wenn sie nicht die App-Sprache ist
function lokal(country, key, o, a, name) {
  const s = country.sprachcode?.split('-')[0];
  if (!s || s === sprache) return null;
  const n = (key === 'hauptstadt' ? country.hauptstadt_lokal : a.namen?.[s]) ?? null;
  const ton = !!a.audio?.[s];
  if (!ton && (!n || n === name)) return null;
  return { s, n: n ?? name, ton };
}

function fakten(country, key, o, l) {
  const f = [];
  if (l) f.push(['Landessprache', el('span', { class: 'ik-lokal' }, l.n, ...(l.ton ? [aufnahmeKnopf(o.qid, l.s)] : []))]);
  if (key === 'hauptstadt') {
    if (o.einwohner) f.push(['Einwohner', zahl.format(o.einwohner) + (o.einwohner_jahr ? ` (${o.einwohner_jahr})` : '')]);
    if (o.flaeche) f.push(['Fläche', `${zahl1.format(o.flaeche)} km²`]);
    if (o.einwohner && o.flaeche) f.push(['Bevölkerungsdichte', `${zahl.format(o.einwohner / o.flaeche)} ${t('Einw./km²')}`]);
    if (o.hoehe != null) f.push(['Höhe', `${zahl.format(o.hoehe)} m`]);
    if (o.gewaesser?.length) f.push(['Gewässer', o.gewaesser.map(ortName).join(', ')]);
  } else if (key === 'hoechster_punkt') {
    f.push(['Höhe', `${zahl.format(country.hoechster_punkt ?? o.hoehe)} m`]);
    if (o.gebirge) f.push(['Gebirge', ortName(o.gebirge)]);
  } else {
    f.push(['Länge', `${zahl.format(country.fluss ?? o.laenge)} km`]);
    if (o.quelle) f.push(['Ursprung', ortName(o.quelle)]);
    if (o.muendung) f.push(['Mündung', ortName(o.muendung)]);
  }
  return el('dl', { class: 'ik-fakten' }, ...f.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
}

// „Aussprache: Sprecher · CC BY-SA 4.0“ je verwendeter Aufnahme
function tonQuellen(a, sprachen) {
  const q = sprachen.filter(s => a.audio?.[s]).map(s => a.audio[s]);
  if (!q.length) return '';
  return el('p', { class: 'ik-ton-quelle' }, t('Aussprache:'), ' ', ...q.flatMap((x, i) => [
    ...(i ? [', '] : []),
    el('a', { href: x.seite, target: '_blank', rel: 'noopener' }, x.autor + (x.lizenz ? ` · ${x.lizenz}` : ''))]));
}

// Lagekarte: Land hervorgehoben, Nachbarn blass, Ort als Punkt (Fluss: Ursprung und Mündung).
async function lagekarte(country, key, o) {
  const W = 320, H = 190;
  const svg = el('div', { class: 'ik-karte', role: 'img', 'aria-label': t('Lage im Land') });
  const features = await loadAtlas();
  const name = NAME_FALLBACK[country.iso3];
  const land = features.filter(f => (country.isonum && f.id === country.isonum) || (name && f.properties.name === name));
  const verlauf = key === 'fluss' ? await flussVerlauf(o.qid) : null;
  // Punkte weit weg vom Verlauf (z. B. Ozean-Mittelpunkt als „Mündung“) weglassen
  const amVerlauf = k => !verlauf || verlauf.linien.some(l => l.some(p => d3.geoDistance(p, k) < 0.03));
  const punkte = key === 'fluss'
    ? [['quelle', o.quelle?.koord], ['muendung', o.muendung?.koord]].filter(([, k]) => k && amVerlauf(k))
    : o.koord ? [['ort', o.koord]] : [];
  const linie = verlauf && { type: 'Feature', geometry: { type: 'MultiLineString', coordinates: verlauf.linien } };
  const geo = { type: 'FeatureCollection', features: [...land, ...(linie ? [linie] : []),
    ...punkte.map(([, k]) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: k } }))] };
  if (!geo.features.length) return null;
  // Winzige Länder (z. B. Vatikan): mindestens ±1,5° um den Mittelpunkt zeigen
  const [lon, lat] = d3.geoCentroid(geo);
  const b = d3.geoBounds(geo);
  if (b[1][0] - b[0][0] < 3 && b[1][1] - b[0][1] < 3) {
    geo.features.push({ type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[lon - 1.5, lat - 1.5], [lon + 1.5, lat + 1.5]] } });
  }
  const proj = d3.geoAzimuthalEqualArea().rotate([-lon, -lat]).fitExtent([[14, 14], [W - 14, H - 14]], geo);
  const pfad = d3.geoPath(proj);
  const ids = new Set(land.map(f => f));
  const s = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`);
  s.append('rect').attr('class', 'ik-meer').attr('width', W).attr('height', H);
  s.append('g').selectAll('path').data(features).join('path')
    .attr('class', f => ids.has(f) ? 'ik-land' : 'ik-nachbar').attr('d', pfad);
  if (linie) s.append('path').attr('class', 'ik-fluss').attr('d', pfad(linie));
  for (const [art, k] of punkte) {
    const [x, y] = proj(k);
    s.append('circle').attr('class', `ik-punkt ik-${art}`).attr('cx', x).attr('cy', y).attr('r', 6);
    if (art !== 'ort') s.append('text').attr('class', 'ik-punkt-text').attr('x', x + 9).attr('y', y + 4)
      .text(t(art === 'quelle' ? 'Ursprung' : 'Mündung'));
  }
  svg.append(s.node());
  if (verlauf?.quelle === 'osm') svg.append(el('div', { class: 'ik-karte-quelle' }, t('Flussverlauf © OpenStreetMap-Mitwirkende')));
  return svg;
}

function bild(o, alt) {
  if (!o.bild) return el('div', { class: 'ik-bild leer' }, icon(o.typ === 'fluss' ? 'fluss' : o.typ));
  const b = o.bild;
  return el('figure', { class: 'ik-bild' },
    el('img', { src: `./assets/info/${o.qid}.webp`, alt, loading: 'lazy' }),
    el('figcaption', {}, el('a', { href: b.seite, target: '_blank', rel: 'noopener' },
      t('Foto: {autor}', { autor: b.autor }) + (b.lizenz ? ` · ${b.lizenz}` : ''))));
}

// prop: Eigenschaft (hauptstadt | hoechster_punkt | fluss), index: Farbreihenfolge wie auf der Karte
export async function zeigeInfokarte(country, prop, index = 0) {
  const o = await ortVon(country.iso3, prop.key);
  const name = ortsname(country, prop.key);
  const a = o ? await ladeAussprache(o.qid) : {};
  const l = o ? lokal(country, prop.key, o, a, name) : null;
  const dlg = el('dialog', { class: 'dialog infokarte', style: propFarbe(prop, index), 'aria-label': name },
    el('button', { type: 'button', class: 'info-btn dialog-close ik-zu', 'aria-label': 'Schließen', onclick: () => dlg.close() }, '×'),
    ...(o ? [bild(o, name)] : []),
    el('div', { class: 'ik-inhalt' },
      el('div', { class: 'ik-art' }, icon(prop.key), prop.label, ' · ', country.name_de),
      el('div', { class: 'ik-titel' }, el('h2', {}, name),
        ...(a.audio?.[sprache] ? [aufnahmeKnopf(o.qid, sprache)] : [])),
      ...(o ? [fakten(country, prop.key, o, l), tonQuellen(a, [sprache, ...(l?.ton ? [l.s] : [])])]
        : [el('p', {}, t('Zu diesem Ort gibt es noch keine Infokarte.'))])));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
  const fertig = ebene(() => dlg.close());
  dlg.addEventListener('close', () => { dlg.remove(); fertig(); });
  if (o) lagekarte(country, prop.key, o).then(k => k && dlg.querySelector('.ik-fakten').before(k)).catch(() => {});
  return dlg;
}
