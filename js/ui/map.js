// Weltkarte (Ansicht im Lernstand): Färbung nach Lernstand für eine Eigenschaft oder Durchschnitt aller,
// Tooltip, Zoom, Kleinstaaten als Punkte. Klick auf ein Land öffnet dessen Karten (Stufe manuell änderbar).
// Nutzt die globalen Bibliotheken d3 und topojson aus lib/.
import { TESTMODUS } from '../funktionen.js';
import { t, LOCALE } from '../i18n/index.js';
import { loadAtlas } from '../data/load.js';
import { formatValue } from '../data/format.js';
import { getRank, formatRank } from '../data/rank.js';
import { loadProgress, statusOf, istBestaetigt, setStufe, STUFEN } from '../storage/progress.js';
import { el } from './dom.js';
import { gruppiert, STATUS } from './theme.js';
import { infoButton, bereichMitLaendern, oeffne } from './info.js';
import { flag } from './game.js';

const W = 960;
const H = 500;
const KLEIN = 8;   // Fläche in px² (bei Zoom 1), unter der ein Land zusätzlich als Punkt erscheint
// Länder ohne ISO-Nummer in world-atlas, Zuordnung über den englischen Namen.
export const NAME_FALLBACK = { XKX: 'Kosovo' };
// Länder, die in world-atlas fehlen, als Punkt-Feature (id = isonum).
const ZUSATZ = [
  { type: 'Feature', id: '798', properties: { name: 'Tuvalu' }, geometry: { type: 'Point', coordinates: [179.2, -8.5] } },
];

const KLASSEN = [
  ...STATUS,
  ['kein_wert', 'Kein Wert'],
  ['keine_daten', 'Nicht in den Daten'],
];
const STATUS_TEXT = Object.fromEntries(KLASSEN);
const fmt = new Intl.NumberFormat(LOCALE);

function featureIndex(countries, features) {
  // Eine ID kann mehrere Features haben (036 = Australien + Ashmore- und Cartierinseln).
  const byId = d3.group(features.filter(f => f.id), f => f.id);
  const byName = d3.group(features, f => f.properties.name);
  const index = new Map();   // Feature → Land
  for (const c of Object.values(countries)) {
    const fs = byId.get(c.isonum) ?? byName.get(NAME_FALLBACK[c.iso3]) ?? [];
    for (const f of fs) index.set(f, c);
  }
  return index;
}

const hasValue = (c, key) => c[key] !== null && c[key] !== undefined && c[key] !== '';

// Durchschnitt der Stufen (rot 1 … gold 4) über die schon abgefragten Karten eines Landes, gerundet;
// „neu“, solange keine Karte abgefragt ist.
function mittel(c, props, progress) {
  const werte = props.filter(p => hasValue(c, p.key)).map(p => STUFEN.indexOf(statusOf(progress, c.iso3, p.key)));
  const abgefragt = werte.filter(v => v > 0);
  const stufe = !werte.length ? 'kein_wert'
    : abgefragt.length ? STUFEN[Math.round(abgefragt.reduce((a, b) => a + b, 0) / abgefragt.length)] : 'neu';
  return { stufe, abgefragt: abgefragt.length, gesamt: werte.length };
}

// prop = null: alle Eigenschaften (Durchschnitt)
function klasse(c, prop, progress, props) {
  if (!c) return 'keine_daten';
  if (!prop) return mittel(c, props, progress).stufe;
  if (!hasValue(c, prop.key)) return 'kein_wert';
  return statusOf(progress, c.iso3, prop.key);
}

// Alle Karten eines Landes mit Stufe zum Ändern (Selbsteinschätzung/Korrektur, zählt nicht als Antwort).
export function zeigeLand(data, c, onChange) {
  const progress = loadProgress();
  const auswahl = p => {
    const sel = el('select', { class: 'land-stufe', 'aria-label': `Stufe ${p.label}`,
      onchange: () => { setStufe(c.iso3, p.key, sel.value); onChange(); zeile.className = `land-zeile s-rand-${sel.value}`; } },
      ...[...STATUS].reverse().map(([k, label]) => el('option', { value: k, selected: k === statusOf(progress, c.iso3, p.key) }, label)));
    const zeile = el('li', { class: `land-zeile s-rand-${sel.value}` },
      el('span', { class: 'land-name' }, p.label),
      el('span', { class: 'land-wert' }, formatValue(c, p),
        ...(TESTMODUS && istBestaetigt(progress, c.iso3, p.key) ? [el('span', { class: 'land-ok', title: 'Im Test bestätigt' }, ' ✓')] : [])),
      sel);
    return zeile;
  };
  oeffne([flag(c), c.name_de],
    el('p', { class: 'land-hinweis' }, TESTMODUS ? 'Stufe hier selbst ändern (z. B. Verankert herabstufen). ✓ = im Test bestätigt; eine Änderung hebt die Bestätigung auf.' : 'Stufe hier selbst ändern.'),
    ...gruppiert(data.properties).flatMap(([gruppe, props]) => {
      const mit = props.filter(p => hasValue(c, p.key));
      return mit.length ? [el('h3', {}, gruppe), el('ul', { class: 'land-liste' }, ...mit.map(auswahl))] : [];
    }));
}

export async function renderMap(root, data) {
  root.replaceChildren(el('p', {}, 'Lade Karte …'));
  const features = [...await loadAtlas(), ...ZUSATZ];
  const index = featureIndex(data.countries, features);
  let progress = loadProgress();

  const projection = d3.geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features });
  const path = d3.geoPath(projection);

  const select = el('select', { class: 'map-select', 'aria-label': 'Eigenschaft' },
    el('option', { value: '' }, 'Alle Kategorien (Durchschnitt)'),
    ...gruppiert(data.properties).map(([gruppe, props]) => el('optgroup', { label: gruppe },
      ...props.map(p => el('option', { value: p.key }, p.label)))));
  const legend = el('ul', { class: 'map-legend' });
  const tooltip = el('div', { class: 'map-tooltip', hidden: true });
  const wrap = el('div', { class: 'map-wrap' }, tooltip);
  const controls = el('div', { class: 'map-controls' }, select);
  const erklaerung = el('p', { class: 'map-erklaerung' });

  root.replaceChildren(el('section', { class: 'map' },
    el('header', { class: 'map-head' }, controls),
    wrap,
    legend,
    erklaerung,
    el('p', { class: 'map-hint' }, 'Mausrad oder Zwei-Finger-Geste zum Zoomen, Ziehen zum Verschieben. Land anklicken: alle Karten des Landes, Stufe änderbar.')));

  const svg = d3.select(wrap).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('class', 'map-svg')
    .attr('role', 'img')
    .attr('aria-label', t('Weltkarte'));
  // Gold-Verlauf wie --gold-glanz (je Land über seine Fläche)
  const verlauf = svg.append('defs').append('linearGradient')
    .attr('id', 'gold-glanz').attr('x1', 0).attr('y1', 0).attr('x2', 1).attr('y2', 1);
  [[0, '#f7dc83'], [.4, '#d4a12a'], [.58, '#f3d06a'], [1, '#a8770f']].forEach(([o, f]) =>
    verlauf.append('stop').attr('offset', o).attr('stop-color', f));
  const g = svg.append('g');

  const laender = g.selectAll('path')
    .data(features)
    .join('path')
    .attr('d', path)
    .attr('class', 'land');

  // Kleinstaaten aus den Daten zusätzlich als Punkt.
  const klein = features.filter(f => index.has(f) && path.area(f) < KLEIN);
  const punkte = g.selectAll('circle')
    .data(klein)
    .join('circle')
    .attr('class', 'land punkt')
    .attr('cx', f => path.centroid(f)[0])
    .attr('cy', f => path.centroid(f)[1])
    .attr('r', 4);

  const zoom = d3.zoom()
    .scaleExtent([1, 20])
    .translateExtent([[0, 0], [W, H]])
    .on('zoom', e => {
      g.attr('transform', e.transform);
      punkte.attr('r', 4 / Math.sqrt(e.transform.k));
    });
  svg.call(zoom);

  // Tooltip
  const showTip = (event, f) => {
    const c = index.get(f);
    const prop = aktuell();
    const k = klasse(c, prop, progress, data.properties);
    const zeilen = [el('strong', {}, c ? c.name_de : f.properties.name, c?.status === 'gebiet' ? ' (Gebiet)' : '')];
    if (c && !prop) {
      const m = mittel(c, data.properties, progress);
      zeilen.push(el('div', {}, t('{n} von {max} Karten abgefragt', { n: fmt.format(m.abgefragt), max: fmt.format(m.gesamt) })));
    } else if (c) {
      zeilen.push(el('div', {}, `${prop.label}: ${formatValue(c, prop) ?? '–'}`));
      const rank = getRank(data.staaten, prop, c);
      if (rank) zeilen.push(el('div', {}, formatRank(rank)));
    }
    zeilen.push(el('div', { class: `tip-status s-${k}` }, t(STATUS_TEXT[k])));
    tooltip.replaceChildren(...zeilen);
    tooltip.hidden = false;
    const [x, y] = d3.pointer(event, wrap);
    const left = Math.min(x + 12, wrap.clientWidth - tooltip.offsetWidth - 4);
    tooltip.style.left = `${Math.max(4, left)}px`;
    const top = y + 12 + tooltip.offsetHeight > wrap.clientHeight ? y - 12 - tooltip.offsetHeight : y + 12;
    tooltip.style.top = `${Math.max(4, top)}px`;
  };
  const hideTip = () => { tooltip.hidden = true; };
  for (const sel of [laender, punkte]) {
    sel.on('pointermove', (e, f) => { if (e.pointerType === 'mouse') showTip(e, f); })
      .on('click', (e, f) => {
        const c = index.get(f);
        if (c) zeigeLand(data, c, () => { progress = loadProgress(); color(); });
        else showTip(e, f);
      })
      .on('pointerleave', hideTip);
  }

  const aktuell = () => data.properties.find(p => p.key === select.value) ?? null;

  function color() {
    const prop = aktuell();
    const zahl = {};   // Klasse → Set von ISO3 (Länder können mehrere Features haben)
    const set = f => {
      const c = index.get(f);
      const k = klasse(c, prop, progress, data.properties);
      if (c) (zahl[k] ??= new Set()).add(c.iso3);
      return `land s-${k}${klein.includes(f) ? ' klein' : ''}`;
    };
    laender.attr('class', set);
    punkte.attr('class', f => `land punkt s-${klasse(index.get(f), prop, progress, data.properties)}`);
    legend.replaceChildren(...KLASSEN.map(([k, label]) =>
      el('li', {}, el('span', { class: `swatch s-${k}` }),
        k === 'keine_daten' ? t(label) : `${t(label)} (${fmt.format(zahl[k]?.size ?? 0)})`)));
    if (!prop) {
      controls.replaceChildren(select);
      erklaerung.replaceChildren(el('strong', {}, 'Alle Kategorien: '),
        t('Jedes Land in der durchschnittlichen Stufe seiner schon abgefragten Karten (Nicht gewusst = 1 bis Verankert = 4, gerundet). Wie viele Karten abgefragt sind, zeigt der Tooltip.'));
      hideTip();
      return;
    }
    const i = data.properties.indexOf(prop);
    controls.replaceChildren(select, infoButton(prop, i));
    const bereich = bereichMitLaendern(prop);
    erklaerung.replaceChildren(el('strong', {}, `${prop.label}: `), prop.erklaerung ?? '',
      ...(bereich ? [el('br'), el('small', { class: 'erkl-bereich' }, t('Bereich: {b}', { b: bereich }))] : []));
    hideTip();
  }

  select.addEventListener('change', color);
  color();
}
